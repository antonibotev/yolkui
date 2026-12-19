import { Spinner } from "@/components/ui/spinner"

/** The arc turns clockwise in both directions, as a clock does. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function SpinnerRtl() {
  return (
    <div dir="rtl" lang="ar" className="flex items-center gap-2 font-sans text-label text-foreground">
      <Spinner aria-hidden="true" />
      {/* "Processing payment…" */}
      <span role="status">جارٍ معالجة الدفع…</span>
    </div>
  )
}
