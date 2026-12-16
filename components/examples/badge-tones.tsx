import { Badge } from "@/components/ui/badge"

const tones = [
  { tone: "neutral", label: "Draft" },
  { tone: "brand", label: "Beta" },
  { tone: "accent", label: "New" },
  { tone: "success", label: "Paid" },
  { tone: "info", label: "Syncing" },
  { tone: "warning", label: "Expiring" },
  { tone: "destructive", label: "Failed" },
] as const

const emphases = ["solid", "subtle", "outline", "dot"] as const

/** tone picks the color, emphasis how loud it is. The words carry the meaning. */
export default function BadgeTones() {
  return (
    <div className="space-y-3">
      {tones.map(({ tone, label }) => (
        <div key={tone} className="flex flex-wrap items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{tone}</span>
          {emphases.map((emphasis) => (
            <span key={emphasis} className="w-24">
              <Badge tone={tone} emphasis={emphasis}>
                {label}
              </Badge>
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
