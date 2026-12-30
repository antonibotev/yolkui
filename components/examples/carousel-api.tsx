"use client"

import * as React from "react"

import { Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

function Slide({ children }: { children: React.ReactNode }) {
  return <div className="flex aspect-square items-center justify-center rounded-lg border border-border bg-muted text-h2 font-medium text-foreground">{children}</div>
}

/** setApi hands you Embla's API. Here it feeds the line under the carousel, which says where you are. */
export default function CarouselApiDemo() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(1)

  React.useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap() + 1)
    api.on("select", onSelect)
    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  return (
    <div className="w-full max-w-xs px-12">
      <Carousel aria-label="Numbers with a counter" setApi={setApi}>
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
      <p className="mt-2 text-center text-body-sm text-muted-foreground">Slide {current} of 5</p>
    </div>
  )
}
