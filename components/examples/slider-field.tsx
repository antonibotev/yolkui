"use client"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Slider, SliderValue } from "@/components/ui/slider"

/**
 * In a Field, a FieldLabel inside the Slider names it and shares the line with
 * SliderValue; FieldDescription says more. SliderValue writes the unit, and
 * getAriaValueText says it to a screen reader too. A disabled slider leaves the Tab order,
 * so the reason goes in the description.
 */
export default function SliderField() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <Field>
        <Slider
          name="timeout"
          defaultValue={[30]}
          min={5}
          max={120}
          step={5}
          getAriaValueText={(formatted) => `${formatted} minutes`}
        >
          <FieldLabel>Session timeout</FieldLabel>
          <SliderValue>{(formatted) => `${formatted} min`}</SliderValue>
        </Slider>
        <FieldDescription>Minutes of inactivity before you are signed out.</FieldDescription>
      </Field>
      <Field disabled>
        <Slider name="backups" defaultValue={[6]} max={24} disabled getAriaValueText={(formatted) => `every ${formatted} hours`}>
          <FieldLabel>Backup frequency</FieldLabel>
          <SliderValue>{(formatted) => `every ${formatted} h`}</SliderValue>
        </Slider>
        <FieldDescription>Set by your administrator.</FieldDescription>
      </Field>
    </div>
  )
}
