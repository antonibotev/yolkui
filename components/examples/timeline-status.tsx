import { Timeline, TimelineConnector, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "@/components/ui/timeline"

const steps = [
  { status: "complete", title: "Order placed", time: "Monday", date: "2026-11-09" },
  { status: "complete", title: "Packed", time: "Tuesday", date: "2026-11-10" },
  { status: "current", title: "Shipped, on its way", time: "Today", date: "2026-11-11" },
  { status: "upcoming", title: "Delivered", time: "Expected Friday", date: "2026-11-13" },
] as const

/** An order's steps. `status` fills a finished step, rings the current one and leaves an upcoming one hollow. The current step's title says so in words as well. */
export default function TimelineStatus() {
  return (
    <Timeline aria-label="Order status" className="max-w-sm">
      {steps.map((step) => (
        <TimelineItem key={step.title} status={step.status}>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>{step.title}</TimelineTitle>
          <TimelineTime dateTime={step.date}>{step.time}</TimelineTime>
        </TimelineItem>
      ))}
    </Timeline>
  )
}
