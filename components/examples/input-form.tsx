"use client";

import * as React from "react";
import { ChevronDown, Copy, Info, Mail } from "lucide-react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input, PasswordInput } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";

// Common web form fields: Input for one icon or unit, InputGroup when a field
// holds more (a prefix and a button, a select, a labeled action).

function Required() {
  return (
    <span aria-hidden="true" className="text-destructive">
      *
    </span>
  );
}

function Optional() {
  return <span className="text-muted-foreground">(optional)</span>;
}

/** A native select that sits inside the field: transparent, our chevron, no box of its own. */
function InlineSelect({
  label,
  options,
  autoComplete,
}: {
  label: string;
  options: { label: string; value: string }[];
  autoComplete?: string;
}) {
  return (
    <span className="relative flex items-center text-muted-foreground">
      <select
        aria-label={label}
        autoComplete={autoComplete}
        className="appearance-none bg-transparent pe-5 font-sans text-body text-foreground outline-none md:text-body-sm"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-0 size-3.5" strokeWidth={2.571} />
    </span>
  );
}

function CopyButton({ label }: { label: string }) {
  return (
    <InputGroupButton
      aria-label={label}
      onClick={(event) => {
        const field = event.currentTarget.closest("[data-slot=input-group]")?.querySelector("input");
        void navigator.clipboard?.writeText(field?.value || field?.placeholder || "");
      }}
    >
      <Copy />
    </InputGroupButton>
  );
}

export default function InputForm() {
  return (
    <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
      <Field>
        <FieldLabel>
          Website URL <Required />
        </FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          {/* The prefix supplies the scheme, so this is text: type="url" would reject
              "example.com". inputMode still brings up the URL keyboard. */}
          <InputGroupInput
            type="text"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            placeholder="example.com"
          />
          <InputGroupAddon align="inline-end">
            <CopyButton label="Copy URL" />
          </InputGroupAddon>
        </InputGroup>
      </Field>

      <Field>
        <FieldLabel>
          Website URL <Required />
        </FieldLabel>
        <InputGroup>
          <InputGroupInput type="url" autoComplete="url" required placeholder="https://www.example.com" />
          <InputGroupAddon align="inline-end">
            <CopyButton label="Copy URL" />
          </InputGroupAddon>
        </InputGroup>
      </Field>

      <Field>
        <FieldLabel>
          Email <Required />
        </FieldLabel>
        <Input type="email" autoComplete="email" required defaultValue="me@email.com" />
      </Field>

      <Field>
        <FieldLabel>
          Email <Optional />
        </FieldLabel>
        <Input type="email" autoComplete="email" defaultValue="me@email.co" />
        <FieldDescription>We won’t spam you, we promise :)</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>
          Email <Required />
        </FieldLabel>
        <Input type="email" autoComplete="email" required defaultValue="me@email.com" leading={<Mail />} />
        <FieldDescription>Used for sign-in and receipts. We won’t spam you, we promise :)</FieldDescription>
      </Field>

      <Field invalid>
        <FieldLabel>
          Email <Required />
        </FieldLabel>
        <Input type="email" autoComplete="email" required defaultValue="me@email" leading={<Mail />} />
        <FieldDescription>Used for sign-in and receipts.</FieldDescription>
        <FieldError match>That’s not a valid email address</FieldError>
      </Field>

      <Field>
        <FieldLabel>ID number</FieldLabel>
        <Input inputMode="numeric" placeholder="000-00-0000" trailing={<Info />} />
      </Field>

      <Field>
        <FieldLabel>Phone number</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            {/* The code and the number autofill separately, so each field gets its own token. */}
            <InlineSelect
              label="Country code"
              autoComplete="tel-country-code"
              options={[
                { label: "US", value: "+1" },
                { label: "UK", value: "+44" },
                { label: "DE", value: "+49" },
              ]}
            />
          </InputGroupAddon>
          <InputGroupInput type="tel" autoComplete="tel-national" placeholder="(555) 000-0000" />
        </InputGroup>
      </Field>

      <Field>
        <FieldLabel>Quick search</FieldLabel>
        <InputGroup>
          <InputGroupInput type="search" placeholder="Start typing…" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>
              <Kbd>
                <span aria-hidden="true">⌘K</span>
                <span className="sr-only">Command K</span>
              </Kbd>
            </InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>

      <Field>
        <FieldLabel>
          Password <Required />
        </FieldLabel>
        {/* A rule like "at least 12 characters" means a new password, so managers offer to generate one. */}
        <PasswordInput autoComplete="new-password" required defaultValue="correct horse" />
        <FieldDescription>At least 12 characters.</FieldDescription>
      </Field>
    </div>
  );
}
