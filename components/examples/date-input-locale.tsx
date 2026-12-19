import { DateInput } from "@/components/ui/date-input"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"

/** The same date in British English, German and Japanese. Each orders its parts its own way. */
export default function DateInputLocale() {
  return (
    <FieldGroup>
      <Field>
        <FieldLabel>Date (en-GB)</FieldLabel>
        <DateInput locale="en-GB" defaultValue="2026-11-02" />
      </Field>
      <Field>
        <FieldLabel>Datum (de-DE)</FieldLabel>
        <DateInput locale="de-DE" lang="de" defaultValue="2026-11-02" />
      </Field>
      <Field>
        <FieldLabel>日付 (ja-JP)</FieldLabel>
        <DateInput locale="ja-JP" lang="ja" defaultValue="2026-11-02" />
      </Field>
    </FieldGroup>
  )
}
