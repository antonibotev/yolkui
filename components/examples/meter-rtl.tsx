import { Meter, MeterLabel, MeterValue } from "@/components/ui/meter"

/**
 * In a right-to-left page the bar fills from the right, and locale writes the
 * value in Arabic digits. The text is Arabic (lang="ar"), as in a real RTL app.
 */
export default function MeterRtl() {
  return (
    // "Storage used"
    <Meter value={37} locale="ar-EG" dir="rtl" lang="ar" className="max-w-sm">
      <MeterLabel>المساحة المستخدمة</MeterLabel>
      <MeterValue />
    </Meter>
  )
}
