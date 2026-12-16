/**
 * The docs page in light: halfway between white and gray-50 (≈ #FCFCFD).
 * Site-only; the --background token stays white, so
 * components and the white preview panels keep their own colours. Dark keeps
 * --background.
 */
export const pageBackground = "bg-(--docs-page)"

/**
 * Site-only tokens, set on the docs layout. They live here, not in globals.css, so
 * the registry's theme never ships them.
 * --docs-page: the page colour (see pageBackground), also read by the header's
 * backdrop in site-header.module.css, so the two never drift apart.
 * --preview-border: the preview panel's edge, half a step quieter than --hairline
 * (≈ gray-200 light, ≈ gray-800 dark): gray-100/200 light, gray-900/800 dark.
 * --docs-panel: the fill of the preview, code and table panels: white in light
 * (--background), half a step above the page in dark (gray-950/900), between the
 * page and --card, the two surfaces every component is checked on.
 * --inline-code: the fill behind code in text (gray-100 light, gray-800 dark); an
 * inner edge of --foreground at 6% outlines it.
 */
export const siteTokens =
  "[--docs-page:color-mix(in_oklab,var(--color-white),var(--color-gray-50))] dark:[--docs-page:var(--background)] [--preview-border:color-mix(in_oklab,var(--color-gray-100),var(--color-gray-200))] dark:[--preview-border:color-mix(in_oklab,var(--color-gray-900),var(--color-gray-800))] [--docs-panel:var(--background)] dark:[--docs-panel:color-mix(in_oklab,var(--color-gray-950),var(--color-gray-900))] [--inline-code:var(--color-gray-100)] dark:[--inline-code:var(--color-gray-800)]"

