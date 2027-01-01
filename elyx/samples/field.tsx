import { Mail } from "lucide-react"
import type { ReactNode } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const samples: Record<string, ReactNode> = {
  description: (
    <Field className="w-70">
      <FieldLabel>Email</FieldLabel>
      <Input type="email" placeholder="you@example.com" leading={<Mail />} />
      <FieldDescription>We only use it to send receipts.</FieldDescription>
    </Field>
  ),
  invalid: (
    <Field invalid className="w-70">
      <FieldLabel>Email</FieldLabel>
      <Input type="email" defaultValue="ada@yolkui" aria-invalid leading={<Mail />} />
      <FieldError match>Enter a full address, like ada@yolkui.com.</FieldError>
    </Field>
  ),
  errors: (
    <Field invalid className="w-70">
      <FieldLabel>New password</FieldLabel>
      <Input defaultValue="horse" aria-invalid />
      <FieldError errors={[{ message: "Use at least 12 characters." }, { message: "Add a number." }]} />
    </Field>
  ),
  disabled: (
    <Field disabled className="w-70">
      <FieldLabel>Username</FieldLabel>
      <Input defaultValue="ada" />
      <FieldDescription>Ask an admin to change it.</FieldDescription>
    </Field>
  ),
  vertical: (
    <Field className="w-70">
      <FieldLabel>Name</FieldLabel>
      <Input defaultValue="Ada Lovelace" />
    </Field>
  ),
  horizontal: (
    <Field orientation="horizontal">
      <Checkbox id="weekly-digest" />
      <FieldLabel htmlFor="weekly-digest">Weekly digest</FieldLabel>
    </Field>
  ),
  content: (
    <Field orientation="horizontal" className="w-80">
      <Checkbox id="security-alerts" defaultChecked />
      <FieldContent>
        <FieldLabel htmlFor="security-alerts">Security alerts</FieldLabel>
        <FieldDescription>New sign-ins and password changes, sent at once.</FieldDescription>
      </FieldContent>
    </Field>
  ),
  // Elyx measures no container, so this is the wide layout: the label beside the control.
  responsive: (
    <Field orientation="horizontal" className="w-70 items-center">
      <FieldLabel>Name</FieldLabel>
      <Input defaultValue="Ada Lovelace" className="w-58" />
    </Field>
  ),
  set: (
    <FieldSet>
      <FieldLegend>Email me about</FieldLegend>
      <Field orientation="horizontal">
        <Checkbox id="product-updates" defaultChecked />
        <FieldLabel htmlFor="product-updates">Product updates</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="tips" />
        <FieldLabel htmlFor="tips">Tips and tutorials</FieldLabel>
      </Field>
    </FieldSet>
  ),
  group: (
    <FieldGroup className="w-70">
      <Field>
        <FieldLabel>First name</FieldLabel>
        <Input defaultValue="Ada" />
      </Field>
      <Field>
        <FieldLabel>Last name</FieldLabel>
        <Input defaultValue="Lovelace" />
      </Field>
    </FieldGroup>
  ),
  // On a card the text's fill is the card's, as Card sets it.
  separator: <FieldSeparator className="w-70 [--avatar-cutout:var(--card)]">or</FieldSeparator>,
}

export function FieldSample({ sample = "vertical" }: { sample?: string }) {
  return samples[sample]
}
