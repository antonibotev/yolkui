import { DateInput } from "@/components/ui/date-input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

/**
 * An Arabic date reads from the right: the day comes first, on the right, and
 * ArrowLeft moves to the next part. The digits stay 0 to 9.
 */
export default function DateInputRtl() {
  return (
    <div dir="rtl" lang="ar">
      <Field>
        {/* "Start date" */}
        <FieldLabel>تاريخ البدء</FieldLabel>
        <DateInput locale="ar-EG" defaultValue="2026-11-02" />
        {/* "Day, month, year" */}
        <FieldDescription>اليوم ثم الشهر ثم السنة</FieldDescription>
      </Field>
    </div>
  )
}
