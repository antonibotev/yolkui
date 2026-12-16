"use client"

import { Button } from "@/components/ui/button"
import { Toaster, createToastManager } from "@/components/ui/toast"

// A second Toaster with its own manager, only to show another place. An app has
// one Toaster and sets position on it.
const topToast = createToastManager()

/** position moves the toasts: bottom or top, at the start, the center or the end. */
export default function ToastPosition() {
  return (
    <>
      <Button
        variant="outline"
        onClick={() => topToast.add({ title: "Saved to Favorites", description: "Find it under your profile." })}
      >
        Show at the top
      </Button>
      {/* Two regions on one page need two names. */}
      <Toaster toastManager={topToast} position="top-center" label="Notifications at the top" />
    </>
  )
}
