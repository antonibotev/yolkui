import { CodeBlock } from "@/components/docs/code-block"
import { type CodeLang, highlight } from "@/lib/docs-highlight"

/** A code block coloured on the server. */
export async function Code({
  code,
  lang,
  title,
  lineNumbers,
}: {
  code: string
  lang?: CodeLang
  title?: string
  lineNumbers?: boolean
}) {
  return <CodeBlock code={code} html={await highlight(code, lang)} title={title} lineNumbers={lineNumbers} />
}
