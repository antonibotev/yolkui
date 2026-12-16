import { createCssVariablesTheme, createHighlighter, type Highlighter } from "shiki"

export type CodeLang = "tsx" | "shellscript" | "json" | "css" | "text"

/**
 * A theme with no colours of its own: each token gets `var(--shiki-token-*)`, and
 * the code block points those at the theme's tokens, so the code follows light and
 * dark like everything else on the page.
 */
const theme = createCssVariablesTheme({ name: "yolkui", variablePrefix: "--shiki-", fontStyle: false })

let highlighter: Promise<Highlighter> | undefined

/** Shell when every line is a command, JSON when it opens with a brace, otherwise TSX. */
export function guessLang(code: string): CodeLang {
  const lines = code.split("\n").filter((line) => line.trim())
  if (lines.every((line) => /^(\$ |npx |pnpm |npm |yarn |bunx? |cd )/.test(line))) return "shellscript"
  if (code.trimStart().startsWith("{")) return "json"
  return "tsx"
}

/**
 * The code's lines as Shiki's HTML, at build time: one `<span class="line">` per
 * line. Only the inside of Shiki's `<code>` is returned; the block draws its own frame.
 */
export async function highlight(code: string, lang: CodeLang = guessLang(code)) {
  highlighter ??= createHighlighter({ themes: [theme], langs: ["tsx", "shellscript", "json", "css"] })
  const html = (await highlighter).codeToHtml(code, { lang, theme: "yolkui" })
  return html.match(/<code>([\s\S]*)<\/code>/)?.[1] ?? ""
}
