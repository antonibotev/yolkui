import * as React from "react"

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

function Slide({ children }: { children: React.ReactNode }) {
  return <div className="flex aspect-square items-center justify-center rounded-lg border border-border bg-muted text-h2 font-medium text-foreground">{children}</div>
}

/** Five slides, one at a time. Press the buttons, drag a slide, or focus a button and use the left and right arrow keys. */
export default function CarouselDemo() {
  return (
    <div className="w-full max-w-xs px-12">
      <Carousel aria-label="Numbers">
        <CarouselContent>
          {[1, 2, 3, 4, 5].map((number) => (
            <CarouselItem key={number}>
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
