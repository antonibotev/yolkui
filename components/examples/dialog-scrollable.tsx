"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const sections = [
  ["Your account", "You are responsible for the account and for everything done with it. Keep your password to yourself and tell us at once if someone else uses it."],
  ["Your content", "What you upload stays yours. You give us the right to store it, back it up and show it to the people you share it with, and nothing more."],
  ["Payments", "Plans are billed monthly or yearly in advance. You can cancel at any time; the plan runs to the end of the period you paid for."],
  ["Acceptable use", "Do not use the service to break the law, to send spam, or to get into accounts or systems that are not yours."],
  ["Ending the agreement", "You can delete your account whenever you like. We may close an account that breaks these terms, and we will tell you why."],
  ["Changes", "When these terms change we will email you thirty days before the new terms apply."],
]

/**
 * Long content: the body scrolls between the title and the buttons, so the actions
 * never leave the screen. The body is a plain div (no part needed): overflow-y-auto
 * in the dialog's column shrinks to fit, and -mx-6 px-6 puts its scrollbar at the
 * dialog's edge. tabIndex lets a keyboard scroll it.
 */
export default function DialogScrollable() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Read the terms</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Terms of service</DialogTitle>
          <DialogDescription>Last updated 1 November 2026.</DialogDescription>
        </DialogHeader>
        <div
          role="region"
          aria-label="Terms"
          tabIndex={0}
          className="-mx-6 flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
        >
          {sections.map(([title, text]) => (
            <section key={title} className="flex flex-col gap-1">
              <h3 className="font-medium">{title}</h3>
              <p className="text-muted-foreground">{text}</p>
            </section>
          ))}
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Decline</DialogClose>
          <DialogClose render={<Button />}>Accept</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
