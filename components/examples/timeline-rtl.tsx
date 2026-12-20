import { Timeline, TimelineConnector, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "@/components/ui/timeline"

/** Right to left: the line runs down the right side and the text starts beside it. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function TimelineRtl() {
  return (
    // "Order status"
    <Timeline dir="rtl" lang="ar" aria-label="حالة الطلب" className="max-w-sm">
      <TimelineItem status="complete">
        <TimelineMarker />
        <TimelineConnector />
        {/* "Order placed" · "Monday" */}
        <TimelineTitle>تم تقديم الطلب</TimelineTitle>
        <TimelineTime dateTime="2026-11-09">الاثنين</TimelineTime>
      </TimelineItem>
      <TimelineItem status="current">
        <TimelineMarker />
        <TimelineConnector />
        {/* "Shipped, on its way" · "Today" */}
        <TimelineTitle>تم الشحن، في الطريق</TimelineTitle>
        <TimelineTime dateTime="2026-11-11">اليوم</TimelineTime>
      </TimelineItem>
      <TimelineItem status="upcoming">
        <TimelineMarker />
        <TimelineConnector />
        {/* "Delivered" · "Expected Friday" */}
        <TimelineTitle>تم التسليم</TimelineTitle>
        <TimelineTime dateTime="2026-11-13">متوقع يوم الجمعة</TimelineTime>
      </TimelineItem>
    </Timeline>
  )
}
