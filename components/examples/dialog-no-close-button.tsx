"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const link = "https://yolkui.com/s/8f3k2"

/**
 * Nothing to save, one way out: the × gives way to a Close button in the footer
 * (showCloseButton on DialogFooter, shadcn's). Any button of your own works the same
 * as a DialogClose.
 */
export default function DialogNoCloseButton() {
  const [copied, setCopied] = React.useState(false)
  return (
    <Dialog onOpenChange={() => setCopied(false)}>
      <DialogTrigger render={<Button variant="outline" />}>Share</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Share link</DialogTitle>
          <DialogDescription>Anyone with the link can view this project.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Link</FieldLabel>
          <div className="flex gap-2">
            <Input readOnly defaultValue={link} className="flex-1" />
            <Button
              variant="outline"
              size="icon"
              aria-label={copied ? "Copied" : "Copy link"}
              onClick={() => {
                void navigator.clipboard?.writeText(link)
                setCopied(true)
              }}
            >
              {copied ? <Check /> : <Copy />}
            </Button>
          </div>
        </Field>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  )
}
