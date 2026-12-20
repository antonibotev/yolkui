import { File } from "lucide-react"

import {
  CodeBlock as Block,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"

// Shiki writes one of these per line, with a newline between them.
const shikiLine = /^<span class="line">([\s\S]*)<\/span>$/

/**
 * The site's code, in the library's Code Block as it ships: this file sets nothing
 * about its look. A `title` (the file's name) puts the copy button in a bar above the
 * code; without one it floats over the first line. `html` is the code colored on
 * the server (lib/docs-highlight.ts), one CodeBlockLine per line. Several lines get
 * numbers and stop at 20 lines, scrolling past that. The copied text is always `code`.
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
  const copy = (
    <CodeBlockActions>
      <CodeBlockCopyButton value={code} aria-label="Copy code" />
    </CodeBlockActions>
  )

  return (
    <Block className={className}>
      {title ? (
        <CodeBlockHeader>
          <CodeBlockTitle>
            <File />
            {title}
          </CodeBlockTitle>
          {copy}
        </CodeBlockHeader>
      ) : (
        copy
      )}
      <CodeBlockContent lineNumbers={lineNumbers} className="max-h-[calc(20lh+1.5rem)]">
        {html
          ? html.split("\n").map((line, index) => {
              const inner = line.match(shikiLine)?.[1] ?? line
              return <CodeBlockLine key={index}>{inner ? <span dangerouslySetInnerHTML={{ __html: inner }} /> : null}</CodeBlockLine>
            })
          : code}
      </CodeBlockContent>
    </Block>
  )
}
