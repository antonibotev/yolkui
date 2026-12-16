import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function AlertDemo() {
  return (
    <Alert tone="warning" className="max-w-xl">
      <AlertTitle>Your trial ends in 3 days</AlertTitle>
      <AlertDescription>Add a card to keep your projects and everyone on your team.</AlertDescription>
    </Alert>
  )
}
