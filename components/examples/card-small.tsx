import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

/** size="sm": a smaller title, the same spacing. */
export default function CardSmall() {
  return (
    <Card size="sm" className="w-full max-w-[300px]">
      <CardHeader>
        <CardTitle render={<h3 />}>Storage</CardTitle>
        <CardDescription>Resets on 1 December</CardDescription>
        <CardAction>
          <Badge tone="success">Healthy</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="flex items-baseline gap-1.5">
          <span className="font-mono text-h3 font-medium tracking-tight">18.4 GB</span>
          <span className="text-muted-foreground">of 50 GB</span>
        </p>
        <div
          role="meter"
          aria-label="Storage used"
          aria-valuemin={0}
          aria-valuemax={50}
          aria-valuenow={18.4}
          aria-valuetext="18.4 GB of 50 GB"
          className="h-1.5 overflow-hidden rounded-full bg-secondary"
        >
          <div className="h-full w-[37%] rounded-full bg-primary" />
        </div>
      </CardContent>
    </Card>
  )
}
