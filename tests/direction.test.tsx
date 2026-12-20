// Every docs example's horizontal widgets, pressed left to right and right to left by
// checkDirection (tests/patterns/): ArrowLeft in RTL must do what ArrowRight does in
// LTR. Examples that are already right to left are the RTL twin of a demo, so they
// are skipped; the demo is checked both ways.
import { describe, it } from "vitest"

import { checkDirection } from "./patterns/check-direction"
import { examples, type ExampleName } from "@/components/examples"
import { render } from "@testing-library/react"

// The widgets whose arrows run along the line.
const selector = [
  "[role=tablist]",
  "[role=radiogroup]",
  "[role=toolbar]",
  "[role=menubar]",
  "[role=grid]",
  "[role=slider]",
  "input[type=range]",
].join(", ")

const horizontal = (el: Element) => {
  const orientation = el.closest("[aria-orientation], [data-orientation]")
  const value = orientation?.getAttribute("aria-orientation") ?? orientation?.getAttribute("data-orientation")
  return value !== "vertical"
}

// A widget Tab can reach: a disabled slider is out of the Tab order, and a range
// calendar's second month shares the first month's one tab stop.
const tabStop = "a[href], button, input, select, textarea, [tabindex]"
const reachable = (el: Element) =>
  [el, ...el.querySelectorAll(tabStop)].some(
    (stop) => stop.matches(tabStop) && (stop as HTMLElement).tabIndex >= 0 && !stop.matches(":disabled"),
  )

function widgets(container: HTMLElement) {
  return [...container.querySelectorAll(selector)].filter(
    (el) => horizontal(el) && reachable(el) && !el.closest("[aria-hidden=true]") && !el.parentElement?.closest(selector),
  )
}

// Settled per example, with the reason.
const knownIn: Partial<Record<ExampleName, RegExp[]>> = {
  // A disabled rating changes nothing on any key, on purpose: its checked star holds the one Tab stop.
  "rating-disabled": [/ArrowRight changes nothing left to right/],
  // Color Picker's area does not mirror: a color has no reading direction, so ArrowRight
  // is more saturation on every page (the area is dir="ltr"). Its hue and alpha sliders do mirror.
  "color-picker-demo": [/slider "Saturation and brightness"/],
  "color-picker-alpha": [/slider "Saturation and brightness"/],
  // A disabled picker changes nothing on any key, on purpose.
  "color-picker-disabled": [/ArrowRight changes nothing left to right/],
}

// Which examples hold a widget, and how many: counted once, left to right.
const cases = (Object.keys(examples) as ExampleName[]).flatMap((name) => {
  const Example = examples[name]
  const { container, unmount } = render(<Example />)
  const own = container.querySelector("[dir=rtl]") ? 0 : widgets(container).length
  unmount()
  return Array.from({ length: own }, (_, index) => ({ name: own > 1 ? `${name} #${index + 1}` : name, example: name, index }))
})

describe("arrow keys follow the reading direction", () => {
  it.each(cases)("$name", async ({ example, index }) => {
    try {
      await checkDirection(examples[example], (container) => widgets(container)[index])
    } catch (error) {
      const lines = String((error as Error).message).split("\n").filter((line) => line.startsWith("- "))
      if (!lines.length) throw error
      const open = lines.filter((line) => !(knownIn[example] ?? []).some((rule) => rule.test(line)))
      if (open.length) throw new Error(open.join("\n"))
    }
  })
})
