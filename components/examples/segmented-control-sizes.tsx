import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

const sizes = [
  { size: "xs", label: "xs · 28" },
  { size: "sm", label: "sm · 32" },
  { size: "default", label: "default · 36" },
  { size: "lg", label: "lg · 40" },
] as const

/** The same heights, padding and type as Button; every item as wide as the widest. */
export default function SegmentedControlSizes() {
  return (
    <div className="space-y-3">
      {sizes.map(({ size, label }) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{label}</span>
          <SegmentedControl size={size} aria-label={`Range, ${size}`}>
            <SegmentedControlItem value="day">Day</SegmentedControlItem>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
            <SegmentedControlItem value="month">Month</SegmentedControlItem>
          </SegmentedControl>
          <SegmentedControl size={size} shape="pill" aria-label={`Range, pill ${size}`}>
            <SegmentedControlItem value="day">Day</SegmentedControlItem>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
            <SegmentedControlItem value="month">Month</SegmentedControlItem>
          </SegmentedControl>
        </div>
      ))}
    </div>
  )
}
