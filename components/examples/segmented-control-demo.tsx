import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

/** One value is always selected; arrow keys move and select. */
export default function SegmentedControlDemo() {
  return (
    <SegmentedControl defaultValue="week" aria-label="Range">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
  )
}
