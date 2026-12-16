import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import SliderDemo from "@/components/examples/slider-demo"
import SliderField from "@/components/examples/slider-field"
import SliderMarkLabels from "@/components/examples/slider-mark-labels"
import SliderRange from "@/components/examples/slider-range"
import SliderVertical from "@/components/examples/slider-vertical"
import { listen } from "./screen-reader"

// jsdom lays nothing out, so Base UI cannot place an edge-aligned thumb and hides it
// (tests/slider.test.tsx explains); a 384px control and a 20px knob let it.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const size = this.getAttribute("data-slot") === "slider-thumb" ? 20 : 384
    return DOMRect.fromRect({ width: size, height: size })
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("Slider, what a screen reader says", () => {
  it("says the slider by its label with its range and value, and the new value after a key", async () => {
    expect(
      await listen(<SliderDemo />, async (user) => {
        await user.tab()
        await user.keyboard("{ArrowRight}")
        await user.tab({ shift: true })
        await user.tab()
      }),
    ).toEqual([
      "slider, Volume, orientated horizontally, max value 100, min value 0, 40",
      "slider, Volume, orientated horizontally, max value 100, min value 0, 41",
    ])
  })

  it("names each thumb of a range, says its value in words, and its range ends at the other thumb", async () => {
    expect(
      await listen(<SliderRange />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    ).toEqual([
      "slider, Minimum price, orientated horizontally, max value 70, min value 0, current value $20 start range",
      "slider, Maximum price, orientated horizontally, max value 100, min value 20, current value $70 end range",
    ])
  })

  it("says the unit and the description of a slider in a Field", async () => {
    const said = await listen(<SliderField />, (user) => user.tab())
    expect(said[0]).toBe(
      "slider, Session timeout, Minutes of inactivity before you are signed out., orientated horizontally, max value 120, min value 5, current value 30 minutes",
    )
  })

  it("says a word for the value when the marks are words", async () => {
    expect(await listen(<SliderMarkLabels />, (user) => user.tab())).toEqual([
      "slider, Text size, orientated horizontally, max value 2, min value 0, current value Medium",
    ])
  })

  it("says a vertical slider is vertical", async () => {
    expect(
      await listen(<SliderVertical />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    ).toEqual([
      "slider, Bass, orientated vertically, max value 100, min value 0, 60",
      "slider, Treble, orientated vertically, max value 100, min value 0, 40",
    ])
  })
})
