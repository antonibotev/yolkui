import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { KeyboardKeys } from "@/components/docs/keyboard-keys"
import { componentContent } from "@/lib/docs-content"

const caps = (text: string) => {
  const { container } = render(<KeyboardKeys text={text} />)
  return { caps: [...container.querySelectorAll("[data-slot=kbd]")].map((cap) => cap.textContent), text: container.textContent }
}

describe("the keys in a page's Keyboard table", () => {
  it("draws one cap per key", () => {
    expect(caps("Enter · Space").caps).toEqual(["Enter", "Space"])
    expect(caps("Ctrl + A · ⌘ + A").caps).toEqual(["Ctrl", "A", "⌘", "A"])
    expect(caps("Shift + F10 · Menu key (Windows)").caps).toEqual(["Shift", "F10", "Menu key"])
    expect(caps("0 to 9 · Arrow Up").caps).toEqual(["0", "9", "Arrow Up"])
    expect(caps("/ . - : Space").caps).toEqual(["/", ".", "-", ":", "Space"])
  })

  it("leaves words that name no key as text", () => {
    expect(caps("A letter")).toEqual({ caps: [], text: "A letter" })
  })

  it("keeps every word of every page's table", () => {
    const plain = (text: string | null) => text!.replace(/\s/g, "")
    for (const content of Object.values(componentContent)) {
      for (const [keys] of content?.keyboard ?? []) expect(plain(caps(keys).text)).toBe(plain(keys))
    }
  })
})
