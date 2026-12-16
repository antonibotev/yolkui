"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { FileInput } from "@/components/ui/input";

// FileInput in the cases a page meets: sizes and shapes, disabled, translated,
// controlled from outside, and right to left.

function ControlledFileInput() {
  const [files, setFiles] = React.useState<File[]>([]);
  return (
    <Field>
      <FieldLabel>Controlled</FieldLabel>
      <FileInput multiple value={files} onValueChange={setFiles} />
      <div className="flex items-center gap-3">
        <Button size="xs" variant="outline" onClick={() => setFiles([])} disabled={!files.length}>
          Clear from outside
        </Button>
        <FieldDescription>
          {files.length === 1 ? "1 file" : `${files.length} files`} in state
        </FieldDescription>
      </div>
    </Field>
  );
}

export default function InputFile() {
  return (
    <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
      <Field>
        <FieldLabel>Attachment</FieldLabel>
        <FileInput />
      </Field>
      <Field>
        <FieldLabel>Images only, several</FieldLabel>
        <FileInput accept="image/*" multiple rejectLabel="Images only" />
      </Field>
      <Field>
        <FieldLabel>xs</FieldLabel>
        <FileInput size="xs" />
      </Field>
      <Field>
        <FieldLabel>lg, pill</FieldLabel>
        <FileInput size="lg" shape="pill" />
      </Field>
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <FileInput disabled />
      </Field>
      <Field>
        <FieldLabel>Documents (your own labels)</FieldLabel>
        <FileInput
          multiple
          buttonLabel="Upload documents"
          placeholder="No document uploaded"
          formatCount={(count) => `${count} documents`}
          clearLabel="Remove the documents"
          dropLabel="Drop the documents here"
        />
      </Field>
      <ControlledFileInput />
      <Field dir="rtl" lang="ar">
        <FieldLabel>مستند</FieldLabel>
        <FileInput buttonLabel="اختر ملفًا" placeholder="لم يتم اختيار ملف" clearLabel="إزالة الملف" dropLabel="أفلت الملف هنا" />
      </Field>
    </div>
  );
}
