"use client"

import * as React from "react"

import RatingDemo from "@/components/examples/rating-demo"
import RatingDeselectable from "@/components/examples/rating-deselectable"
import RatingDisabled from "@/components/examples/rating-disabled"
import RatingForm from "@/components/examples/rating-form"
import RatingHalf from "@/components/examples/rating-half"
import RatingIcon from "@/components/examples/rating-icon"
import RatingMax from "@/components/examples/rating-max"
import RatingReadOnly from "@/components/examples/rating-read-only"
import RatingRtl from "@/components/examples/rating-rtl"
import RatingSizes from "@/components/examples/rating-sizes"

/** Every variant on one page: the docs examples and the props they leave out. */
export function RatingKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <RatingDemo key="rating-demo" />],
    ["deselectable", <RatingDeselectable key="rating-deselectable" />],
    ["disabled", <RatingDisabled key="rating-disabled" />],
    ["form", <RatingForm key="rating-form" />],
    ["half", <RatingHalf key="rating-half" />],
    ["icon", <RatingIcon key="rating-icon" />],
    ["max", <RatingMax key="rating-max" />],
    ["read only", <RatingReadOnly key="rating-read-only" />],
    ["rtl", <RatingRtl key="rating-rtl" />],
    ["sizes", <RatingSizes key="rating-sizes" />],
  ]
  return (
    <div className="flex flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
