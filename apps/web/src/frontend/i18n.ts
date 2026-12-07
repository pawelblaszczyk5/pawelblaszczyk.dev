import { I18n, setupI18n } from "@lingui/core";
import { Schema, SchemaGetter } from "effect";
import { Html, HtmlHead } from "effect/ui/html";

import { messages as enUsMessages } from "#src/locales/en-US.po";

const Locale = Schema.Literals(["en-US"]);

type Locale = typeof Locale.Type;

const i18nByLocale: Record<Locale, I18n> = {
	"en-US": setupI18n({ locale: "en-US", messages: { "en-US": enUsMessages } }),
};

const I18nFromLocale = Locale.pipe(
	Schema.decodeTo(Schema.instanceOf(I18n), {
		decode: SchemaGetter.transform((locale) => i18nByLocale[locale]),
		encode: SchemaGetter.transform((i18n) => i18n.locale as Locale),
	}),
);

export const I18nProvider = Html.component({
	message: Schema.Never,
	model: Schema.Null,
	name: "I18nProvider",
	props: Schema.Struct({ locale: Locale }),
	shares: { schema: I18nFromLocale, value: ($) => i18nByLocale[$.props.locale] },
}).make({ head: ($) => [HtmlHead.lang($.props.locale)], init: () => null, update: ($) => $.model });
