import * as React from "react"

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

function Slide({ children }: { children: React.ReactNode }) {
  return <div className="flex aspect-square items-center justify-center rounded-lg border border-border bg-muted text-h2 font-medium text-foreground">{children}</div>
}

/** The space between slides is padding at the start of each slide (ps-1) and the same negative margin on the row (-ms-1). */
export default function CarouselSpacing() {
  return (
    <div className="w-full max-w-md px-12">
      <Carousel aria-label="Numbers, close together" opts={{ align: "start" }}>
        <CarouselContent className="-ms-1">
          {[1, 2, 3, 4, 5, 6].map((number) => (
            <CarouselItem key={number} className="basis-1/2 ps-1 sm:basis-1/3">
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
