/**
 * The styles, by the name the CLI and the registry use. Three layers make a component:
 *
 *   components/base/<name>.tsx   what it does, with a `yk-` name where a look goes
 *   styles/<style>/<name>.ts     the recipe: the classes behind those names
 *   app/globals.css              the values the classes read: colours, radius, type, shadows
 *
 * `npm run styles` puts the first two together. Yolk's result is components/ui/<name>.tsx,
 * the file the site runs and the registry serves.
 */
export interface Style {
  title: string
  description: string
  /** A draft builds on this site's test pages only: the registry does not serve it. */
  draft?: boolean
  /** Values that replace the ones in app/globals.css, names without the dashes. */
  tokens?: { theme?: Record<string, string>; light?: Record<string, string>; dark?: Record<string, string> }
}

export const DEFAULT_STYLE = "yolk"

export const styles: Record<string, Style> = {
  yolk: { title: "Yolk", description: "The look of YolkUI." },
  trial: {
    title: "Trial",
    description: "Square buttons in capitals, for the tests.",
    draft: true,
    tokens: {
      light: {
        primary: "var(--color-emerald-900)",
        "primary-hover": "var(--color-emerald-800)",
        "primary-active": "var(--color-emerald-700)",
      },
      dark: {
        primary: "var(--color-emerald-100)",
        "primary-hover": "var(--color-emerald-200)",
        "primary-active": "var(--color-emerald-300)",
      },
    },
  },
}

/** The ones with an address of their own: Yolk is /r itself, and drafts show only with the test pages. */
export function servedStyles() {
  return Object.keys(styles).filter(
    (name) => name !== DEFAULT_STYLE && (!styles[name].draft || process.env.YOLKUI_FIXTURES === "1"),
  )
}
