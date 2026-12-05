import { rule as enforceApiHandlerInstrumentation } from "#src/rules/enforce-api-handler-instrumentation.js";
import { rule as enforceBlankLineAfterDeclaration } from "#src/rules/enforce-blank-line-after-declaration.js";
import { rule as enforceCatchAtErrorSource } from "#src/rules/enforce-catch-at-error-source.js";
import { rule as enforceCommentConventions } from "#src/rules/enforce-comment-conventions.js";
import { rule as enforceInternalBoundaries } from "#src/rules/enforce-internal-boundaries.js";
import { rule as enforceServiceMethodInstrumentation } from "#src/rules/enforce-service-method-instrumentation.js";
import { rule as enforceSqlSchemaConventions } from "#src/rules/enforce-sql-schema-conventions.js";
import { rule as enforceStylexProps } from "#src/rules/enforce-stylex-props.js";
import { rule as enforceTaggedErrorMessage } from "#src/rules/enforce-tagged-error-message.js";
import { rule as noCatchAll } from "#src/rules/no-catch-all.js";
import { rule as noIndexFile } from "#src/rules/no-index-file.js";
import { rule as noSpread } from "#src/rules/no-spread.js";
import { rule as preferEffectArray } from "#src/rules/prefer-effect-array.js";
import { rule as preferEffectPredicate } from "#src/rules/prefer-effect-predicate.js";
import { rule as preferEffectRecord } from "#src/rules/prefer-effect-record.js";
import { rule as preferEffectString } from "#src/rules/prefer-effect-string.js";

export const rules = {
	"enforce-api-handler-instrumentation": enforceApiHandlerInstrumentation,
	"enforce-blank-line-after-declaration": enforceBlankLineAfterDeclaration,
	"enforce-catch-at-error-source": enforceCatchAtErrorSource,
	"enforce-comment-conventions": enforceCommentConventions,
	"enforce-internal-boundaries": enforceInternalBoundaries,
	"enforce-service-method-instrumentation": enforceServiceMethodInstrumentation,
	"enforce-sql-schema-conventions": enforceSqlSchemaConventions,
	"enforce-stylex-props": enforceStylexProps,
	"enforce-tagged-error-message": enforceTaggedErrorMessage,
	"no-catch-all": noCatchAll,
	"no-index-file": noIndexFile,
	"no-spread": noSpread,
	"prefer-effect-array": preferEffectArray,
	"prefer-effect-predicate": preferEffectPredicate,
	"prefer-effect-record": preferEffectRecord,
	"prefer-effect-string": preferEffectString,
};
