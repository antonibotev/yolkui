import { Alert, AlertDescription } from "@/components/ui/alert"

/** A single line needs no title. A link in the text is underlined and keeps the text's color. */
export default function AlertLink() {
  return (
    <Alert tone="warning" className="max-w-xl">
      <AlertDescription>
        Your trial ends in 3 days. <a href="#">Add a card</a> to keep your projects.
      </AlertDescription>
    </Alert>
  )
}
