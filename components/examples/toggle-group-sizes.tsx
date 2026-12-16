import { AlignCenter, AlignLeft, AlignRight } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const sizes = [
  { size: "xs", label: "xs · 28" },
  { size: "sm", label: "sm · 32" },
  { size: "default", label: "default · 36" },
  { size: "lg", label: "lg · 40" },
] as const

/** size and shape on the group apply to every item: Button's sizes, and shape="pill" for round ends. */
export default function ToggleGroupSizes() {
  return (
    <div className="space-y-3">
      {sizes.map(({ size, label }) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{label}</span>
          <ToggleGroup size={size} aria-label={`Text alignment, ${size}`} defaultValue={["left"]}>
            <ToggleGroupItem value="left" aria-label="Align left">
              <AlignLeft />
            </ToggleGroupItem>
            <ToggleGroupItem value="center" aria-label="Align center">
              <AlignCenter />
            </ToggleGroupItem>
            <ToggleGroupItem value="right" aria-label="Align right">
              <AlignRight />
            </ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup size={size} shape="pill" variant="outline" spacing={0} aria-label={`View, ${size}`} defaultValue={["list"]}>
            <ToggleGroupItem value="list">List</ToggleGroupItem>
            <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
          </ToggleGroup>
        </div>
      ))}
    </div>
  )
}
