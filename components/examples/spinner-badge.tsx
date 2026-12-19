import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"

/** The badge's text says what is going on, so a screen reader skips the spinner. */
export default function SpinnerBadge() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge>
        <Spinner aria-hidden="true" />
        Syncing
      </Badge>
      <Badge tone="info">
        <Spinner aria-hidden="true" />
        Deploying
      </Badge>
      <Badge tone="warning" shape="pill">
        <Spinner aria-hidden="true" />
        Retrying
      </Badge>
    </div>
  )
}
