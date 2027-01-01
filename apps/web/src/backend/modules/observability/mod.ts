import { NodeHttpClient } from "@effect/platform-node";
import {
	Array,
	Cause,
	Clock,
	Config,
	Context,
	Effect,
	Exit,
	Formatter,
	Layer,
	Logger,
	Match,
	Option,
	Predicate,
	Ref,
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
			spanId: span.pipe(
				Option.map((span) => span.spanId),
				Option.getOrUndefined,
			),
			timestamp: structured.timestamp,
			traceId: span.pipe(
				Option.map((span) => span.traceId),
				Option.getOrUndefined,
			),
		}),
	);
}).pipe(Logger.withConsoleLog);

const LoggerLayer = Layer.unwrap(
	Effect.gen(function* () {
		const NODE_ENV = yield* Config.Literals(["development", "production"], "NODE_ENV");

		return Logger.layer([NODE_ENV === "development" ? Logger.consolePretty({ colors: true }) : railwayJsonLogger]);
	}),
);

const OtlpSerializationLayer = Layer.unwrap(
	Effect.gen(function* () {
		const protocol = yield* Config.Literals(["http/protobuf", "http/json"], "OTEL_EXPORTER_OTLP_PROTOCOL").pipe(
			Config.withDefault("http/protobuf"),
		);

		return protocol === "http/json" ? OtlpSerialization.layerJson : OtlpSerialization.layerProtobuf;
	}),
);

const RequestIdLayer = HttpRouter.middleware(
	HttpEffect.withPreResponseHandler((_, response) =>
		Effect.currentSpan.pipe(
			Effect.map((span) => HttpServerResponse.setHeader(response, "x-request-id", span.traceId)),
			Effect.orElseSucceed(() => response),
		),
	),
	{ global: true },
);

export const ServerObservability = Layer.mergeAll(
	Layer.provideMerge(Otlp.layerFromConfig(), LoggerLayer),
	RequestIdLayer,
).pipe(Layer.provide([OtlpSerializationLayer, NodeHttpClient.layerUndici]));

class RequestLogAnnotations extends Context.Service<RequestLogAnnotations, Ref.Ref<Record<string, unknown>>>()(
	"@pawelblaszczyk.dev/web/backend/modules/observability/mod/RequestLogAnnotations",
) {}

export const annotateRequestLogs = (annotations: Record<string, unknown>) =>
	Effect.fnUntraced(function* <A, E, R>(effect: Effect.Effect<A, E, R>) {
		const requestLogAnnotations = yield* Effect.serviceOption(RequestLogAnnotations);

		if (Option.isSome(requestLogAnnotations)) {
			yield* Ref.update(requestLogAnnotations.value, Struct.assign(annotations));
		}

		return yield* Effect.annotateLogs(effect, annotations);
	});

export const requestLogger = Effect.fnUntraced(function* <E, R>(
	httpEffect: Effect.Effect<HttpServerResponse.HttpServerResponse, E, HttpServerRequest.HttpServerRequest | R>,
) {
	const request = yield* HttpServerRequest.HttpServerRequest;
	const path = Array.headNonEmpty(String.split(request.url, "?"));

	const handled = Effect.gen(function* () {
		const requestLogAnnotations = yield* Ref.make<Record<string, unknown>>({});
		const startedAt = yield* Clock.currentTimeMillis;
		const exit = yield* httpEffect.pipe(
			Effect.provideService(RequestLogAnnotations, requestLogAnnotations),
			Effect.exit,
		);
		const durationMs = (yield* Clock.currentTimeMillis) - startedAt;

		const [response, cause] = yield* Exit.match(exit, {
			onFailure: (cause) =>
				HttpServerError.causeResponse(cause).pipe(
					Effect.map(([response]) => {
						const [, unhandled] = HttpServerError.causeResponseStripped(cause);

						return [response, Option.getOrElse(unhandled, () => Cause.empty)] as const;
					}),
				),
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

		const annotations = yield* Ref.get(requestLogAnnotations);

		yield* Effect.logWithLevel(level)("Handled HTTP request", level === "Error" ? cause : Cause.empty).pipe(
			Effect.annotateLogs(
				Struct.assign(annotations, {
					durationMs,
					httpMethod: request.method,
					httpPath: path,
					httpStatus: response.status,
				}),
			),
		);

		return yield* exit;
	});

	return yield* Option.match(Headers.get(request.headers, "x-real-ip"), {
		onNone: () => handled,
		onSome: (clientIp) => Effect.annotateLogs(handled, { clientIp }),
	});
});
