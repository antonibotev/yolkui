import { Bold, Pin } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"

const sizes = [
  { size: "xs", label: "xs · 28" },
  { size: "sm", label: "sm · 32" },
  { size: "default", label: "default · 36" },
  { size: "lg", label: "lg · 40" },
] as const

/** Button's sizes and padding: the side holding an icon is tighter, and an icon alone makes a square. */
export default function ToggleSizes() {
  return (
    <div className="space-y-3">
      {sizes.map(({ size, label }) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{label}</span>
          <Toggle size={size} aria-label="Bold" defaultPressed>
            <Bold />
          </Toggle>
          <Toggle size={size}>
            <Pin />
            Pin
          </Toggle>
          <Toggle size={size} variant="outline" defaultPressed>
            <Pin />
            Pin
          </Toggle>
        </div>
      ))}
    </div>
  )
}
