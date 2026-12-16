import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

/** Give it a width and the items share it equally. */
export default function SegmentedControlFullWidth() {
  return (
    <SegmentedControl defaultValue="yearly" aria-label="Billing period" className="w-full">
      <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
      <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
      <SegmentedControlItem value="lifetime">Lifetime</SegmentedControlItem>
    </SegmentedControl>
  )
}
