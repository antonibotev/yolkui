import { FileCode } from "lucide-react"

import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block"

const code = `export async function GET() {
  const invoices = await db.invoice.findMany({ where: { paid: false } })
  return Response.json(invoices)
}`

/** A file's name in the header, the copy button at its end, and the code with line numbers. */
export default function CodeBlockDemo() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>
          <FileCode />
          app/api/invoices/route.ts
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers aria-label="app/api/invoices/route.ts">
        {code}
      </CodeBlockContent>
    </CodeBlock>
  )
}
