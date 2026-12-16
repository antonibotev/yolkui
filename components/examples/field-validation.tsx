"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input, PasswordInput } from "@/components/ui/input"

const username = /^[a-z0-9-]{3,20}$/i

/**
 * validate checks the value once the field loses focus; an empty FieldError shows its
 * message. A form library's errors go to FieldError as a list.
 */
export default function FieldValidation() {
  return (
    <div className="flex flex-wrap items-start gap-10">
      <Field
        className="w-72"
        validationMode="onBlur"
        validate={(value) => (username.test(String(value ?? "")) ? null : "Use 3 to 20 letters, numbers or dashes.")}
      >
        <FieldLabel>Username</FieldLabel>
        <Input name="username" autoComplete="username" defaultValue="ada lovelace" />
        <FieldDescription>Shown on your profile.</FieldDescription>
        <FieldError />
      </Field>
      <Field invalid className="w-72">
        <FieldLabel>New password</FieldLabel>
        <PasswordInput name="password" autoComplete="new-password" defaultValue="horse" />
        <FieldError errors={[{ message: "Use at least 12 characters." }, { message: "Add a number." }]} />
      </Field>
    </div>
  )
}
