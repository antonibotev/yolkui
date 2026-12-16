// @vitest-environment node
// Copy page: the Markdown holds every section of the page, in the page's order,
// with each example's code, so an AI agent gets the whole page.
import { describe, expect, it } from "vitest"

import { componentContent } from "@/lib/docs-content"
import { pageMarkdown } from "@/lib/docs-page"

describe("Copy page", () => {
  const page = { title: "Dialog", description: "A window over the page.", href: "/docs/components/dialog" }
  const md = pageMarkdown(page, componentContent.dialog!, { dependencies: ["@base-ui/react@^1.8.0"], files: [{ path: "components/ui/dialog.tsx" }] })
  const heads = md.split("\n").filter((line) => /^#{1,2} /.test(line))

  it("has the page's sections in order", () => {
    expect(heads).toEqual(["# Dialog", "## Installation", "## Usage", "## Composition", "## Examples", "## API Reference", "## Accessibility"])
  })

  it("has every example with its code, RTL last, and the keyboard table", () => {
    const examples = md.split("\n").filter((line) => line.startsWith("### "))
    expect(examples).toContain("### Right to left")
    expect(examples.indexOf("### Right to left")).toBe(examples.indexOf("### Keyboard") - 1)
    expect(md).toContain("export default function DialogRtl")
    expect(md).toContain("| Escape |")
  })

  it("has the install command and the manual steps", () => {
    expect(md).toContain("npx @yolkui/cli add dialog")
    expect(md).toContain("components/ui/dialog.tsx")
  })
})
