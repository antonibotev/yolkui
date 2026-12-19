// Meter's behaviour, one test per line of its list. Sources: the WAI-ARIA APG meter
// pattern, Base UI's Meter (1.8) and Progress, whose look it shares.
import { readFileSync } from "node:fs"
import * as React from "react"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import MeterBarOnly from "@/components/examples/meter-bar-only"
import MeterCard from "@/components/examples/meter-card"
import MeterDemo from "@/components/examples/meter-demo"
import MeterFormat from "@/components/examples/meter-format"
import MeterRtl from "@/components/examples/meter-rtl"
import MeterTones from "@/components/examples/meter-tones"
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@/components/ui/meter"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!

describe("Meter", () => {
  describe("structure", () => {
    it("is a meter with its value, minimum and maximum", () => {
      render(<Meter value={37} aria-label="Storage" />)
      const meter = screen.getByRole("meter", { name: "Storage" })
      expect(meter).toHaveAttribute("aria-valuenow", "37")
      expect(meter).toHaveAttribute("aria-valuemin", "0")
      expect(meter).toHaveAttribute("aria-valuemax", "100")
    })

    it("takes its own range from min and max", () => {
      render(<Meter value={18.4} min={0} max={50} aria-label="Storage" />)
      const meter = screen.getByRole("meter")
      expect(meter).toHaveAttribute("aria-valuenow", "18.4")
      expect(meter).toHaveAttribute("aria-valuemax", "50")
    })

    it("says the value as a percentage, or in the words getAriaValueText gives", () => {
      const { unmount } = render(<Meter value={37} locale="en-US" aria-label="Storage" />)
      expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "37%")
      unmount()
      render(<Meter value={18.4} max={50} getAriaValueText={(_, value) => `${value} of 50 GB`} aria-label="Storage" />)
      expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "18.4 of 50 GB")
    })

    it("is named by its MeterLabel, or by aria-label without one", () => {
      const { unmount } = render(
        <Meter value={37}>
          <MeterLabel>Storage used</MeterLabel>
        </Meter>,
      )
      expect(screen.getByRole("meter", { name: "Storage used" })).toBeInTheDocument()
      unmount()
      render(<Meter value={64} aria-label="Battery" />)
      expect(screen.getByRole("meter", { name: "Battery" })).toBeInTheDocument()
    })

    it("warns in development when nothing names it", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { unmount } = render(<Meter value={37} />)
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /Meter: it has no name/.test(text))).toHaveLength(1)
      unmount()
      warn.mockClear()
      render(<MeterDemo />)
      render(<MeterBarOnly />)
      await act(settle)
      expect(warn).not.toHaveBeenCalled()
      warn.mockRestore()
    })

    it("takes no focus and no keys", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Meter value={37} aria-label="Storage" />
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
      expect(screen.getByRole("meter")).not.toHaveAttribute("tabindex")
    })

    it("adds the track and the fill after its children", () => {
      const { container } = render(
        <Meter value={37}>
          <MeterLabel>Storage</MeterLabel>
          <MeterValue />
        </Meter>,
      )
      const meter = slot(container, "meter")
      // Base UI ends the meter with a visually hidden span of its own (a VoiceOver aid), which has no slot.
      expect([...meter.children].map((part) => part.getAttribute("data-slot")).filter(Boolean)).toEqual(["meter-label", "meter-value", "meter-track"])
      expect(slot(container, "meter-track").firstElementChild).toBe(slot(container, "meter-indicator"))
    })

    it("sets the fill's width from the value", () => {
      const { container, rerender } = render(<Meter value={37} aria-label="Storage" />)
      expect(slot(container, "meter-indicator").style.width).toBe("37%")
      rerender(<Meter value={25} max={50} aria-label="Storage" />)
      expect(slot(container, "meter-indicator").style.width).toBe("50%")
    })

    it("hands the element to a ref", () => {
      const ref = React.createRef<HTMLDivElement>()
      render(<Meter ref={ref} value={1} aria-label="Storage" />)
      expect(ref.current).toBe(screen.getByRole("meter"))
    })
  })

  describe("value text", () => {
    it("writes the value as a percentage by default", () => {
      const { container } = render(
        <Meter value={37} locale="en-US" aria-label="Storage">
          <MeterValue />
        </Meter>,
      )
      expect(slot(container, "meter-value")).toHaveTextContent("37%")
      expect(slot(container, "meter-value")).toHaveClass("ms-auto", "font-mono", "tabular-nums", "text-muted-foreground")
    })

    it("writes your own words from a function child", () => {
      const { container } = render(
        <Meter value={18.4} max={50} aria-label="Storage">
          <MeterValue>{(_, value) => `${value} of 50 GB`}</MeterValue>
        </Meter>,
      )
      expect(slot(container, "meter-value")).toHaveTextContent("18.4 of 50 GB")
    })

    it("formats the number with format and locale", () => {
      const { container } = render(
        <Meter value={18} max={50} locale="en-US" format={{ style: "unit", unit: "gigabyte" }} aria-label="Storage">
          <MeterValue />
        </Meter>,
      )
      expect(slot(container, "meter-value")).toHaveTextContent("18 GB")
    })
  })

  describe("look", () => {
    it("draws Progress's bar: a 4px muted track and a fill in the primary colour", () => {
      const { container } = render(<Meter value={37} aria-label="Storage" />)
      expect(slot(container, "meter")).toHaveClass("group/meter", "flex", "w-full", "flex-wrap", "gap-y-2", "[--meter-fill:var(--color-primary)]")
      expect(slot(container, "meter")).toHaveAttribute("data-tone", "neutral")
      expect(slot(container, "meter-track")).toHaveClass("h-1", "w-full", "basis-full", "rounded-full", "bg-muted", "overflow-hidden", "forced-colors:outline-1")
      expect(slot(container, "meter-indicator")).toHaveClass("h-full", "bg-(color:--meter-fill)", "transition-[width]", "motion-reduce:transition-none", "forced-colors:bg-[CanvasText]")
    })

    it.each(["accent", "success", "info", "warning", "destructive"] as const)("tone %s sets the fill's colour variable", (tone) => {
      const { container } = render(<Meter value={37} tone={tone} aria-label="Storage" />)
      expect(slot(container, "meter")).toHaveAttribute("data-tone", tone)
      expect(slot(container, "meter").className).toContain("[--meter-fill:")
      expect(slot(container, "meter")).not.toHaveClass("[--meter-fill:var(--color-primary)]")
    })

    // tests/contrast.test.ts checks Progress's fills against the track and the page;
    // Meter's are the same colours under another variable name.
    it("uses the same fill colours as Progress, tone for tone", () => {
      const tones = (file: string, variable: string) =>
        [...readFileSync(file, "utf8").matchAll(new RegExp(`^  (\\w+): "\\[--${variable}:(.+)\\]",$`, "gm"))].map(([, tone, colour]) => `${tone}=${colour}`)
      const meter = tones("components/ui/meter.tsx", "meter-fill")
      expect(meter).toHaveLength(6)
      expect(meter).toEqual(tones("components/ui/progress.tsx", "progress-fill"))
    })

    it("merges a className on every part, string or function", () => {
      const { container } = render(
        <Meter value={37} aria-label="Storage" className={(state) => (state ? "from-a-function" : "")}>
          <MeterLabel className="sr-only">Storage</MeterLabel>
          <MeterValue className="ms-0" />
        </Meter>,
      )
      expect(slot(container, "meter")).toHaveClass("from-a-function", "flex")
      expect(slot(container, "meter-label")).toHaveClass("sr-only", "text-label")
      expect(slot(container, "meter-value")).toHaveClass("ms-0", "font-mono")
      expect(slot(container, "meter-value")).not.toHaveClass("ms-auto")
    })

    it("lets the track and the fill be styled when composed by hand", () => {
      const { container } = render(
        <MeterTrack className="h-2">
          <MeterIndicator className="rounded-full" />
        </MeterTrack>,
        { wrapper: ({ children }) => <Meter value={10} aria-label="Storage">{children}</Meter> },
      )
      expect(container.querySelector("[data-slot=meter-track].h-2")).toBeInTheDocument()
      expect(container.querySelector("[data-slot=meter-indicator].rounded-full")).toBeInTheDocument()
    })
  })

  describe("examples", () => {
    it("the demo is a named meter at 37%", () => {
      render(<MeterDemo />)
      expect(screen.getByRole("meter", { name: "Storage used" })).toHaveAttribute("aria-valuenow", "37")
    })

    it("the format example says the same words on screen and to a screen reader", () => {
      const { container } = render(<MeterFormat />)
      expect(screen.getByRole("meter", { name: "Storage" })).toHaveAttribute("aria-valuetext", "18.4 of 50 GB")
      expect(slot(container, "meter-value")).toHaveTextContent("18.4 of 50 GB")
    })

    it("the tones example sets a tone by level and says it in the label", () => {
      render(<MeterTones />)
      expect(screen.getByRole("meter", { name: "Photos" })).toHaveAttribute("data-tone", "neutral")
      expect(screen.getByRole("meter", { name: "Backups, almost full" })).toHaveAttribute("data-tone", "warning")
      expect(screen.getByRole("meter", { name: "Mail, full" })).toHaveAttribute("data-tone", "destructive")
    })

    it("the card example keeps a name for a screen reader only", () => {
      const { container } = render(<MeterCard />)
      expect(screen.getByRole("meter", { name: "Storage used" })).toHaveAttribute("aria-valuetext", "18.4 GB of 50 GB")
      expect(slot(container, "meter-label")).toHaveClass("sr-only")
    })

    it("the right-to-left example is Arabic with Arabic digits", () => {
      const { container } = render(<MeterRtl />)
      expect(slot(container, "meter")).toHaveAttribute("dir", "rtl")
      expect(slot(container, "meter")).toHaveAttribute("lang", "ar")
      expect(slot(container, "meter-value")).toHaveTextContent("٣٧")
    })

    it.each([
      ["demo", MeterDemo],
      ["format", MeterFormat],
      ["tones", MeterTones],
      ["bar only", MeterBarOnly],
      ["card", MeterCard],
      ["right to left", MeterRtl],
    ])("the %s example has no axe violations", async (_name, Example) => {
      const { container } = render(<Example />)
      await expectNoA11yViolations(container)
    })
  })
})
