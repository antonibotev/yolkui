import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"

/** A string in CodeBlockContent: no header, no numbers. */
export default function CodeBlockBasic() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockContent aria-label="Install command">npm install @base-ui/react</CodeBlockContent>
    </CodeBlock>
  )
}
