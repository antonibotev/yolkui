import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/** Each tone has its icon and writes the text in its color; the words still say what happened. */
export default function AlertTones() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert>
        <AlertTitle>Scheduled maintenance</AlertTitle>
        <AlertDescription>The dashboard will be read-only on Sunday from 02:00 to 04:00 UTC.</AlertDescription>
      </Alert>
      <Alert tone="info">
        <AlertTitle>A new version is ready</AlertTitle>
        <AlertDescription>Reload the page to get it.</AlertDescription>
      </Alert>
      <Alert tone="success">
        <AlertTitle>Payment received</AlertTitle>
        <AlertDescription>A receipt is on its way to your email.</AlertDescription>
      </Alert>
      <Alert tone="warning">
        <AlertTitle>Storage almost full</AlertTitle>
        <AlertDescription>You have used 9.4 of 10 GB.</AlertDescription>
      </Alert>
      <Alert tone="destructive">
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>Check your card details and try again.</AlertDescription>
      </Alert>
    </div>
  )
}
