import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

/** A dark section on a light page: data-theme on the section, not on <html>. */
export default function ThemingDarkSection() {
  return (
    <section
      data-theme="dark"
      className="flex w-full max-w-[420px] flex-col items-start gap-4 rounded-xl bg-background p-6 text-foreground ring-1 ring-hairline"
    >
      <Badge tone="success" emphasis="subtle">
        New
      </Badge>
      <div className="flex flex-col gap-1">
        <h3 className="text-h6">Dark inside, light around it</h3>
        <p className="text-body-sm text-muted-foreground">Every component in this section takes the dark tokens.</p>
      </div>
      <div className="flex gap-2">
        <Button>Get started</Button>
        <Button variant="outline">Learn more</Button>
      </div>
    </section>
  )
}
