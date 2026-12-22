// While the components' classes move into a style sheet, the file a person installs
// must not change: the CLI serves each component with the style's classes written
// back in, and that file has to equal the component as it was before the move (git
// tag `styles-base`). Where the tag is missing (a shallow clone on CI) the check
// skips; e2e/style-baseline.spec.ts guards the pixels beside it.
import { execFileSync } from "node:child_process"
import { describe, expect, it } from "vitest"

import { buildItem, loadSourceRegistry } from "@/lib/registry"

const BASE = "styles-base"

function before(path: string) {
  try {
    return execFileSync("git", ["show", `${BASE}:${path}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
  } catch {
    return null
  }
}

const hasBase = before("package.json") !== null
const components = loadSourceRegistry().items.filter((item) => item.type === "registry:ui")

describe.skipIf(!hasBase)("the installed files stay as they were before the style move", () => {
  for (const item of components) {
    it(item.name, () => {
      for (const file of buildItem(item.name).files ?? []) {
        const old = before(file.path)
        // A component added after the move has nothing to compare with.
        if (old === null) continue
        expect(file.content, file.path).toBe(old)
      }
    })
  }
})
