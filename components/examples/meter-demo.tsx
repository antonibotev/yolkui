import { Meter, MeterLabel, MeterValue } from "@/components/ui/meter"

export default function MeterDemo() {
  return (
    <Meter value={37} className="max-w-sm">
      <MeterLabel>Storage used</MeterLabel>
      <MeterValue />
    </Meter>
  )
}
