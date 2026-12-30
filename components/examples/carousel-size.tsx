import * as React from "react"

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

function Slide({ children }: { children: React.ReactNode }) {
  return <div className="flex aspect-square items-center justify-center rounded-lg border border-border bg-muted text-h2 font-medium text-foreground">{children}</div>
}

/** A basis class on each slide sets how many show at once: two on a narrow screen, three from sm up. align: "start" lines the first slide up with the edge. */
export default function CarouselSize() {
  return (
    <div className="w-full max-w-md px-12">
      <Carousel aria-label="Numbers, three at a time" opts={{ align: "start" }}>
        <CarouselContent>
          {[1, 2, 3, 4, 5, 6].map((number) => (
            <CarouselItem key={number} className="basis-1/2 sm:basis-1/3">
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
