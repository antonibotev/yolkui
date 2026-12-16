import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/** emphasis="subtle" tints the whole alert, for a message that has to be seen from afar. */
export default function AlertSubtle() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert emphasis="subtle">
        <AlertTitle>Scheduled maintenance</AlertTitle>
        <AlertDescription>The dashboard will be read-only on Sunday from 02:00 to 04:00 UTC.</AlertDescription>
      </Alert>
      <Alert emphasis="subtle" tone="info">
        <AlertTitle>A new version is ready</AlertTitle>
        <AlertDescription>Reload the page to get it.</AlertDescription>
      </Alert>
      <Alert emphasis="subtle" tone="success">
        <AlertTitle>Payment received</AlertTitle>
        <AlertDescription>A receipt is on its way to your email.</AlertDescription>
      </Alert>
      <Alert emphasis="subtle" tone="warning">
        <AlertTitle>Storage almost full</AlertTitle>
        <AlertDescription>You have used 9.4 of 10 GB.</AlertDescription>
      </Alert>
      <Alert emphasis="subtle" tone="destructive">
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>Check your card details and try again.</AlertDescription>
      </Alert>
    </div>
  )
}
