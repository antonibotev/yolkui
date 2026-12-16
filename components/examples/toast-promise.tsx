"use client"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

function sendInvite() {
  return new Promise<{ email: string }>((resolve) => setTimeout(() => resolve({ email: "ada@example.com" }), 2000))
}

/** One toast follows a piece of work: loading, then success or the error. */
export default function ToastPromise() {
  return (
    <Button
      variant="outline"
      onClick={() => {
        toast
          .promise(sendInvite(), {
            loading: "Sending the invite…",
            success: (result) => ({ title: "Invite sent", description: `${result.email} will get an email.` }),
            error: { title: "Could not send the invite", description: "Check the address and try again." },
          })
          // toast.promise hands the promise back; a failure is already shown in the toast.
          .catch(() => {})
      }}
    >
      Send invite
    </Button>
  )
}
