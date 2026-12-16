import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/** The same four heights as Button, so a field and a button line up. */
export default function InputSizes() {
  return (
    <div className="space-y-3">
      {(["xs", "sm", "default", "lg"] as const).map((size) => (
        <div key={size} className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{size}</span>
          <Input size={size} placeholder="you@example.com" aria-label={`Email, ${size}`} className="w-60" />
          <Button size={size} variant="soft">Subscribe</Button>
        </div>
      ))}
    </div>
  )
}
