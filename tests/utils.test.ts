import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

import { cn } from "@/lib/utils"

// Every type role defined in globals.css (`--text-label`, not its `--line-height`
// sub-properties). Read from the CSS so a new role cannot skip the check below.
const css = readFileSync(join(__dirname, "../app/globals.css"), "utf8")
const roles = [...css.matchAll(/^\s*--text-([a-z0-9-]+):/gm)]
  .map((match) => match[1])
  .filter((name) => !name.includes("--"))

describe("cn", () => {
  it("finds the type roles in globals.css", () => {
    expect(roles).toContain("label")
    expect(roles).toContain("label-sm")
  })

  it.each(roles)("keeps text-%s next to a text colour", (role) => {
    // An unregistered role looks like a colour to tailwind-merge and is dropped.
    expect(cn(`text-${role}`, "text-primary-foreground")).toBe(`text-${role} text-primary-foreground`)
  })

  it("lets a later type role replace an earlier one", () => {
    expect(cn("text-label", "text-label-sm")).toBe("text-label-sm")
  })
})
