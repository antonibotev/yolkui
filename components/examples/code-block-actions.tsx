"use client"

import * as React from "react"
import { WrapText } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block"

const output = `Error: connect ECONNREFUSED 127.0.0.1:5432 while opening a connection to the database "billing" for the nightly invoice job
    at TCPConnectWrap.afterConnect (node:net:1611:16)`

/** A second button beside Copy turns wrapping on and off. The state is yours; CodeBlockContent takes it as `wrap`. */
export default function CodeBlockActionsExample() {
  const [wrap, setWrap] = React.useState(false)
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>worker.log</CodeBlockTitle>
        <CodeBlockActions>
          <Button variant="ghost" size="icon-xs" aria-label="Wrap lines" aria-pressed={wrap} onClick={() => setWrap(!wrap)} className="text-muted-foreground">
            <WrapText />
          </Button>
          <CodeBlockCopyButton value={output} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent wrap={wrap} aria-label="worker.log">
        {output}
      </CodeBlockContent>
    </CodeBlock>
  )
}
