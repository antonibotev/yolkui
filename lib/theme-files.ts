import { readdirSync } from "node:fs"

import { assembled, themeCssVars } from "@/lib/registry"
import { DEFAULT_THEME, themes } from "@/themes"

/** The components with a base and recipes of their own. */
export function layeredComponents() {
  return readdirSync("components/base").map((file) => file.replace(/\.tsx$/, ""))
}

/**
 * Every file put together from the layers, by path: the default's in components/ui, and for each
 * other theme the components it draws and its values. `npm run themes` writes them, and a
 * test fails when they fall behind.
 */
export function themeFiles() {
  const files: Record<string, string> = {}
  for (const component of layeredComponents()) files[`components/ui/${component}.tsx`] = assembled(component)!
  for (const theme of Object.keys(themes).filter((name) => name !== DEFAULT_THEME)) {
    const folder = `components/themes/${theme}`
    const drawn = readdirSync(`themes/${theme}`).map((file) => file.replace(/\.ts$/, ""))
    for (const component of drawn) {
      const source = assembled(component, theme)
      if (!source) throw new Error(`themes/${theme}/${component}.ts: components/base has no ${component}`)
      // It uses its siblings in the same theme where the theme draws them.
      files[`${folder}/${component}.tsx`] = source.replace(/@\/components\/ui\/([\w-]+)/g, (path, sibling) =>
        drawn.includes(sibling) ? `@/${folder}/${sibling}` : path,
      )
    }
    files[`${folder}/tokens.css`] = tokensCss(theme)
  }
  return files
}

// The values land on the root, because one built from another (--segment-indicator from
// --soft) gets its value there. A page picks its theme with data-theme.
function tokensCss(name: string) {
  const { light = {}, dark = {}, theme = {} } = themes[name].tokens ?? {}
  const base = themeCssVars()
  const page = `:has([data-theme="${name}"])`
  // An installed project has two blocks and the dark one wins. Here :has() lifts the
  // light values above the default's dark ones, so each needs its dark value beside it.
  const darkValues = Object.fromEntries(
    Object.keys({ ...light, ...dark }).flatMap((token) => {
      const value = dark[token] ?? base.dark[token]
      return value ? [[token, value]] : []
    }),
  )
  const block = (selector: string, vars: Record<string, string>) =>
    Object.keys(vars).length
      ? `${selector} {\n${Object.entries(vars).map(([token, value]) => `  --${token}: ${value};`).join("\n")}\n}\n`
      : ""
  return [
    "/* npm run themes writes this file. Edit themes/index.ts, not this. */\n",
    block(`:root${page}`, { ...theme, ...light }),
    block(`:root.dark${page},\n:root[data-mode="dark"]${page}`, darkValues),
  ].filter(Boolean).join("\n")
}
