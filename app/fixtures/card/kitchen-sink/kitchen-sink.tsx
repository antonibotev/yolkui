"use client"

import * as React from "react"

import CardDemo from "@/components/examples/card-demo"
import CardDivider from "@/components/examples/card-divider"
import CardFooterExample from "@/components/examples/card-footer"
import CardImage from "@/components/examples/card-image"
import CardImageEnd from "@/components/examples/card-image-end"
import CardSmall from "@/components/examples/card-small"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

/** Every variant on one page: the docs examples and the cases they leave out. */
export function CardKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <CardDemo key="demo" />],
    ["small", <CardSmall key="small" />],
    ["footer", <CardFooterExample key="footer" />],
    ["divider", <CardDivider key="divider" />],
    ["image", <CardImage key="image" />],
    ["image at the end", <CardImageEnd key="image-end" />],
    [
      "row",
      <div key="row" className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle render={<h3 />}>Short</CardTitle>
          </CardHeader>
          <CardFooter>
            <Button size="sm">Open short</Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle render={<h3 />}>Tall</CardTitle>
            <CardDescription>A description long enough to wrap onto a few lines in a narrow column of the row.</CardDescription>
          </CardHeader>
          <CardContent>More content that makes this card the taller one.</CardContent>
          <CardFooter>
            <Button size="sm">Open tall</Button>
          </CardFooter>
        </Card>
      </div>,
    ],
    [
      "narrow",
      <Card key="narrow" className="w-60">
        <CardHeader>
          <CardTitle render={<h3 />}>https://example.com/a/very/long/address/that/has/no/spaces/at/all</CardTitle>
        </CardHeader>
        <CardFooter>
          <Button variant="outline" size="sm">
            Cancel
          </Button>
          <Button variant="outline" size="sm">
            Duplicate
          </Button>
          <Button size="sm">Save</Button>
        </CardFooter>
      </Card>,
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
