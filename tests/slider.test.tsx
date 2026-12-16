import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import SliderDemo from "@/components/examples/slider-demo"
import SliderField from "@/components/examples/slider-field"
import SliderMarkLabels from "@/components/examples/slider-mark-labels"
import SliderMarks from "@/components/examples/slider-marks"
import SliderProgress from "@/components/examples/slider-progress"
import SliderRange from "@/components/examples/slider-range"
import SliderRtl from "@/components/examples/slider-rtl"
import SliderVertical from "@/components/examples/slider-vertical"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Slider, SliderLabel } from "@/components/ui/slider"
import { expectNoA11yViolations } from "./a11y"

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))

// jsdom lays nothing out: every box is 0×0, so Base UI cannot place a thumb kept
// inside the track (thumbAlignment="edge") and leaves it visibility: hidden. A
// 384px control and a 16px knob, as in a browser, let it place them.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const size = this.getAttribute("data-slot") === "slider-thumb" ? 20 : 384
    return DOMRect.fromRect({ width: size, height: size })
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

/** Renders, then lets Base UI place the thumbs (it measures after a microtask). */
async function renderSettled(ui: React.ReactElement) {
  const result = render(ui)
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
  return result
}

describe("Slider", () => {
  it("has shadcn's data-slots, the label before the track", async () => {
    const { container } = await renderSettled(<SliderDemo />)
    const root = container.querySelector("[data-slot=slider]")!
    const slots = [...root.children].map((child) => child.getAttribute("data-slot")).filter(Boolean)
    expect(slots).toEqual(["slider-label", "slider-value", "slider-control"])
    expect(root.querySelector("[data-slot=slider-track] > [data-slot=slider-range]")).not.toBeNull()
    expect(root.querySelectorAll("[data-slot=slider-thumb]")).toHaveLength(1)
  })

  it("is a slider named by its label, with its value and range", async () => {
    await renderSettled(<SliderDemo />)
    const slider = screen.getByRole("slider", { name: "Volume" })
    expect(slider).toHaveValue("40")
    expect(slider).toHaveAttribute("min", "0")
    expect(slider).toHaveAttribute("max", "100")
  })

  it("draws a 4px muted track, the primary fill and a 20px knob with a 28px hit area", async () => {
    const { container } = await renderSettled(<SliderDemo />)
    expect(container.querySelector("[data-slot=slider-track]")).toHaveClass("bg-muted", "rounded-full", "data-[orientation=horizontal]:h-1")
    expect(container.querySelector("[data-slot=slider-range]")).toHaveClass("bg-primary")
    const thumb = container.querySelector("[data-slot=slider-thumb]")!
    expect(thumb).toHaveClass("size-5", "rounded-full", "bg-switch-thumb", "after:-inset-1")
    // Hover lifts the knob: a stronger ring and a deeper shadow, never while disabled,
    // and an invalid knob keeps its red ring.
    expect(thumb.className).toContain("not-data-invalid:not-group-data-disabled/slider:hover:[--switch-thumb-ring:color-mix(in_oklab,var(--foreground)_32%,transparent)]")
    expect(thumb.className).toContain("not-group-data-disabled/slider:hover:[--slider-lift-y:2px]")
    expect(thumb.className).toContain("not-forced-colors:dark:not-group-data-disabled/slider:hover:bg-(--color-gray-500)")
    // The focus outline is drawn by the knob, around the hidden input inside it.
    expect(thumb).toHaveClass("has-focus-visible:outline-2", "has-focus-visible:outline-solid", "has-focus-visible:outline-ring")
  })

  it("moves with the keys: a step, ten with Shift, the ends with Home and End", async () => {
    const user = userEvent.setup()
    await renderSettled(<SliderDemo />)
    const slider = screen.getByRole("slider", { name: "Volume" })
    slider.focus()
    await user.keyboard("{ArrowRight}")
    expect(slider).toHaveValue("41")
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}")
    expect(slider).toHaveValue("51")
    await user.keyboard("{Home}")
    expect(slider).toHaveValue("0")
    await user.keyboard("{End}")
    expect(slider).toHaveValue("100")
  })

  it("shows no bubble: the number stays on the label's line", async () => {
    const { container } = await renderSettled(<SliderDemo />)
    expect(container.querySelector("[data-slot=slider-bubble]")).toBeNull()
  })

  it("is a range with two thumbs, each named, the value written by format", async () => {
    await renderSettled(<SliderRange />)
    expect(screen.getByRole("slider", { name: "Minimum price" })).toHaveValue("20")
    expect(screen.getByRole("slider", { name: "Maximum price" })).toHaveValue("70")
    expect(screen.getByText("$20 – $70")).toHaveAttribute("data-slot", "slider-value")
  })

  it("SliderValue sits at the end of the label's line in the mono font, and follows the thumb", async () => {
    const user = userEvent.setup()
    const { container } = await renderSettled(<SliderDemo />)
    const value = container.querySelector("[data-slot=slider-value]")!
    expect(value).toHaveTextContent("40")
    expect(value).toHaveClass("ms-auto", "font-mono", "text-muted-foreground", "tabular-nums")
    screen.getByRole("slider", { name: "Volume" }).focus()
    await user.keyboard("{ArrowRight}")
    expect(value).toHaveTextContent("41")
  })

  it("draws marks as ticks with their numbers, hidden from screen readers", async () => {
    const { container } = await renderSettled(<SliderMarks />)
    const marks = container.querySelector("[data-slot=slider-marks]")!
    expect(marks).toHaveAttribute("aria-hidden")
    expect(marks.querySelectorAll("[data-slot=slider-tick]")).toHaveLength(5)
    const labels = [...marks.querySelectorAll("[data-slot=slider-mark-label]")].map((label) => label.textContent)
    expect(labels).toEqual(["0", "25", "50", "75", "100"])
    // A tick sits under the thumb's centre, which runs from 10px to the width less 10px.
    const ticks = marks.querySelectorAll<HTMLElement>("[data-slot=slider-tick]")
    expect(ticks[2].style.insetInlineStart).toBe("calc(0.625rem + 0.5 * (100% - 1.25rem))")
    // The first and last numbers sit flush with the ends.
    const ends = marks.querySelectorAll<HTMLElement>("[data-slot=slider-mark-label]")
    expect(ends[0].style.insetInlineStart).toBe("0px")
    expect(ends[4].style.insetInlineEnd).toBe("0px")
  })

  it("snaps to step", async () => {
    const user = userEvent.setup()
    await renderSettled(<SliderMarks />)
    const slider = screen.getByRole("slider", { name: "Opacity" })
    slider.focus()
    await user.keyboard("{ArrowRight}")
    expect(slider).toHaveValue("75")
  })

  it("takes words for its marks, and says them to a screen reader", async () => {
    const { container } = await renderSettled(<SliderMarkLabels />)
    const labels = [...container.querySelectorAll("[data-slot=slider-mark-label]")].map((label) => label.textContent)
    expect(labels).toEqual(["Small", "Medium", "Large"])
    expect(screen.getByRole("slider", { name: "Text size" })).toHaveAttribute("aria-valuetext", "Medium")
    expect(container.querySelector("[data-slot=slider-value]")).toHaveTextContent("Medium")
  })

  it("draws a tick without a number for label: null", async () => {
    const { container } = await renderSettled(<Slider aria-label="Zoom" defaultValue={[50]} marks={[{ value: 50, label: null }]} />)
    expect(container.querySelectorAll("[data-slot=slider-tick]")).toHaveLength(1)
    expect(container.querySelector("[data-slot=slider-mark-label]")).toBeNull()
  })

  it("names a thumb with aria-label, and leaves Base UI's attributes alone when none is given", async () => {
    await renderSettled(<SliderVertical />)
    expect(screen.getByRole("slider", { name: "Bass" })).toHaveAttribute("aria-orientation", "vertical")
    expect(screen.getByRole("slider", { name: "Treble" })).toBeInTheDocument()
    const { container } = await renderSettled(<SliderDemo />)
    expect(container.querySelector("input")).not.toHaveAttribute("aria-label")
  })

  it("draws no marks on a vertical slider", async () => {
    const { container } = await renderSettled(<Slider aria-label="Level" orientation="vertical" defaultValue={[50]} marks={[0, 100]} />)
    expect(container.querySelector("[data-slot=slider-marks]")).toBeNull()
  })

  it("is named by a FieldLabel in a Field; disabled leaves the Tab order and the form", async () => {
    const { container } = await renderSettled(<SliderField />)
    const timeout = screen.getByRole("slider", { name: "Session timeout" })
    expect(timeout).toHaveValue("30")
    expect(timeout).toHaveAttribute("step", "5")
    expect(container.querySelector("[data-slot=slider-value]")).toHaveTextContent("30 min")
    const backups = screen.getByRole("slider", { name: "Backup frequency" })
    expect(backups).toBeDisabled()
    expect(container.querySelectorAll("[data-slot=slider]")[1]).toHaveAttribute("data-disabled")
    expect(container.querySelectorAll("[data-slot=slider]")[1]).toHaveClass("data-disabled:opacity-60")
  })

  it("leaves a disabled slider's value out of the form", async () => {
    const { container } = await renderSettled(
      <form>
        <Slider name="volume" aria-label="Volume" defaultValue={[40]} disabled />
      </form>,
    )
    expect(new FormData(container.querySelector("form")!).get("volume")).toBeNull()
  })

  it("says the unit to a screen reader as SliderValue writes it", async () => {
    await renderSettled(<SliderField />)
    expect(screen.getByRole("slider", { name: "Session timeout" })).toHaveAttribute("aria-valuetext", "30 minutes")
  })

  it("rings the thumb in --destructive when its Field is invalid", async () => {
    const { container } = await renderSettled(
      <Field invalid>
        <Slider defaultValue={[40]}>
          <FieldLabel>Volume</FieldLabel>
        </Slider>
        <FieldError>Too loud for this room.</FieldError>
      </Field>,
    )
    const thumb = container.querySelector("[data-slot=slider-thumb]")!
    expect(thumb).toHaveAttribute("data-invalid")
    expect(thumb).toHaveClass("data-invalid:[--switch-thumb-ring:var(--destructive)]", "data-invalid:has-focus-visible:outline-destructive")
  })

  it("leaves out a mark outside min and max", async () => {
    const { container } = await renderSettled(<Slider aria-label="Zoom" defaultValue={[50]} marks={[0, 100, 150, -5]} />)
    const labels = [...container.querySelectorAll("[data-slot=slider-mark-label]")].map((label) => label.textContent)
    expect(labels).toEqual(["0", "100"])
  })

  it("submits its value with a form under its name", async () => {
    const { container } = await renderSettled(
      <form>
        <Slider name="volume" aria-label="Volume" defaultValue={[40]} />
      </form>,
    )
    const data = new FormData(container.querySelector("form")!)
    expect(data.get("volume")).toBe("40")
  })

  it("follows the direction: in right to left ArrowLeft raises the value, the digits are the page's", async () => {
    const user = userEvent.setup()
    const { container } = await renderSettled(<SliderRtl />)
    const slider = screen.getByRole("slider", { name: "مستوى الصوت" })
    slider.focus()
    await user.keyboard("{ArrowLeft}")
    expect(slider).toHaveValue("41")
    expect(container.querySelector("[data-slot=slider-value]")).toHaveTextContent("٤١")
  })

  it("drives a Progress through value and onValueChange", async () => {
    const user = userEvent.setup()
    await renderSettled(<SliderProgress />)
    screen.getByRole("slider", { name: "Simulated upload" }).focus()
    await user.keyboard("{End}")
    expect(screen.getByRole("progressbar", { name: "Uploading report.pdf" })).toHaveAttribute("aria-valuenow", "100")
  })

  it("lets className be a function of Base UI's state", async () => {
    const { container } = await renderSettled(
      <Slider aria-label="Volume" defaultValue={[40]} className={(state) => (state.disabled ? "is-off" : "is-on")} />,
    )
    expect(container.querySelector("[data-slot=slider]")).toHaveClass("is-on", "group/slider")
  })

  it("warns in development when a thumb has no name", { tags: ["@enhancement"] }, async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    await renderSettled(<Slider defaultValue={[40]} />)
    await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("a thumb has no name"), expect.anything()))
  })

  it("does not warn when a SliderLabel, a FieldLabel or aria-label names it", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    await renderSettled(
      <>
        <Slider defaultValue={[40]}>
          <SliderLabel>Volume</SliderLabel>
        </Slider>
        <Slider aria-label="Bass" defaultValue={[40]} />
        <SliderField />
        <SliderRange />
      </>,
    )
    await nextFrame()
    await nextFrame()
    expect(warn).not.toHaveBeenCalled()
  })

  it("has a thumb per value and keeps them in their own Tab stops", async () => {
    await renderSettled(<SliderRange />)
    const group = screen.getByRole("group", { name: "Price" })
    expect(within(group).getAllByRole("slider")).toHaveLength(2)
  })

  for (const [name, Example] of [
    ["demo", SliderDemo],
    ["range", SliderRange],
    ["marks", SliderMarks],
    ["mark labels", SliderMarkLabels],
    ["progress", SliderProgress],
    ["field", SliderField],
    ["vertical", SliderVertical],
    ["rtl", SliderRtl],
  ] as const) {
    it(`has no axe violations: ${name}`, async () => {
      const { container } = await renderSettled(<Example />)
      await expectNoA11yViolations(container)
    })
  }
})

