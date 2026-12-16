"use client"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

const fields = [
  { id: "width", label: "Width", value: "100%" },
  { id: "max-width", label: "Max. width", value: "300px" },
  { id: "height", label: "Height", value: "25px" },
]

/**
 * A short form in a popover. The title names it for screen readers; focus moves to
 * the first field and returns to the button on Escape or a click outside.
 */
export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Dimensions</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>Set the size of the layer.</PopoverDescription>
        </PopoverHeader>
        <div className="flex flex-col gap-3">
          {fields.map((field) => (
            <Field key={field.id} orientation="horizontal" className="items-center *:data-[slot=field-label]:flex-none">
              <FieldLabel htmlFor={`popover-${field.id}`} className="w-24">
                {field.label}
              </FieldLabel>
              <Input id={`popover-${field.id}`} size="sm" defaultValue={field.value} />
            </Field>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
