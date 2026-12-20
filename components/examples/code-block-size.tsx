import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block"

const output = `> vitest run
 Test Files  12 passed (12)
      Tests  148 passed (148)`

/** `size="sm"`: 12px text and tighter padding, for tool output and logs beside other content. */
export default function CodeBlockSize() {
  return (
    <CodeBlock size="sm" className="max-w-md">
      <CodeBlockHeader>
        <CodeBlockTitle>Test run</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={output} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent aria-label="Test run output">{output}</CodeBlockContent>
    </CodeBlock>
  )
}
