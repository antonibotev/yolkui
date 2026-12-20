import { CodeBlock, CodeBlockContent, CodeBlockLine } from "@/components/ui/code-block"

/** Each line is a CodeBlockLine; `variant="highlighted"` fills the ones to point at. */
export default function CodeBlockHighlightedLines() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockContent lineNumbers aria-label="Button example">
        <CodeBlockLine>{"export function SaveButton() {"}</CodeBlockLine>
        <CodeBlockLine>{"  return ("}</CodeBlockLine>
        <CodeBlockLine variant="highlighted">{'    <Button variant="accent" type="submit">'}</CodeBlockLine>
        <CodeBlockLine variant="highlighted">{"      Save"}</CodeBlockLine>
        <CodeBlockLine variant="highlighted">{"    </Button>"}</CodeBlockLine>
        <CodeBlockLine>{"  )"}</CodeBlockLine>
        <CodeBlockLine>{"}"}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  )
}
