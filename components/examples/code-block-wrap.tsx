import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"

const output =
  "warn: The package react-day-picker@10.0.2 asks for date-fns@^4.1.0 as a peer and found date-fns@3.6.0. The install went on, and the calendar may format dates differently."

/** `wrap` breaks a long line at the block's edge. Use it for output and messages people read, not for code they copy. */
export default function CodeBlockWrap() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockContent wrap aria-label="Install warning">
        {output}
      </CodeBlockContent>
    </CodeBlock>
  )
}
