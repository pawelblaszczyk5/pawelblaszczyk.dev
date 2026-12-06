import { NodeHttpClient } from "@effect/platform-node";
import {
	Array,
	Cause,
	Clock,
	Context,
	Effect,
	Exit,
	Formatter,
	Layer,
	Logger,
	Match,
	Option,
	Predicate,
	String,
	Struct,
	Tracer,
} from "effect";
import { Headers, HttpEffect, HttpRouter, HttpServerError, HttpServerRequest, HttpServerResponse } from "effect/http";
import { Otlp, OtlpSerialization } from "effect/observability";

const railwayJsonLogger = Logger.make((options) => {
	const structured = Logger.formatStructured.log(options);
	const span = Context.getOption(options.fiber.context, Tracer.ParentSpan);
	const [message, ...details] = Array.ensure(structured.message);

	return Formatter.formatJson(
		Struct.assign(structured.annotations, {
			cause: structured.cause,
			details: Array.isReadonlyArrayNonEmpty(details) ? details : undefined,
			level: String.toLowerCase(structured.level),
			message: Predicate.isString(message) ? message : Formatter.formatJson(message),
			spanId: Option.getOrUndefined(Option.map(span, (span) => span.spanId)),
			timestamp: structured.timestamp,
			traceId: Option.getOrUndefined(Option.map(span, (span) => span.traceId)),
		}),
	);
}).pipe(Logger.withConsoleLog);

const LoggerLayer = Logger.layer([import.meta.env.DEV ? Logger.consolePretty({ colors: true }) : railwayJsonLogger]);

const RequestIdLayer = HttpRouter.middleware(
	HttpEffect.withPreResponseHandler((_, response) =>
		Effect.currentSpan.pipe(
			Effect.map((span) => HttpServerResponse.setHeader(response, "x-request-id", span.traceId)),
			Effect.orElseSucceed(() => response),
		),
	),
	{ global: true },
);

/**
Logs, traces and metrics for the server. Each signal is exported over OTLP only when its `OTEL_<SIGNAL>_EXPORTER`
variable includes `otlp`, with the endpoint, headers and service name read from the standard OpenTelemetry variables.
*/
export const ServerObservability = Layer.mergeAll(
	Layer.provideMerge(Otlp.layerFromConfig(), LoggerLayer),
	RequestIdLayer,
).pipe(Layer.provide([OtlpSerialization.layerProtobuf, NodeHttpClient.layerUndici]));

export const requestLogger = <E, R>(
	httpEffect: Effect.Effect<HttpServerResponse.HttpServerResponse, E, HttpServerRequest.HttpServerRequest | R>,
) =>
	Effect.gen(function* () {
		const request = yield* HttpServerRequest.HttpServerRequest;
		const path = Array.headNonEmpty(String.split(request.url, "?"));

		const handled = Effect.gen(function* () {
			const startedAt = yield* Clock.currentTimeMillis;
			const exit = yield* Effect.exit(httpEffect);
			const durationMs = (yield* Clock.currentTimeMillis) - startedAt;

			const [response, cause] = yield* Exit.match(exit, {
				onFailure: (cause) =>
					Effect.map(HttpServerError.causeResponse(cause), ([response]) => {
						const [, unhandled] = HttpServerError.causeResponseStripped(cause);

						return [response, Option.getOrElse(unhandled, () => Cause.empty)] as const;
					}),
				onSuccess: (response) => Effect.succeed([response, Cause.empty] as const),
			});

			const level = Match.value(response.status).pipe(
				Match.when(
					(status) => status >= 500,
					() => "Error" as const,
				),
				Match.when(429, () => "Warn" as const),
				Match.orElse(() => "Info" as const),
			);

			yield* Effect.logWithLevel(level)("Handled HTTP request", level === "Error" ? cause : Cause.empty).pipe(
				Effect.annotateLogs({ durationMs, httpMethod: request.method, httpPath: path, httpStatus: response.status }),
			);

			return yield* exit;
		});

		return yield* Option.match(Headers.get(request.headers, "x-real-ip"), {
			onNone: () => handled,
			onSome: (clientIp) => Effect.annotateLogs(handled, { clientIp }),
		});
	});
