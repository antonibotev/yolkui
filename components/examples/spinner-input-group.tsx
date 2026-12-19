import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"

/** A field that checks what you typed: the spinner sits at its end while the check runs. */
export default function SpinnerInputGroup() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="spinner-username">Username</FieldLabel>
      <InputGroup>
        <InputGroupInput id="spinner-username" defaultValue="maya.chen" autoComplete="off" />
        <InputGroupAddon align="inline-end">
          <Spinner aria-label="Checking the username" />
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription>Letters, numbers and dots.</FieldDescription>
    </Field>
  )
}
