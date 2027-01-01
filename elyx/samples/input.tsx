import { Mail } from "lucide-react"
import type { ReactNode } from "react"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { FileInput, Input, PasswordInput, SearchInput } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

const email = { type: "email", placeholder: "you@example.com", className: "w-70" } as const

const samples: Record<string, ReactNode> = {
  xs: <Input {...email} size="xs" aria-label="Extra small" />,
  sm: <Input {...email} size="sm" aria-label="Small" />,
  default: <Input {...email} aria-label="Default" />,
  lg: <Input {...email} size="lg" aria-label="Large" />,
  pill: <Input {...email} shape="pill" aria-label="Pill" />,
  search: <SearchInput defaultValue="Button group" aria-label="Search components" className="w-70" />,
  password: <PasswordInput defaultValue="hunter2024" aria-label="Password" className="w-70" />,
  unit: (
    <Input defaultValue="72" aria-label="Weight" className="w-35" trailing={<span className="text-body-sm text-muted-foreground">kg</span>} />
  ),
  file: <FileInput aria-label="Report" className="w-70" />,
  "file-chosen": <FileInput value={[{ name: "quarterly-report.pdf" } as File]} aria-label="Report" className="w-70" />,
  filled: <Input {...email} defaultValue="ada@yolkui.com" aria-label="Filled" />,
  invalid: <Input {...email} defaultValue="ada@yolkui" aria-invalid aria-label="Invalid" />,
  disabled: <Input {...email} disabled aria-label="Disabled" />,
  "read-only": <Input {...email} defaultValue="ada@yolkui.com" readOnly aria-label="Read-only" />,
  field: (
    <Field className="w-70">
      <FieldLabel>Email</FieldLabel>
      <Input type="email" placeholder="you@example.com" leading={<Mail />} />
      <FieldDescription>We only use it to send receipts.</FieldDescription>
    </Field>
  ),
  "field-invalid": (
    <Field invalid className="w-70">
      <FieldLabel>Email</FieldLabel>
      <Input type="email" defaultValue="ada@yolkui" aria-invalid leading={<Mail />} />
      <FieldError match>Enter a full address, like ada@yolkui.com.</FieldError>
    </Field>
  ),
  textarea: <Textarea defaultValue="Ship the Input next, then Avatar and Card." aria-label="Notes" className="w-70" />,
}

export function InputSample({ sample = "default" }: { sample?: string }) {
  return samples[sample]
}
