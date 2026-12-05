import type stylex from "@stylexjs/stylex";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- that matches what is used inside of StyleX
type NotUndefined = null | {};

export type CommonAllowedExternalStyles<AdditionalProperties extends string = never> = stylex.StyleXStyles<
	Partial<Record<AdditionalProperties, NotUndefined>> & {
		alignSelf?: NotUndefined;
		flex?: NotUndefined;
		flexBasis?: NotUndefined;
		flexGrow?: NotUndefined;
		flexShrink?: NotUndefined;
		gridArea?: NotUndefined;
		gridColumn?: NotUndefined;
		gridColumnEnd?: NotUndefined;
		gridColumnStart?: NotUndefined;
		gridRow?: NotUndefined;
		gridRowEnd?: NotUndefined;
		gridRowStart?: NotUndefined;
		justifySelf?: NotUndefined;
		margin?: NotUndefined;
		marginBlock?: NotUndefined;
		marginBlockEnd?: NotUndefined;
		marginBlockStart?: NotUndefined;
		marginInline?: NotUndefined;
		marginInlineEnd?: NotUndefined;
		marginInlineStart?: NotUndefined;
		order?: NotUndefined;
		placeSelf?: NotUndefined;
		visibility?: NotUndefined;
	}
>;
