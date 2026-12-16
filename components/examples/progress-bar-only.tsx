import { Progress } from "@/components/ui/progress"

/** No visible label: aria-label names the bar for a screen reader. */
export default function ProgressBarOnly() {
  return <Progress value={33} aria-label="Profile complete" className="max-w-sm" />
}
