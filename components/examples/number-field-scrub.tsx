import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput, NumberFieldScrubArea } from "@/components/ui/number-field"

/** Drag the label sideways to change the value, as in a design tool. The label still names the field. */
export default function NumberFieldScrub() {
  return (
    <NumberField id="number-field-opacity" defaultValue={80} min={0} max={100} className="w-40">
      <NumberFieldScrubArea>
        <label htmlFor="number-field-opacity" className="cursor-ew-resize font-sans text-label text-foreground">
          Opacity
        </label>
      </NumberFieldScrubArea>
      <NumberFieldGroup>
        <NumberFieldDecrement />
        <NumberFieldInput />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
  )
}
