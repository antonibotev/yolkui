/**
 * How a style draws one component: the classes behind each `yk-` name in
 * components/base/<component>.tsx. The tool copies them as written, comments included.
 */
export type Recipe = Record<`yk-${string}`, string | string[]>
