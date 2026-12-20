import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"

const log = Array.from({ length: 24 }, (_, index) => `12:${String(index).padStart(2, "0")}:07 GET /api/invoices/${1040 + index} 200 in ${18 + ((index * 7) % 23)}ms`).join("\n")

/** A `max-h-*` class on CodeBlockContent caps the block; the code scrolls inside it, with the arrow keys too. */
export default function CodeBlockHeight() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockContent className="max-h-48" aria-label="Request log">
        {log}
      </CodeBlockContent>
    </CodeBlock>
  )
}
