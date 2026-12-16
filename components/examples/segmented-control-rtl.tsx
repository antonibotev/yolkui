import { DirectionProvider } from "@base-ui/react/direction-provider"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

/**
 * In a right-to-left page the items flow from the right on their own; the arrow
 * keys follow only with Base UI's DirectionProvider, set once at the app's root
 * beside dir="rtl". The labels are Arabic (lang="ar"), as in a real RTL app.
 */
export default function SegmentedControlRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        {/* Range: day, week, month */}
        <SegmentedControl defaultValue="week" aria-label="النطاق">
          <SegmentedControlItem value="day">يوم</SegmentedControlItem>
          <SegmentedControlItem value="week">أسبوع</SegmentedControlItem>
          <SegmentedControlItem value="month">شهر</SegmentedControlItem>
        </SegmentedControl>
      </div>
    </DirectionProvider>
  )
}
