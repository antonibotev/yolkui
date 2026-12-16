import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

/**
 * The same alert in a narrow column and in a wide one. Under 384px of its own
 * width the button moves under the text by itself; it follows the alert, not the
 * screen, so a sidebar on a wide screen stacks too.
 */
export default function AlertNarrow() {
  return (
    <div className="flex w-full flex-wrap items-start gap-4">
      <div className="w-full max-w-72">
        <Alert tone="info">
          <AlertTitle>A new version is ready</AlertTitle>
          <AlertDescription>Restart to update.</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline">
              Restart
            </Button>
          </AlertAction>
        </Alert>
      </div>
      <div className="w-full max-w-xl">
        <Alert tone="info">
          <AlertTitle>A new version is ready</AlertTitle>
          <AlertDescription>Restart to update.</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline">
              Restart
            </Button>
          </AlertAction>
        </Alert>
      </div>
    </div>
  )
}
