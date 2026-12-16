import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

/** Invalid with its error, read-only and disabled, each named by a FieldLabel. */
export default function TextareaStates() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Field invalid>
        <FieldLabel>Message</FieldLabel>
        <Textarea defaultValue="Hi" />
        <FieldError match>Write at least 20 characters.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Terms</FieldLabel>
        <Textarea readOnly defaultValue="You can cancel any time from Settings, Billing." />
        <FieldDescription>Set by your administrator.</FieldDescription>
      </Field>
      <Field disabled>
        <FieldLabel>Notes</FieldLabel>
        <Textarea defaultValue="Notes are off for archived projects." />
        <FieldDescription>Unarchive the project to edit its notes.</FieldDescription>
      </Field>
    </div>
  )
}
