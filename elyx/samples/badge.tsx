import { ArrowUpRight, Check, CircleAlert, RefreshCw } from "lucide-react"
import type { ReactNode } from "react"
import { Badge } from "@/components/ui/badge"

const samples: Record<string, ReactNode> = {
  sm: (
    <>
      <Badge tone="success" size="sm">Paid</Badge>
      <Badge tone="success" emphasis="dot" size="sm">Paid</Badge>
      <Badge tone="warning" size="sm">
        <CircleAlert />
        Expiring
      </Badge>
    </>
  ),
  default: (
    <>
      <Badge tone="success">Paid</Badge>
      <Badge tone="success" emphasis="dot">Paid</Badge>
      <Badge tone="success">
        <Check />
        Verified
      </Badge>
    </>
  ),
  pill: (
    <>
      <Badge tone="success" shape="pill">Paid</Badge>
      <Badge tone="success" emphasis="dot" shape="pill">Paid</Badge>
    </>
  ),
  count: (
    <>
      <Badge emphasis="solid" size="count">3</Badge>
      <Badge emphasis="solid" size="count">12</Badge>
      <Badge emphasis="solid" size="count">99+</Badge>
      <Badge tone="destructive" emphasis="solid" size="count">2</Badge>
    </>
  ),
  leading: (
    <>
      <Badge tone="success">
        <Check />
        Verified
      </Badge>
      <Badge tone="info">
        <RefreshCw />
        Syncing
      </Badge>
    </>
  ),
  trailing: (
    <Badge tone="accent" emphasis="solid">
      Docs
      <ArrowUpRight />
    </Badge>
  ),
  dot: (
    <>
      <Badge tone="success" emphasis="dot">Paid</Badge>
      <Badge tone="destructive" emphasis="dot">Failed</Badge>
    </>
  ),
  long: <Badge className="max-w-34">Quarterly-report-final-version-3</Badge>,
}

export function BadgeSample({ sample = "default" }: { sample?: string }) {
  return <div className="flex items-center gap-3">{samples[sample]}</div>
}
