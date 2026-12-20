import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block"

const code = `export function formatPrice(amount, currency) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount)
}`

/** A piece from the middle of a file: `startLine` sets the first number, and the column widens for three digits. */
export default function CodeBlockStartLine() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>lib/format.ts</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers startLine={128} aria-label="lib/format.ts, from line 128">
        {code}
      </CodeBlockContent>
    </CodeBlock>
  )
}
