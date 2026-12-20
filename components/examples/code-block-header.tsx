import { Terminal } from "lucide-react"

import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block"

const output = `$ npm run build
> next build
Compiled in 4.2s`

/** The header says what the block holds and keeps the copy button in view. */
export default function CodeBlockHeaderExample() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>
          <Terminal />
          Terminal
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={output} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent aria-label="Terminal output">{output}</CodeBlockContent>
    </CodeBlock>
  )
}