describe("Slider, the rest of the WAI-ARIA slider patterns", () => {
  it("Up raises the value a step and Down and Left lower it", async () => {
    const user = userEvent.setup()
    await renderSettled(<SliderDemo />)
    const slider = screen.getByRole("slider", { name: "Volume" })
    slider.focus()
    await user.keyboard("{ArrowUp}")
    expect(slider).toHaveValue("41")
    await user.keyboard("{ArrowDown}{ArrowDown}")
    expect(slider).toHaveValue("39")
    await user.keyboard("{ArrowLeft}")
    expect(slider).toHaveValue("38")
  })

  it("Page Up and Page Down move ten steps", async () => {
    const user = userEvent.setup()
    await renderSettled(<SliderDemo />)
    const slider = screen.getByRole("slider", { name: "Volume" })
    slider.focus()
    await user.keyboard("{PageUp}")
    expect(slider).toHaveValue("50")
    await user.keyboard("{PageDown}{PageDown}")
    expect(slider).toHaveValue("30")
  })

  it("puts focus on the thumb, the slider itself", async () => {
    const user = userEvent.setup()
    await renderSettled(<SliderDemo />)
    await user.tab()
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveFocus()
    expect(screen.getByRole("slider", { name: "Volume" }).closest("[data-slot=slider-thumb]")).not.toBeNull()
  })

  it("states its value, least and greatest: aria-valuenow, and min and max on the range input", async () => {
    await renderSettled(<SliderDemo />)
    const slider = screen.getByRole("slider", { name: "Volume" })
    expect(slider).toHaveAttribute("aria-valuenow", "40")
    expect(slider).toHaveAttribute("min", "0")
    expect(slider).toHaveAttribute("max", "100")
  })

  it("is named by its visible label through aria-labelledby", async () => {
    await renderSettled(<SliderDemo />)
    const slider = screen.getByRole("slider", { name: "Volume" })
    expect(document.getElementById(slider.getAttribute("aria-labelledby")!)).toHaveTextContent("Volume")
  })

  it("says aria-orientation vertical when vertical, horizontal otherwise", async () => {
    await renderSettled(
      <div>
        <SliderDemo />
        <SliderVertical />
      </div>,
    )
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveAttribute("aria-orientation", "horizontal")
    expect(screen.getByRole("slider", { name: "Bass" })).toHaveAttribute("aria-orientation", "vertical")
  })

  it("keeps a range's Tab order, start thumb then end thumb, whatever their values", async () => {
    const user = userEvent.setup()
    await renderSettled(<SliderRange />)
    const [start, end] = screen.getAllByRole("slider")
    start.focus()
    for (let i = 0; i < 8; i++) await user.keyboard("{PageUp}")
    expect(start).toHaveValue("70")
    await user.tab()
    expect(end).toHaveFocus()
    await user.tab({ shift: true })
    expect(start).toHaveFocus()
  })

  it("narrows each range thumb's least and greatest value to the thumb beside it", async () => {
    const user = userEvent.setup()
    await renderSettled(<SliderRange />)
    const [start, end] = screen.getAllByRole("slider")
    expect(start).toHaveAttribute("min", "0")
    expect(start).toHaveAttribute("max", "70")
    expect(end).toHaveAttribute("min", "20")
    expect(end).toHaveAttribute("max", "100")
    end.focus()
    await user.keyboard("{PageDown}")
    await waitFor(() => expect(start).toHaveAttribute("max", "60"))
    start.focus()
    await user.keyboard("{ArrowRight}")
    await waitFor(() => expect(end).toHaveAttribute("min", "21"))
  })
})

