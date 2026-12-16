"use client"

import { Check, Copy, File } from "lucide-react"
import { Button } from "@/components/ui/button"
import { iconProps } from "@/components/docs/icons"
import { CopyStatus, useCopy } from "@/components/docs/use-copy"
import { cn } from "@/lib/utils"
import styles from "./code-block.module.css"

/**
 * Code in a panel like the preview's: white (the page's --background in dark), the
 * preview's edge, mono text coloured from the theme's tokens (`html` from
 * lib/docs-highlight.ts, built on the server). A `title` (the file's name) puts the
 * copy button in a bar above the code (46 tall, so the button sits 9 from the top as
 * from the end), the file's name in line with the code (20 in); without one it
 * sits on the first line, as far from the top as from the end (18). The code sits
 * 20 in from every edge. Several lines get numbers and stop at 20 lines, scrolling
 * past that. The block reads left to right on an RTL page too, as code does. The
 * copied text is always `code`, never the numbers.
 */
export function CodeBlock({
  code,
  html,
  title,
  lineNumbers = code.includes("\n"),
  className,
}: {
  code: string
  html?: string
  title?: string
  lineNumbers?: boolean
  className?: string
}) {
  const { copied, message, copy } = useCopy()

  const copyButton = (
    <Button variant="ghost" size="icon-xs" aria-label="Copy code" onClick={() => copy(code)} className="text-muted-foreground">
      {copied ? <Check {...iconProps} size={14} /> : <Copy {...iconProps} size={14} />}
    </Button>
  )

  return (
    <div
      dir="ltr"
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl bg-(--docs-panel) shadow-[inset_0_0_0_1px_var(--preview-border)] forced-colors:border forced-colors:border-[CanvasText]",
        className,
      )}
    >
      {title ? (
        <div className="flex h-11.5 shrink-0 items-center justify-between gap-2 border-b border-(--preview-border) ps-5 pe-[9px]">
          <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
            <File {...iconProps} size={14} strokeWidth={2.571} />
            <span className="truncate font-mono text-caption">{title}</span>
          </span>
          {copyButton}
        </div>
      ) : (
        <div className="absolute end-4.5 top-4.5">{copyButton}</div>
      )}
      <pre
        tabIndex={0}
        className={cn(
          styles.code,
          "max-h-[calc(20lh+2.5rem)] min-w-0 overflow-auto py-5 font-mono text-code leading-6 text-foreground",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
          title ? "px-5" : "ps-5 pe-16",
        )}
      >
        {html ? (
          <code className={cn(lineNumbers && styles.numbered)} dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code className={cn(lineNumbers && styles.numbered)}>{code}</code>
        )}
      </pre>
      <CopyStatus message={message} />
    </div>
  )
}
