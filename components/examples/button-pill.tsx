import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

const variants = [
  "default",
  "secondary",
  "outline",
  "soft",
  "ghost",
  "destructive",
  "accent",
  "accent-soft",
  "brand",
  "brand-soft",
  "link",
] as const

export default function ButtonPill() {
  return (
    <div className="space-y-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{variant}</span>
          <Button variant={variant} shape="pill" size="xs">Save</Button>
          <Button variant={variant} shape="pill" size="sm">Save</Button>
          <Button variant={variant} shape="pill">Save changes</Button>
          <Button variant={variant} shape="pill" size="lg">Save changes</Button>
          {variant !== "link" && (
            <>
              <Button variant={variant} shape="pill" size="icon-xs" aria-label="Add item">
                <Plus />
              </Button>
              <Button variant={variant} shape="pill" size="icon" aria-label="Add item">
                <Plus />
              </Button>
            </>
          )}
        </div>
      ))}
    </div>
  )
}
