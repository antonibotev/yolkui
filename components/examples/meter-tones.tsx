import { Meter, MeterLabel, MeterValue } from "@/components/ui/meter"

const disks = [
  { name: "Photos", used: 42 },
  { name: "Backups", used: 81 },
  { name: "Mail", used: 96 },
]

/** The page picks the tone from the level and says the same in the label, so colour is never the only sign. */
function toneOf(used: number) {
  if (used >= 95) return { tone: "destructive", note: "full" } as const
  if (used >= 80) return { tone: "warning", note: "almost full" } as const
  return { tone: "neutral", note: "" } as const
}

export default function MeterTones() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      {disks.map((disk) => {
        const { tone, note } = toneOf(disk.used)
        return (
          <Meter key={disk.name} value={disk.used} tone={tone}>
            <MeterLabel>
              {disk.name}
              {note ? <span className="font-normal text-muted-foreground">, {note}</span> : null}
            </MeterLabel>
            <MeterValue />
          </Meter>
        )
      })}
    </div>
  )
}
