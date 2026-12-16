import { Mail } from "lucide-react"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/** The label, description and error are wired to the field; red is never the only signal. */
export default function FieldDemo() {
  return (
    <div className="flex flex-wrap items-start gap-10">
      <Field className="w-72">
        <FieldLabel>Email</FieldLabel>
        <Input type="email" autoComplete="email" placeholder="you@example.com" leading={<Mail />} />
        <FieldDescription>We only use it to send receipts.</FieldDescription>
      </Field>
      <Field invalid className="w-72">
        <FieldLabel>Email</FieldLabel>
        <Input type="email" autoComplete="email" defaultValue="ada@yolkui" leading={<Mail />} />
        <FieldError match>Enter a full address, like ada@yolkui.com.</FieldError>
      </Field>
    </div>
  )
}
