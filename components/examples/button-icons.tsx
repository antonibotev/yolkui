import { ChevronRight, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

const sizes = [
  { size: "xs", label: "xs · 28" },
  { size: "sm", label: "sm · 32" },
  { size: "default", label: "default · 36" },
  { size: "lg", label: "lg · 40" },
] as const

/** The side holding an icon gets less padding; the button works it out from the markup. */
export default function ButtonIcons() {
  return (
    <div className="space-y-3">
      {sizes.map(({ size, label }) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{label}</span>
          <Button size={size}>Save changes</Button>
          <Button size={size}>
            <Plus />
            Save changes
          </Button>
          <Button size={size}>
            Save changes
            <ChevronRight />
          </Button>
          <Button size={size}>
            <Plus />
            Save changes
            <ChevronRight />
          </Button>
        </div>
      ))}
    </div>
  )
}
