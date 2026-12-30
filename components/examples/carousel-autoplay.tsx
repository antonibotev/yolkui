"use client"

import * as React from "react"
import Autoplay from "embla-carousel-autoplay"

import { Button } from "@/components/ui/button"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, useCarousel } from "@/components/ui/carousel"

function Slide({ children }: { children: React.ReactNode }) {
  return <div className="flex aspect-square items-center justify-center rounded-lg border border-border bg-muted text-h2 font-medium text-foreground">{children}</div>
}

// The button's words say what it will do, so they also tell a screen reader whether the slides are moving.
function Rotation() {
  const { api, playing } = useCarousel()
  const autoplay = api?.plugins().autoplay
  return (
    <Button variant="outline" size="sm" className="mb-2" onClick={() => (playing ? autoplay?.stop() : autoplay?.play())}>
      {playing ? "Stop slide rotation" : "Start slide rotation"}
    </Button>
  )
}

/** Embla's autoplay plugin moves the slides every three seconds. It stops when you press a button, drag, or move focus into the carousel, and the button before the slides starts it again. */
export default function CarouselAutoplay() {
  const [plugins] = React.useState(() => [Autoplay({ delay: 3000 })])
  return (
    <div className="w-full max-w-xs px-12">
      <Carousel aria-label="Numbers that rotate" opts={{ loop: true }} plugins={plugins}>
        <Rotation />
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
