"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Carousel, CarouselContent, CarouselIndicators, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

function Slide({ children }: { children: React.ReactNode }) {
  return <div className="flex aspect-square items-center justify-center rounded-lg border border-border bg-muted text-h2 font-medium text-foreground">{children}</div>
}

/** Right to left: the first slide is on the right, Next moves to the left, and ArrowLeft goes on. Wrap the app in DirectionProvider beside dir="rtl". The text is Arabic (lang="ar"), as in a real RTL app. */
export default function CarouselRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar" className="w-full max-w-xs px-12">
        {/* "Numbers" */}
        <Carousel aria-label="أرقام">
          <CarouselContent>
            {["١", "٢", "٣", "٤", "٥"].map((number) => (
              // "1 of 5"
              <CarouselItem key={number} aria-label={`${number} من ٥`}>
                <Slide>{number}</Slide>
              </CarouselItem>
            ))}
          </CarouselContent>
          {/* "Previous slide" · "Next slide" */}
          <CarouselPrevious aria-label="الشريحة السابقة" />
          <CarouselNext aria-label="الشريحة التالية" />
          {/* "Choose slide" · "Slide 1" */}
          <CarouselIndicators aria-label="اختر شريحة" getLabel={(index) => `الشريحة ${index + 1}`} />
        </Carousel>
      </div>
    </DirectionProvider>
  )
}
