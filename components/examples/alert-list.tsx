import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/** Several problems at once: a title that counts them and a list. */
export default function AlertList() {
  return (
    <Alert tone="destructive" className="max-w-xl">
      <AlertTitle>There were 2 problems with your password</AlertTitle>
      <AlertDescription>
        <ul>
          <li>It must include at least 1 number</li>
          <li>It must include at least 2 uppercase letters</li>
        </ul>
      </AlertDescription>
    </Alert>
  )
}
