"use client"

import { Bar, BarChart, XAxis } from "recharts"

import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const data = [
  { day: "Monday", running: 450, swimming: 300 },
  { day: "Tuesday", running: 380, swimming: 420 },
  { day: "Wednesday", running: 520, swimming: 120 },
  { day: "Thursday", running: 140, swimming: 550 },
  { day: "Friday", running: 600, swimming: 350 },
]

const config = {
  running: { label: "Running", color: "var(--chart-1)" },
  swimming: { label: "Swimming", color: "var(--chart-2)" },
} satisfies ChartConfig

/** The tooltip with a dashed mark, a label written by labelFormatter and a unit after each value. */
export default function ChartTooltipExample() {
  return (
    <ChartContainer config={config} className="min-h-52 w-full max-w-xl">
      <BarChart accessibilityLayer data={data} title="Calories burned by day, running and swimming">
        <XAxis dataKey="day" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(value: string) => value.slice(0, 3)} />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              indicator="dashed"
              labelFormatter={(label) => `${label}, calories`}
              formatter={(value, name) => (
                <div className="flex w-full items-center justify-between gap-4">
                  <span className="text-muted-foreground">{config[name as keyof typeof config]?.label ?? name}</span>
                  <span className="font-medium tabular-nums">{Number(value).toLocaleString("en-US")} kcal</span>
                </div>
              )}
            />
          }
        />
        <Bar dataKey="running" stackId="day" fill="var(--color-running)" radius={[0, 0, 4, 4]} />
        <Bar dataKey="swimming" stackId="day" fill="var(--color-swimming)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}
