"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Meter, MeterLabel, MeterValue } from "@/components/ui/meter"

/** A level beside the number it measures: the label is there for a screen reader only, since the card's title says it. */
export default function MeterCard() {
  return (
    <Card size="sm" className="w-full max-w-[300px]">
      <CardHeader>
        <CardTitle render={<h3 />}>Storage</CardTitle>
        <CardDescription>Resets on December 1</CardDescription>
        <CardAction>
          <Badge tone="success">Healthy</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Meter value={18.4} max={50} getAriaValueText={(_, value) => `${value} GB of 50 GB`}>
          <MeterLabel className="sr-only">Storage used</MeterLabel>
          <MeterValue className="ms-0 text-foreground">{(_, value) => `${value} GB of 50 GB`}</MeterValue>
        </Meter>
      </CardContent>
    </Card>
  )
}
