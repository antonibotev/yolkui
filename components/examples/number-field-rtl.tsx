import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Field, FieldLabel } from "@/components/ui/field"
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/components/ui/number-field"

/**
 * Under dir="rtl" the minus button moves to the right and the plus to the left,
 * and locale writes the digits the page's way. The text is Arabic (lang="ar"), as
 * in a real RTL app.
 */
export default function NumberFieldRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        <Field className="w-40">
          {/* "Guests" */}
          <FieldLabel>الضيوف</FieldLabel>
          <NumberField defaultValue={2} min={1} max={8} locale="ar-EG">
            <NumberFieldGroup>
              {/* "Decrease" · "Increase" */}
              <NumberFieldDecrement aria-label="إنقاص" />
              <NumberFieldInput />
              <NumberFieldIncrement aria-label="زيادة" />
            </NumberFieldGroup>
          </NumberField>
        </Field>
      </div>
    </DirectionProvider>
  )
}
