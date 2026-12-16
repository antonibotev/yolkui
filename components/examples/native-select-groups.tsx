import { Field, FieldLabel } from "@/components/ui/field"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"

/** A placeholder (an empty, disabled first option) and options in groups. */
export default function NativeSelectGroups() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Timezone</FieldLabel>
      <NativeSelect defaultValue="" className="w-full">
        <NativeSelectOption value="" disabled>
          Select a timezone
        </NativeSelectOption>
        <NativeSelectOptGroup label="Europe">
          <NativeSelectOption value="Europe/London">London</NativeSelectOption>
          <NativeSelectOption value="Europe/Berlin">Berlin</NativeSelectOption>
          <NativeSelectOption value="Europe/Paris">Paris</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="America">
          <NativeSelectOption value="America/New_York">New York</NativeSelectOption>
          <NativeSelectOption value="America/Chicago">Chicago</NativeSelectOption>
          <NativeSelectOption value="America/Los_Angeles">Los Angeles</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="Asia">
          <NativeSelectOption value="Asia/Tokyo">Tokyo</NativeSelectOption>
          <NativeSelectOption value="Asia/Singapore">Singapore</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    </Field>
  )
}
