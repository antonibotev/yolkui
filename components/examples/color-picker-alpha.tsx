import { ColorPicker, ColorPickerArea, ColorPickerAreaThumb, ColorPickerInput, ColorPickerSlider, ColorPickerSwatch } from "@/components/ui/color-picker"

/** A second slider for alpha. A see-through color shows the checkerboard behind it, and its hex gains two digits. */
export default function ColorPickerAlpha() {
  return (
    <ColorPicker aria-label="Overlay color" defaultValue="#8b5cf680">
      <ColorPickerArea>
        <ColorPickerAreaThumb />
      </ColorPickerArea>
      <ColorPickerSlider channel="hue" />
      <ColorPickerSlider channel="alpha" />
      <div className="flex items-center gap-2">
        <ColorPickerSwatch />
        <ColorPickerInput size="sm" />
      </div>
    </ColorPicker>
  )
}
