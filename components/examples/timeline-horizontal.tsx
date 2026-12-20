import { Timeline, TimelineConnector, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "@/components/ui/timeline"

const phases = [
  { status: "complete", title: "Research", time: "January" },
  { status: "complete", title: "Design", time: "February" },
  { status: "current", title: "Build, in progress", time: "March" },
  { status: "upcoming", title: "Launch", time: "April" },
] as const

/** orientation="horizontal" lays a few short steps in a row, like a roadmap. Each takes an equal share of the width. */
export default function TimelineHorizontal() {
  return (
    <Timeline aria-label="Roadmap" orientation="horizontal" className="w-full max-w-xl">
      {phases.map((phase) => (
        <TimelineItem key={phase.title} status={phase.status}>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>{phase.title}</TimelineTitle>
          <TimelineTime>{phase.time}</TimelineTime>
        </TimelineItem>
      ))}
    </Timeline>
  )
}
