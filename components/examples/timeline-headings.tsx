import { Timeline, TimelineConnector, TimelineDescription, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "@/components/ui/timeline"

/** A changelog: each title is a heading (render={<h3 />}), so a screen reader user jumps from version to version by heading. */
export default function TimelineHeadings() {
  return (
    <Timeline aria-label="Changelog" className="max-w-sm">
      <TimelineItem>
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle render={<h3 />}>Version 2.4</TimelineTitle>
        <TimelineTime dateTime="2026-11-10">November 10, 2026</TimelineTime>
        <TimelineDescription>Invoices export to PDF, and totals round the same way everywhere.</TimelineDescription>
      </TimelineItem>
      <TimelineItem>
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle render={<h3 />}>Version 2.3</TimelineTitle>
        <TimelineTime dateTime="2026-10-02">October 2, 2026</TimelineTime>
        <TimelineDescription>Teams can share a saved filter with a link.</TimelineDescription>
      </TimelineItem>
    </Timeline>
  )
}
