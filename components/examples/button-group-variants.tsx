import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"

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

/** Every variant has a separator in its own color; outline shares its border instead. */
export default function ButtonGroupVariants() {
  return (
    <div className="space-y-3">
      {variants.map((variant) => (
        <div key={variant} className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{variant}</span>
          <ButtonGroup aria-label={`Clipboard, ${variant}`}>
            <Button variant={variant}>Copy</Button>
            {variant !== "outline" && <ButtonGroupSeparator />}
            <Button variant={variant}>Paste</Button>
          </ButtonGroup>
        </div>
      ))}
    </div>
  )
}
