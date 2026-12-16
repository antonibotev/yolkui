"use client"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

/** A toast after an action, with a way to take it back. */
export default function ToastDemo() {
  return (
    <Button
      variant="outline"
      onClick={() => {
        const id = toast.add({
          title: "Event created",
          description: "Sunday, December 3 at 9:00 AM",
          actionProps: { children: "Undo", onClick: () => toast.close(id) },
        })
      }}
    >
      Add to calendar
    </Button>
  )
}
