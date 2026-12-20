import { ColorPicker, ColorPickerArea, ColorPickerAreaThumb, ColorPickerInput, ColorPickerSlider } from "@/components/ui/color-picker"

/** A disabled picker fades and nothing in it changes the color. The line under it says why. */
export default function ColorPickerDisabled() {
  return (
    <div className="flex flex-col gap-2">
      <ColorPicker aria-label="Theme color" aria-describedby="color-picker-disabled-note" disabled defaultValue="#f59e0b">
        <ColorPickerArea>
          <ColorPickerAreaThumb />
        </ColorPickerArea>
        <ColorPickerSlider channel="hue" />
        <ColorPickerInput size="sm" />
      </ColorPicker>
      <p id="color-picker-disabled-note" className="text-caption text-muted-foreground">
        The theme color comes with the Team plan.
      </p>
    </div>
  )
}
