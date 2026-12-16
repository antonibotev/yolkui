import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

/**
 * In a right-to-left page the bar fills from the right, and locale writes the
 * value in Arabic digits. The text is Arabic (lang="ar"), as in a real RTL app.
 */
export default function ProgressRtl() {
  return (
    // "Upload progress"
    <Progress value={56} locale="ar-EG" dir="rtl" lang="ar" className="max-w-sm">
      <ProgressLabel>تقدم الرفع</ProgressLabel>
      <ProgressValue />
    </Progress>
  )
}
