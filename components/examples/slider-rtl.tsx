"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"

/**
 * In a right-to-left page the fill runs from the right and ArrowLeft raises the
 * value (Base UI's DirectionProvider, beside dir="rtl"); locale writes Arabic digits.
 */
export default function SliderRtl() {
  return (
    <DirectionProvider direction="rtl">
      {/* "Volume" */}
      <Slider defaultValue={[40]} marks={[0, 50, 100]} locale="ar-EG" dir="rtl" lang="ar" className="max-w-sm">
        <SliderLabel>مستوى الصوت</SliderLabel>
        <SliderValue />
      </Slider>
    </DirectionProvider>
  )
}
