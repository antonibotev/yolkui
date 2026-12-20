import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { TokenInput } from "@/components/ui/token-input"

/** A disabled field fades, takes no focus and sends nothing. A read-only one shows its tokens at full strength with no remove buttons, and still sends them. */
export default function TokenInputDisabled() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <FieldLabel>Labels</FieldLabel>
        <TokenInput disabled defaultValue={["bug", "billing"]} />
        <FieldDescription>Only an admin can change labels.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Reviewers</FieldLabel>
        <TokenInput readOnly defaultValue={["Grace", "Alan"]} />
        <FieldDescription>The team lead sets the reviewers.</FieldDescription>
      </Field>
    </div>
  )
}
