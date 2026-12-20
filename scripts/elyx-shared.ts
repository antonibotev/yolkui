/** What the scripts that write Elyx files share: names, quoting and text layers. */

// Elyx's reserved words cannot name a layer or an import.
const reserved = new Set(
  "and as asset async await board boolean case catch children component const data else export finally fn frame group icon if import in let loop match mod not or priv ref rescue return self shape static struct super text then this throw trait try type use when where".split(
    " ",
  ),
)

/** A layer name from a slug: `alert-dialog` is `alertDialog`, a reserved word gets `Part`. */
export const camel = (slug: string) => {
  const name = slug.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())
  return reserved.has(name) ? `${name}Part` : name
}

export const quote = (text: string) => JSON.stringify(text)

/** The lines every design file starts with: what wrote it, the fonts, the tokens. */
export const header = (script: string, from: string, run: string, imports: string[] = []) => [
  `// Written by ${script} from ${from}. Run ${run}.`,
  `use "elyx/fonts/InterVariable.ttf"`,
  `use "app/fonts/PaperMono-Variable.woff2"`,
  `import "design/tokens/colors.elyx" as colors`,
  `import "design/tokens/type.elyx" as roles`,
  ...imports,
]

/** A text layer in one of the theme's text roles and colors. */
export const roleText = (name: string, contents: string, role: string, color: string, width?: number) =>
  `${name} = text { contents: ${quote(contents)},${width ? ` width: ${width}px,` : ""} fill: colors.colors.${color}, font-family: "Inter Variable", font-size: roles.font-sizes.${role}, font-style: roles.font-styles.${role} }`
