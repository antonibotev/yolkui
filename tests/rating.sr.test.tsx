import * as React from "react"
import { describe, expect, it } from "vitest"

import RatingDemo from "@/components/examples/rating-demo"
import RatingHalf from "@/components/examples/rating-half"
import RatingReadOnly from "@/components/examples/rating-read-only"
import { readThrough } from "./screen-reader"

describe("Rating, what a screen reader says", () => {
  it("says the group by its name and each star as a radio named by its score, with its place", async () => {
    expect(await readThrough(<RatingDemo />)).toMatchInlineSnapshot(`
      [
        "radiogroup, Your rating",
        "radio, 1 star, not checked, position 1, set size 5",
        "radio, 2 stars, not checked, position 2, set size 5",
        "radio, 3 stars, not checked, position 3, set size 5",
        "radio, 4 stars, checked, position 4, set size 5",
        "radio, 5 stars, not checked, position 5, set size 5",
        "end of radiogroup, Your rating",
        "4 out of 5",
      ]
    `)
  })

  it("says a half star as a radio of its own", async () => {
    expect(await readThrough(<RatingHalf />)).toMatchInlineSnapshot(`
      [
        "radiogroup, Film rating",
        "radio, 0.5 stars, not checked, position 1, set size 10",
        "radio, 1 star, not checked, position 2, set size 10",
        "radio, 1.5 stars, not checked, position 3, set size 10",
        "radio, 2 stars, not checked, position 4, set size 10",
        "radio, 2.5 stars, checked, position 5, set size 10",
        "radio, 3 stars, not checked, position 6, set size 10",
        "radio, 3.5 stars, not checked, position 7, set size 10",
        "radio, 4 stars, not checked, position 8, set size 10",
        "radio, 4.5 stars, not checked, position 9, set size 10",
        "radio, 5 stars, not checked, position 10, set size 10",
        "end of radiogroup, Film rating",
      ]
    `)
  })

  it("says a read-only rating as one image named by its score", async () => {
    expect(await readThrough(<RatingReadOnly />)).toMatchInlineSnapshot(`
      [
        "image, Rated 4.2 out of 5",
        "4.2 from 128 reviews",
      ]
    `)
  })
})
