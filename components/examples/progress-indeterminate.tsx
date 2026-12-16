import { Progress, ProgressLabel } from "@/components/ui/progress"

/** value={null}: work is going on, nobody knows for how long. */
export default function ProgressIndeterminate() {
  return (
    <Progress value={null} className="max-w-sm">
      <ProgressLabel>Preparing your export…</ProgressLabel>
    </Progress>
  )
}
