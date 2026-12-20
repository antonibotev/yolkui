import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block"

const output = `TypeError: Cannot read properties of undefined (reading 'price')
    at total (cart.js:2:48)
    at checkout (cart.js:9:10)`

/** `variant="destructive"` for an error or a run that failed. The title says so in words too. */
export default function CodeBlockDestructive() {
  return (
    <CodeBlock variant="destructive" className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>Build failed</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent aria-label="Build error">{output}</CodeBlockContent>
    </CodeBlock>
  )
}
