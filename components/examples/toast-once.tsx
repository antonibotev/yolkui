"use client"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

/** The same id shows one toast however often it is added, and restarts its timer. */
export default function ToastOnce() {
  return (
    <Button variant="outline" onClick={() => toast.add({ id: "link-copied", type: "success", title: "Link copied" })}>
      Copy link
    </Button>
  )
}
