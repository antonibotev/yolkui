import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton } from "@/components/ui/code-block"

const code = `curl https://api.example.com/v1/invoices \\
  -H "Authorization: Bearer $API_KEY"`

/** No header: the actions sit straight inside CodeBlock and float over the first line. */
export default function CodeBlockFloatingActions() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockActions>
        <CodeBlockCopyButton value={code} />
      </CodeBlockActions>
      <CodeBlockContent aria-label="Request">{code}</CodeBlockContent>
    </CodeBlock>
  )
}
