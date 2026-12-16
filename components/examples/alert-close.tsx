"use client"

import * as React from "react"

import { Alert, AlertClose, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

/**
 * AlertClose hides the alert and hands focus to what comes after it. Here the
 * page keeps the state, so it can bring the alert back.
 */
export default function AlertCloseExample() {
  const [open, setOpen] = React.useState(true)
  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <Alert tone="success" open={open} onOpenChange={setOpen}>
        <AlertTitle>Your changes are saved</AlertTitle>
        <AlertClose />
      </Alert>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Show the alert
      </Button>
    </div>
  )
}
