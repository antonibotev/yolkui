import * as React from "react"

import { Carousel, CarouselContent, CarouselIndicators as Indicators, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

function Slide({ children }: { children: React.ReactNode }) {
  return <div className="flex aspect-video items-center justify-center rounded-lg border border-border bg-muted text-h2 font-medium text-foreground">{children}</div>
}

/** CarouselIndicators draws a dot for each stop. The wide dot is the slide that shows; press another to go there. */
export default function CarouselIndicators() {
  return (
    <div className="w-full max-w-sm px-12">
      <Carousel aria-label="Numbers with dots">
        <CarouselContent>
          {[1, 2, 3, 4].map((number) => (
            <CarouselItem key={number}>
              <Slide>{number}</Slide>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <Indicators />
      </Carousel>
    </div>
  )
}
