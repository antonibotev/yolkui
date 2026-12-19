import { DateInput } from "@/components/ui/date-input"

/** The four heights of Button and Input, and the pill shape. */
export default function DateInputSizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <DateInput size="xs" defaultValue="2026-11-02" aria-label="Extra small" />
      <DateInput size="sm" defaultValue="2026-11-02" aria-label="Small" />
      <DateInput defaultValue="2026-11-02" aria-label="Default" />
      <DateInput size="lg" defaultValue="2026-11-02" aria-label="Large" />
      <DateInput shape="pill" defaultValue="2026-11-02" aria-label="Pill" />
    </div>
  )
}
