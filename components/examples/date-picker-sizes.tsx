import { DatePicker } from "@/components/ui/date-picker"

/** The four heights of Button and Input, and the pill shape. */
export default function DatePickerSizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <DatePicker size="xs" defaultValue="2026-11-02" aria-label="Extra small" />
      <DatePicker size="sm" defaultValue="2026-11-02" aria-label="Small" />
      <DatePicker defaultValue="2026-11-02" aria-label="Default" />
      <DatePicker size="lg" defaultValue="2026-11-02" aria-label="Large" />
      <DatePicker shape="pill" defaultValue="2026-11-02" aria-label="Pill" />
    </div>
  )
}
