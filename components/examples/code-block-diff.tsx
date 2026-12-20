import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from "@/components/ui/code-block"

/** `added` and `removed` fill the line and put a + or a − at its start. */
export default function CodeBlockDiff() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>package.json</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent aria-label="Changes in package.json">
        <CodeBlockLine>{'  "dependencies": {'}</CodeBlockLine>
        <CodeBlockLine variant="removed">{'    "react": "18.3.1",'}</CodeBlockLine>
        <CodeBlockLine variant="added">{'    "react": "19.2.0",'}</CodeBlockLine>
        <CodeBlockLine>{'    "next": "16.0.0"'}</CodeBlockLine>
        <CodeBlockLine>{"  }"}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  )
}
