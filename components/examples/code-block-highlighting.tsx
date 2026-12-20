"use client"

import * as React from "react"

import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockLine } from "@/components/ui/code-block"

const code = `// The total of a cart, tax included.
export function total(items: Item[], tax = 0.2) {
  const sum = items.reduce((all, item) => all + item.price, 0)
  return \`Total: \${(sum * (1 + tax)).toFixed(2)}\`
}`

/**
 * The lines of `code`, colored by Shiki once it loads. Its CSS variables theme
 * writes `var(--shiki-token-keyword)` and the like, and CodeBlockContent points
 * those at the theme's tokens, so the colors follow light and dark.
 */
function useHighlightedLines(code: string, lang: string) {
  const [lines, setLines] = React.useState<React.ReactNode[]>(() => code.split("\n"))
  React.useEffect(() => {
    let current = true
    import("shiki")
      .then(async ({ codeToTokens, createCssVariablesTheme }) => {
        const theme = createCssVariablesTheme({ name: "css-variables", variablePrefix: "--shiki-", fontStyle: false })
        const { tokens } = await codeToTokens(code, { lang: lang as "tsx", theme })
        if (!current) return
        setLines(
          tokens.map((line) =>
            line.map((token, index) => (
              <span key={index} style={{ color: token.color }}>
                {token.content}
              </span>
            )),
          ),
        )
      })
      // Without the highlighter the code stays as plain text.
      .catch(() => {})
    return () => {
      current = false
    }
  }, [code, lang])
  return lines
}

/** Code Block colors nothing by itself. Here Shiki builds the tokens and each line goes into a CodeBlockLine. */
export default function CodeBlockHighlighting() {
  const lines = useHighlightedLines(code, "tsx")
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockActions>
        <CodeBlockCopyButton value={code} />
      </CodeBlockActions>
      <CodeBlockContent lineNumbers aria-label="total.ts">
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}
