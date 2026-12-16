import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

/**
 * The bar stays neutral while it works; the page sets a tone once it knows how the
 * task ended, and the label says it in words.
 */
export default function ProgressTones() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Progress value={56}>
        <ProgressLabel>Uploading report.pdf</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Progress value={100} tone="success">
        <ProgressLabel>report.pdf uploaded</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Progress value={72} tone="destructive">
        <ProgressLabel>Upload failed: connection lost</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  )
}
