"use client"

import * as React from "react"

import CarouselApi from "@/components/examples/carousel-api"
import CarouselAutoplay from "@/components/examples/carousel-autoplay"
import CarouselDemo from "@/components/examples/carousel-demo"
import CarouselIndicators from "@/components/examples/carousel-indicators"
import CarouselLoop from "@/components/examples/carousel-loop"
import CarouselOrientation from "@/components/examples/carousel-orientation"
import CarouselRtl from "@/components/examples/carousel-rtl"
import CarouselSize from "@/components/examples/carousel-size"
import CarouselSpacing from "@/components/examples/carousel-spacing"

/** Every variant on one page: the docs examples and the props they leave out. */
export function CarouselKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["api", <CarouselApi key="carousel-api" />],
    ["autoplay", <CarouselAutoplay key="carousel-autoplay" />],
    ["demo", <CarouselDemo key="carousel-demo" />],
    ["indicators", <CarouselIndicators key="carousel-indicators" />],
    ["loop", <CarouselLoop key="carousel-loop" />],
    ["orientation", <CarouselOrientation key="carousel-orientation" />],
    ["rtl", <CarouselRtl key="carousel-rtl" />],
    ["size", <CarouselSize key="carousel-size" />],
    ["spacing", <CarouselSpacing key="carousel-spacing" />],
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
