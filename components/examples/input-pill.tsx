import { Button } from "@/components/ui/button"
import { SearchInput } from "@/components/ui/input"

export default function InputPill() {
  return (
    <div className="space-y-3">
      {(["xs", "sm", "default", "lg"] as const).map((size) => (
        <div key={size} className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{size}</span>
          <SearchInput size={size} shape="pill" defaultValue="Avatar" aria-label={`Search, pill ${size}`} className="w-60" />
          <Button size={size} shape="pill" variant="soft">
            Search
          </Button>
        </div>
      ))}
    </div>
  )
}
