import { LayoutGrid, LayoutList, Monitor, Moon, Sun } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

/** Day, Week and Month at any size. */
export function SegmentedControlRange(look: Pick<ComponentProps<typeof SegmentedControl>, "size" | "shape">) {
  return (
    <SegmentedControl {...look} defaultValue="week" aria-label="Range">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
  )
}

// Elyx's focus state lands on the first control, so the focused one further along wears
// the same outline by class.
const FOCUS = "text-foreground outline-2 outline-offset-2 outline-ring outline-solid"

const samples: Record<string, ReactNode> = {
  icons: (
    <SegmentedControl defaultValue="system" aria-label="Theme">
      <SegmentedControlItem value="light">
        <Sun />
        Light
      </SegmentedControlItem>
      <SegmentedControlItem value="dark">
        <Moon />
        Dark
      </SegmentedControlItem>
      <SegmentedControlItem value="system">
        <Monitor />
        System
      </SegmentedControlItem>
    </SegmentedControl>
  ),
  "icon-only": (
    <SegmentedControl defaultValue="list" aria-label="View">
      <SegmentedControlItem value="list" aria-label="List">
        <LayoutList />
      </SegmentedControlItem>
      <SegmentedControlItem value="grid" aria-label="Grid">
        <LayoutGrid />
      </SegmentedControlItem>
    </SegmentedControl>
  ),
  full: (
    <div className="w-80">
      <SegmentedControl defaultValue="yearly" aria-label="Billing period" className="w-full">
        <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
        <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
        <SegmentedControlItem value="lifetime">Lifetime</SegmentedControlItem>
      </SegmentedControl>
    </div>
  ),
  focus: (
    <SegmentedControl defaultValue="week" aria-label="Range">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week" className={FOCUS}>Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
  ),
  disabled: (
    <SegmentedControl defaultValue="standard" aria-label="Delivery">
      <SegmentedControlItem value="standard">Standard</SegmentedControlItem>
      <SegmentedControlItem value="express">Express</SegmentedControlItem>
      <SegmentedControlItem value="same-day" disabled>Same day</SegmentedControlItem>
    </SegmentedControl>
  ),
}

export function SegmentedControlSample({ sample = "icons" }: { sample?: string }) {
  return samples[sample]
}
