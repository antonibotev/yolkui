"use client"

import * as React from "react"

import FieldDemo from "@/components/examples/field-demo"
import FieldHorizontal from "@/components/examples/field-horizontal"
import FieldValidation from "@/components/examples/field-validation"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"

/** Every variant on one page: the docs examples and the parts they leave out. */
export function FieldKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <FieldDemo key="demo" />],
    ["horizontal", <FieldHorizontal key="horizontal" />],
    ["validation", <FieldValidation key="validation" />],
    [
      "required",
      <Field key="required" validationMode="onBlur" className="w-72">
        <FieldLabel>Full name</FieldLabel>
        <Input required />
        <FieldError />
      </Field>,
    ],
    [
      "fieldset",
      <FieldSet key="fieldset" className="max-w-sm">
        <FieldLegend>Shipping address</FieldLegend>
        <FieldDescription>Where the parcel goes.</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel>Street</FieldLabel>
            <Input autoComplete="street-address" />
          </Field>
          <FieldSeparator>or</FieldSeparator>
          <Field>
            <FieldLabel>Pickup point</FieldLabel>
            <Input />
          </Field>
        </FieldGroup>
      </FieldSet>,
    ],
    [
      "responsive",
      <FieldGroup key="responsive" className="max-w-2xl">
        <Field orientation="responsive">
          <FieldContent>
            <FieldTitle>Display name</FieldTitle>
            <FieldDescription>Shown on your posts.</FieldDescription>
          </FieldContent>
          <Input aria-label="Display name" defaultValue="Ada" />
        </Field>
      </FieldGroup>,
    ],
    [
      "disabled",
      <Field key="disabled" disabled className="w-72">
        <FieldLabel>Workspace</FieldLabel>
        <Input defaultValue="yolkui" />
        <FieldDescription>Set when the workspace was made.</FieldDescription>
      </Field>,
    ],
    [
      "settings row",
      <Field key="settings" orientation="horizontal" className="max-w-sm">
        <FieldContent>
          <FieldLabel htmlFor="kitchen-marketing">Marketing emails</FieldLabel>
          <FieldDescription>At most twice a month.</FieldDescription>
        </FieldContent>
        <Switch id="kitchen-marketing" />
      </Field>,
    ],
    [
      "rtl",
      <div key="rtl" dir="rtl" lang="ar">
        <Field invalid className="w-72">
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input defaultValue="ada@" />
          <FieldError match>أدخل عنوانًا كاملاً.</FieldError>
        </Field>
      </div>,
    ],
  ]
  return (
    <div className="flex flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
