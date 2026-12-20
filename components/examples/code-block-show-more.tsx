"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { CodeBlock, CodeBlockContent, CodeBlockFooter } from "@/components/ui/code-block"

const code = Array.from({ length: 18 }, (_, index) => `  --step-${index + 1}: ${(index + 1) * 4}px;`).join("\n")

/** The footer holds a Show more button. Closed, the content is cut at a height and does not scroll. */
export default function CodeBlockShowMore() {
  const [expanded, setExpanded] = React.useState(false)
  const id = React.useId()
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockContent id={id} className={expanded ? undefined : "max-h-40 overflow-y-hidden"} aria-label="Spacing steps">
        {`:root {\n${code}\n}`}
      </CodeBlockContent>
      <CodeBlockFooter className="justify-center">
        <Button variant="ghost" size="xs" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Show less" : "Show more"}
        </Button>
      </CodeBlockFooter>
    </CodeBlock>
  )
}
