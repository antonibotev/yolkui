"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { ColorPicker, ColorPickerArea, ColorPickerAreaThumb, ColorPickerInput, ColorPickerSlider, ColorPickerSwatch } from "@/components/ui/color-picker"

/** Right to left: the hue slider runs from the right, and the row under it mirrors. The area and the hex stay as they are, since a color has no reading direction. The names are Arabic (lang="ar"), as in a real RTL app. */
export default function ColorPickerRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        {/* "Brand color" · "Hue" · "Hex color" */}
        <ColorPicker aria-label="لون العلامة" defaultValue="#0ea5e9">
          <ColorPickerArea>
            <ColorPickerAreaThumb aria-label="التشبع والسطوع" getValueText={(saturation, brightness) => `التشبع ${saturation}٪، السطوع ${brightness}٪`} />
          </ColorPickerArea>
          <ColorPickerSlider channel="hue" aria-label="درجة اللون" />
          <div className="flex items-center gap-2">
            <ColorPickerSwatch />
            <ColorPickerInput size="sm" aria-label="اللون بالنظام الست عشري" dir="ltr" />
          </div>
        </ColorPicker>
      </div>
    </DirectionProvider>
  )
}
