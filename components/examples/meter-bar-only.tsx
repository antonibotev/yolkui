import { Meter } from "@/components/ui/meter"

/** Without a MeterLabel, aria-label names the meter. */
export default function MeterBarOnly() {
  return <Meter value={64} aria-label="Battery" className="max-w-sm" />
}
