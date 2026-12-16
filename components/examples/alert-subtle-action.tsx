"use client"

import { Alert, AlertAction, AlertClose, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

/**
 * On a tinted alert the main action is a secondary Button: there it takes the
 * alert's own color, a step darker. The second action stays a ghost Button.
 */
export default function AlertSubtleAction() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert emphasis="subtle" tone="info">
        <AlertTitle>A new version is ready</AlertTitle>
        <AlertDescription>Restart to update. Your open work is saved first.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="secondary">
            Restart
          </Button>
        </AlertAction>
        <AlertClose />
      </Alert>
      <Alert emphasis="subtle" tone="destructive" layout="stacked">
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>Your card was declined. Update it to keep your plan.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="secondary">
            Update card
          </Button>
          <Button size="sm" variant="ghost">
            Not now
          </Button>
        </AlertAction>
      </Alert>
    </div>
  )
}
