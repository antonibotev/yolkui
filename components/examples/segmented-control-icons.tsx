import { LayoutGrid, LayoutList, Monitor, Moon, Sun } from "lucide-react"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

/** Icons follow Button's spacing; an icon-only item is square and needs aria-label. */
export default function SegmentedControlIcons() {
  return (
    <div className="flex flex-wrap items-center gap-6">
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
      <SegmentedControl defaultValue="list" aria-label="View">
        <SegmentedControlItem value="list" aria-label="List">
          <LayoutList />
        </SegmentedControlItem>
        <SegmentedControlItem value="grid" aria-label="Grid">
          <LayoutGrid />
        </SegmentedControlItem>
      </SegmentedControl>
    </div>
  )
}
