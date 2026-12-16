"use client"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

/** type draws a status icon in its own color; the words still say what happened. */
export default function ToastTypes() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast.add({ title: "Draft kept", description: "You can come back to it later." })}>
        Plain
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.add({ type: "success", title: "Changes saved", description: "Your profile is up to date." })}
      >
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.add({ type: "info", title: "New version available", description: "Reload the page to get it." })}
      >
        Info
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.add({ type: "warning", title: "Storage almost full", description: "You have used 9.4 of 10 GB." })}
      >
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.add({ type: "error", title: "Could not send the invite", description: "Check the address and try again." })
        }
      >
        Error
      </Button>
    </div>
  )
}
