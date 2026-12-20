import { Timeline, TimelineConnector, TimelineDescription, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "@/components/ui/timeline"

const events = [
  { title: "Deployed to production", time: "2:32 PM", date: "2026-11-10T14:32", text: "Version 2.4.1 is live in every region." },
  { title: "Tests passed", time: "2:27 PM", date: "2026-11-10T14:27", text: "All 148 tests passed in 4 minutes." },
  { title: "Pull request merged", time: "2:21 PM", date: "2026-11-10T14:21", text: "Grace merged the fix for the invoice total." },
]

/** A project's activity, newest first: a dot and a line for each event, its title, its time and one line about it. */
export default function TimelineDemo() {
  return (
    <Timeline aria-label="Activity" className="max-w-sm">
      {events.map((event) => (
        <TimelineItem key={event.date}>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>{event.title}</TimelineTitle>
          <TimelineTime dateTime={event.date}>{event.time}</TimelineTime>
          <TimelineDescription>{event.text}</TimelineDescription>
        </TimelineItem>
      ))}
    </Timeline>
  )
}
