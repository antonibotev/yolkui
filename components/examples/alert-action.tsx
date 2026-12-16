"use client"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

/** One button sits at the end of the text; two go under it with layout="stacked". Outline for the main action, ghost for the second. */
export default function AlertActionExample() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert tone="info">
        <AlertTitle>A new version is ready</AlertTitle>
        <AlertDescription>Restart to update. Your open work is saved first.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">Restart</Button>
        </AlertAction>
      </Alert>
      <Alert tone="destructive" layout="stacked">
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>Your card was declined. Update it to keep your plan.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">Update card</Button>
          <Button size="sm" variant="ghost">
            Not now
          </Button>
        </AlertAction>
      </Alert>
    </div>
  )
}
