import { GitMerge, MessageSquare, Rocket } from "lucide-react"

import { Timeline, TimelineConnector, TimelineDescription, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "@/components/ui/timeline"

/** An icon in each marker says what kind of event it is. The marker grows to 24px to hold it. */
export default function TimelineIcons() {
  return (
    <Timeline aria-label="Release activity" className="max-w-sm [--timeline-marker:--spacing(6)]">
      <TimelineItem>
        <TimelineMarker>
          <Rocket />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>Version 2.4 released</TimelineTitle>
        <TimelineTime dateTime="2026-11-10">November 10</TimelineTime>
      </TimelineItem>
      <TimelineItem>
        <TimelineMarker>
          <GitMerge />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>12 pull requests merged</TimelineTitle>
        <TimelineTime dateTime="2026-11-08">November 8</TimelineTime>
      </TimelineItem>
      <TimelineItem>
        <TimelineMarker>
          <MessageSquare />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>Feedback round opened</TimelineTitle>
        <TimelineTime dateTime="2026-11-03">November 3</TimelineTime>
        <TimelineDescription>
          Notes go in the <a href="#feedback">feedback thread</a>.
        </TimelineDescription>
      </TimelineItem>
    </Timeline>
  )
}
