"use client"

import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { iconProps } from "@/components/docs/icons"
import { CopyStatus, useCopy } from "@/components/docs/use-copy"

/**
 * Copies the whole page as Markdown, for an AI agent or a note. The label stays
 * "Copy page" (only the icon turns into a check), and a live region says it worked.
 */
export function CopyPage({ markdown }: { markdown: string }) {
  const { copied, message, copy } = useCopy("Page copied as Markdown")
  return (
    <>
      <Button variant="soft" size="sm" shape="pill" className="shrink-0" onClick={() => copy(markdown)}>
        {copied ? <Check {...iconProps} /> : <Copy {...iconProps} />}
        Copy page
      </Button>
      <CopyStatus message={message} />
    </>
  )
}
