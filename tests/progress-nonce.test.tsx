import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Progress } from "@/components/ui/progress"

// In a file of its own: React inserts the hoisted <style> once per document, so in
// a file where another bar rendered first it would already be there without a nonce.
describe("Progress nonce", () => {
  it("passes a Content-Security-Policy nonce to its <style>", () => {
    render(<Progress value={null} aria-label="Working" nonce="abc123" />)
    const style = document.querySelector('style[data-href="yolk-progress-indeterminate"], style[href="yolk-progress-indeterminate"]')
    expect(style).toHaveAttribute("nonce", "abc123")
  })
})
