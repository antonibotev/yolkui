"use client"

import * as React from "react"

import TabsDemo from "@/components/examples/tabs-demo"
import TabsDisabled from "@/components/examples/tabs-disabled"
import TabsFullWidth from "@/components/examples/tabs-full-width"
import TabsIcons from "@/components/examples/tabs-icons"
import TabsLine from "@/components/examples/tabs-line"
import TabsOverflow from "@/components/examples/tabs-overflow"
import TabsRtl from "@/components/examples/tabs-rtl"
import TabsSizes from "@/components/examples/tabs-sizes"
import TabsVertical from "@/components/examples/tabs-vertical"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

function Controlled() {
  const [value, setValue] = React.useState("day")
  return (
    <div className="flex items-start gap-3">
      <Tabs value={value} onValueChange={(next) => setValue(String(next))}>
        <TabsList aria-label="Period">
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
        </TabsList>
        <TabsContent value="day">Today&apos;s numbers.</TabsContent>
        <TabsContent value="week">This week&apos;s numbers.</TabsContent>
      </Tabs>
      <output data-testid="controlled-value">{value}</output>
    </div>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function TabsKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <TabsDemo key="demo" />],
    ["sizes", <TabsSizes key="sizes" />],
    ["icons", <TabsIcons key="icons" />],
    ["full width", <TabsFullWidth key="full-width" />],
    ["line", <TabsLine key="line" />],
    ["vertical", <TabsVertical key="vertical" />],
    ["overflow", <TabsOverflow key="overflow" />],
    ["disabled", <TabsDisabled key="disabled" />],
    ["rtl", <TabsRtl key="rtl" />],
    ["controlled", <Controlled key="controlled" />],
    [
      "manual activation",
      <Tabs key="manual" defaultValue="draft">
        <TabsList aria-label="Document state" activateOnFocus={false}>
          <TabsTrigger value="draft">Draft</TabsTrigger>
          <TabsTrigger value="published">Published</TabsTrigger>
        </TabsList>
        <TabsContent value="draft">Only you can see it.</TabsContent>
        <TabsContent value="published" keepMounted>
          Everyone with the link can see it.
        </TabsContent>
      </Tabs>,
    ],
  ]
  return (
    <div className="flex flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
