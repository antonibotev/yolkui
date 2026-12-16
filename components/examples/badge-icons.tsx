import { ArrowUpRight, Check, CircleAlert, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"

/** Icons are 12px beside the label; a long label ends in an ellipsis. */
export default function BadgeIcons() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge tone="success">
        <Check />
        Verified
      </Badge>
      <Badge tone="warning" size="sm">
        <CircleAlert />
        Expiring
      </Badge>
      <Badge tone="accent" emphasis="solid">
        Docs
        <ArrowUpRight />
      </Badge>
      <Badge tone="info">
        <RefreshCw />
        Syncing
      </Badge>
      <Badge tone="neutral" className="max-w-36">
        Quarterly-report-final-version-3
      </Badge>
    </div>
  )
}
