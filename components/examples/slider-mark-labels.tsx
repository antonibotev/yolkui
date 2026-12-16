"use client"

import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"

/**
 * A mark can carry its own words. SliderValue's function child and
 * getAriaValueText say the same words on the page and to a screen reader.
 */
const sizes = ["Small", "Medium", "Large"]

export default function SliderMarkLabels() {
  return (
    <Slider
      defaultValue={[1]}
      min={0}
      max={2}
      marks={sizes.map((label, value) => ({ value, label }))}
      getAriaValueText={(_, value) => sizes[value] ?? ""}
      className="max-w-sm"
    >
      <SliderLabel>Text size</SliderLabel>
      <SliderValue>{(_, values) => sizes[values[0]]}</SliderValue>
    </Slider>
  )
}
