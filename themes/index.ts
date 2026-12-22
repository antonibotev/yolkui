/**
 * The themes, by the name the CLI and the registry use. Three layers make a component:
 *
 *   components/base/<name>.tsx   what it does, with a `yk-` name where a look goes
 *   themes/<theme>/<name>.ts     the recipe: the classes behind those names
 *   app/globals.css              the values the classes read: colours, radius, type, shadows
 *
 * `npm run themes` puts the first two together. The default theme's result is components/ui/<name>.tsx,
 * the file the site runs and the registry serves.
 */
export interface Theme {
  title: string
  description: string
  /** A draft builds on this site's test pages only: the registry does not serve it. */
  draft?: boolean
  /** Values that replace the ones in app/globals.css, names without the dashes. */
  tokens?: { theme?: Record<string, string>; light?: Record<string, string>; dark?: Record<string, string> }
}

export const DEFAULT_THEME = "default"

export const themes: Record<string, Theme> = {
  default: { title: "Default", description: "The look YolkUI comes with." },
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

/** The ones with an address of their own: the default is /r itself, and drafts show only with the test pages. */
export function servedThemes() {
  return Object.keys(themes).filter(
    (name) => name !== DEFAULT_THEME && (!themes[name].draft || process.env.YOLKUI_FIXTURES === "1"),
  )
}
