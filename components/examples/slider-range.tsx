"use client"

import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"

/**
 * Two values make a range. Each thumb gets its own name, and format writes the
 * numbers as money, in SliderValue and for a screen reader alike.
 */
export default function SliderRange() {
  return (
    <Slider
      defaultValue={[20, 70]}
      format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      getAriaLabel={(index) => (index === 0 ? "Minimum price" : "Maximum price")}
      className="max-w-sm"
    >
      <SliderLabel>Price</SliderLabel>
      <SliderValue />
    </Slider>
  )
}
