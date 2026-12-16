import { readFileSync } from "node:fs"
import path from "node:path"
import { ComponentPreview } from "@/components/docs/component-preview"
import { examples, type ExampleName } from "@/components/examples"
import { highlight } from "@/lib/docs-highlight"

/**
 * One example, live and as source. The code shown is read from the same file the
 * preview renders, at build time, so the two can never drift.
 */
export async function Example({ name }: { name: ExampleName }) {
  const Component = examples[name]
  const code = readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "components/examples", `${name}.tsx`), "utf8").trim()
  return (
    <ComponentPreview code={code} html={await highlight(code, "tsx")} title={`${name}.tsx`}>
      <Component />
    </ComponentPreview>
  )
}
