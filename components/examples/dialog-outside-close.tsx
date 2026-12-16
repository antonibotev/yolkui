"use client"

import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

/**
 * A part outside the dialog's edge: the close button above the corner, as on a
 * picture preview. scroll="outside" lets it show (the default clips at the edge);
 * it stays inside DialogContent, so Tab still reaches it.
 */
export default function DialogOutsideClose() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Preview cover</DialogTrigger>
      <DialogContent scroll="outside" showCloseButton={false} className="mt-10 gap-3 p-3">
        <div
          role="img"
          aria-label="A yellow circle on a gray field"
          className="flex aspect-video items-center justify-center rounded-lg bg-muted"
        >
          <span className="size-16 rounded-full bg-brand" />
        </div>
        <div className="flex flex-col gap-1 px-3 pb-3">
          <DialogTitle>Cover image</DialogTitle>
          <DialogDescription>Shown at the top of the project page and in shared links.</DialogDescription>
        </div>
        <DialogClose render={<Button variant="soft" size="icon-sm" aria-label="Close" className="absolute -top-10 end-0" />}>
          <X />
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
