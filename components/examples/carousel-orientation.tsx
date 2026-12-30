import * as React from "react"

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

function Slide({ children }: { children: React.ReactNode }) {
  return <div className="flex h-full items-center justify-center rounded-lg border border-border bg-muted text-h2 font-medium text-foreground">{children}</div>
}

/** orientation="vertical" stacks the slides and moves them up and down, with ArrowUp and ArrowDown. The row of slides needs a height. */
export default function CarouselOrientation() {
  return (
    <div className="w-full max-w-xs py-12">
      <Carousel aria-label="Numbers, top to bottom" orientation="vertical" opts={{ align: "start" }}>
        <CarouselContent className="h-52">
          {[1, 2, 3, 4, 5].map((number) => (
            <CarouselItem key={number} className="basis-1/2">
              <Slide>{number}</Slide>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  )
}
