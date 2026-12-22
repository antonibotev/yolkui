import { readdirSync } from "node:fs"

import { assembled, themeCssVars } from "@/lib/registry"
import { DEFAULT_STYLE, styles } from "@/styles"

/** The components with a base and recipes of their own. */
export function layeredComponents() {
  return readdirSync("components/base").map((file) => file.replace(/\.tsx$/, ""))
}

/**
 * Every file put together from the layers, by path: Yolk's in components/ui, and for each
 * other style the components it draws and its values. `npm run styles` writes them, and a
 * test fails when they fall behind.
 */
export function styleFiles() {
  const files: Record<string, string> = {}
  for (const component of layeredComponents()) files[`components/ui/${component}.tsx`] = assembled(component)!
  for (const style of Object.keys(styles).filter((name) => name !== DEFAULT_STYLE)) {
    const folder = `components/styles/${style}`
    const drawn = readdirSync(`styles/${style}`).map((file) => file.replace(/\.ts$/, ""))
    for (const component of drawn) {
      const source = assembled(component, style)
      if (!source) throw new Error(`styles/${style}/${component}.ts: components/base has no ${component}`)
      // It uses its siblings in the same style where the style draws them.
      files[`${folder}/${component}.tsx`] = source.replace(/@\/components\/ui\/([\w-]+)/g, (path, sibling) =>
        drawn.includes(sibling) ? `@/${folder}/${sibling}` : path,
      )
    }
    files[`${folder}/tokens.css`] = tokensCss(style)
  }
  return files
}

// The values land on the root, because one built from another (--segment-indicator from
// --soft) gets its value there. A page picks its style with data-style.
function tokensCss(name: string) {
  const { light = {}, dark = {}, theme = {} } = styles[name].tokens ?? {}
  const base = themeCssVars()
  const page = `:has([data-style="${name}"])`
  // An installed project has two blocks and the dark one wins. Here :has() lifts the
  // light values above Yolk's dark ones, so each needs its dark value beside it.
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
    "/* npm run styles writes this file. Edit styles/index.ts, not this. */\n",
    block(`:root${page}`, { ...theme, ...light }),
    block(`:root.dark${page},\n:root[data-theme="dark"]${page}`, darkValues),
  ].filter(Boolean).join("\n")
}
