import type { ReactNode } from "react"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

const PLACEHOLDER = "What changed, and why it matters."
const NOTE = "Ship the Input next, then Avatar and Card."
const LINES = [NOTE, "Then the docs pages, one by one.", "Screenshots last, in both themes.", "VoiceOver and NVDA after that.", "An iPhone pass at the end."]
const TERMS = "You can cancel any time from Settings, Billing."
const OFF = "Notes are off for archived projects."

const samples: Record<string, ReactNode> = {
  default: <Textarea placeholder={PLACEHOLDER} aria-label="Default" className="w-70" />,
  rows: <Textarea rows={6} placeholder={PLACEHOLDER} aria-label="Six rows" className="w-70" />,
  grows: <Textarea defaultValue={LINES.join("\n")} aria-label="Grows" className="w-70" />,
  filled: <Textarea defaultValue={NOTE} aria-label="Filled" className="w-70" />,
  invalid: <Textarea defaultValue="Hi" aria-invalid aria-label="Invalid" className="w-70" />,
  disabled: <Textarea placeholder={OFF} disabled aria-label="Disabled" className="w-70" />,
  "read-only": <Textarea defaultValue={TERMS} readOnly aria-label="Read-only" className="w-70" />,
  field: (
    <Field className="w-70">
      <FieldLabel>Notes</FieldLabel>
      <Textarea defaultValue={NOTE} />
    </Field>
  ),
  "field-invalid": (
    <Field invalid className="w-70">
      <FieldLabel>Message</FieldLabel>
      <Textarea defaultValue="Hi" aria-invalid />
      <FieldError match>Write at least 20 characters.</FieldError>
    </Field>
  ),
  "field-read-only": (
    <Field className="w-70">
      <FieldLabel>Terms</FieldLabel>
      <Textarea defaultValue={TERMS} readOnly />
      <FieldDescription>Set by your administrator.</FieldDescription>
    </Field>
  ),
  "field-disabled": (
    <Field disabled className="w-70">
      <FieldLabel>Notes</FieldLabel>
      <Textarea placeholder={OFF} />
      <FieldDescription>Unarchive the project to edit its notes.</FieldDescription>
    </Field>
  ),
}

export function TextareaSample({ sample = "default" }: { sample?: string }) {
  return samples[sample]
}
