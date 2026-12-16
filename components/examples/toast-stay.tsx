"use client"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

/** timeout: 0 keeps a toast until it is closed, for a message that asks for a decision. */
export default function ToastStay() {
  return (
    <Button
      variant="outline"
      onClick={() => {
        const id = toast.add({
          type: "info",
          title: "New version available",
          description: "Reload to get the latest changes.",
          timeout: 0,
          actionProps: { children: "Reload", onClick: () => toast.close(id) },
        })
      }}
    >
      Show update notice
    </Button>
  )
}
