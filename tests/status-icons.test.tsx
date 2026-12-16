import { act, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Alert } from "@/components/ui/alert"
import { Toaster, toast } from "@/components/ui/toast"

// Alert and Toast each carry their own copy of the status glyphs, so each file
// installs alone. The copies must stay alike: one status, one shape everywhere.
// Toast's type → Alert's tone.
const pairs = [
  ["success", "success"],
  ["info", "info"],
  ["warning", "warning"],
  ["error", "destructive"],
] as const

// The glyph's shapes, without the attributes each component sets on its own svg.
const shapes = (svg: Element) => svg.innerHTML.replace(/\s+/g, " ").trim()

describe("status icons", () => {
  it.each(pairs)("toast %s and alert %s draw the same glyph", async (type, tone) => {
    render(<Toaster />)
    act(() => {
      toast.add({ type, title: type })
    })
    await waitFor(() => expect(screen.getByRole("dialog", { name: type })).toBeInTheDocument())
    const toastSvg = screen.getByRole("dialog", { name: type }).querySelector("[data-slot=toast-icon] svg")!

    const { container } = render(<Alert tone={tone}>Message</Alert>)
    const alertSvg = container.querySelector("[data-slot=alert-icon] svg")!

    expect(shapes(toastSvg)).toBe(shapes(alertSvg))
    act(() => toast.close())
  })
})
