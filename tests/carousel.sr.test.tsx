import * as React from "react"
import { describe, expect, it } from "vitest"

import CarouselDemo from "@/components/examples/carousel-demo"
import CarouselIndicators from "@/components/examples/carousel-indicators"
import CarouselAutoplay from "@/components/examples/carousel-autoplay"
import { readThrough } from "./screen-reader"

describe("Carousel, what a screen reader says", () => {
  it("says the carousel by its name and each slide by its place", async () => {
    expect(await readThrough(<CarouselDemo />)).toMatchInlineSnapshot(`
      [
        "carousel, Numbers",
        "slide, 1 of 5",
        "1",
        "end of slide, 1 of 5",
        "slide, 2 of 5",
        "2",
        "end of slide, 2 of 5",
        "slide, 3 of 5",
        "3",
        "end of slide, 3 of 5",
        "slide, 4 of 5",
        "4",
        "end of slide, 4 of 5",
        "slide, 5 of 5",
        "5",
        "end of slide, 5 of 5",
        "button, Previous slide, disabled",
        "button, Next slide, disabled",
        "end of carousel, Numbers",
        "status",
      ]
    `)
  })

  it("says the dots after the slides, in their group", async () => {
    expect(await readThrough(<CarouselIndicators />)).toMatchInlineSnapshot(`
      [
        "status",
        "carousel, Numbers with dots",
        "slide, 1 of 4",
        "1",
        "end of slide, 1 of 4",
        "slide, 2 of 4",
        "2",
        "end of slide, 2 of 4",
        "slide, 3 of 4",
        "3",
        "end of slide, 3 of 4",
        "slide, 4 of 4",
        "4",
        "end of slide, 4 of 4",
        "button, Previous slide, disabled",
        "button, Next slide, disabled",
        "group, Choose slide",
        "button, Slide 1, current item, disabled",
        "end of group, Choose slide",
        "end of carousel, Numbers with dots",
      ]
    `)
  })

  it("says the button that stops the rotation before the slides", async () => {
    expect(await readThrough(<CarouselAutoplay />)).toMatchInlineSnapshot(`
      [
        "status",
        "carousel, Numbers that rotate",
        "button, Stop slide rotation, not disabled",
        "slide, 1 of 5",
        "1",
        "end of slide, 1 of 5",
        "slide, 2 of 5",
        "2",
        "end of slide, 2 of 5",
        "slide, 3 of 5",
        "3",
        "end of slide, 3 of 5",
        "slide, 4 of 5",
        "4",
        "end of slide, 4 of 5",
        "slide, 5 of 5",
        "5",
        "end of slide, 5 of 5",
        "button, Previous slide, not disabled",
        "button, Next slide, not disabled",
        "end of carousel, Numbers that rotate",
      ]
    `)
  })
})
