"use client"

import * as React from "react"

import AlertActionExample from "@/components/examples/alert-action"
import AlertCloseExample from "@/components/examples/alert-close"
import AlertDemo from "@/components/examples/alert-demo"
import AlertIcon from "@/components/examples/alert-icon"
import AlertLink from "@/components/examples/alert-link"
import AlertList from "@/components/examples/alert-list"
import AlertNarrow from "@/components/examples/alert-narrow"
import AlertRtl from "@/components/examples/alert-rtl"
import AlertSubtle from "@/components/examples/alert-subtle"
import AlertSubtleAction from "@/components/examples/alert-subtle-action"
import AlertTones from "@/components/examples/alert-tones"
import { Alert, AlertClose, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

/** Every variant on one page: the docs examples and the props they leave out. */
export function AlertKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <AlertDemo key="demo" />],
    ["tones", <AlertTones key="tones" />],
    ["subtle", <AlertSubtle key="subtle" />],
    ["action", <AlertActionExample key="action" />],
    ["subtle action", <AlertSubtleAction key="subtle-action" />],
    ["close", <AlertCloseExample key="close" />],
    ["list", <AlertList key="list" />],
    ["link", <AlertLink key="link" />],
    ["icon", <AlertIcon key="icon" />],
    ["narrow", <AlertNarrow key="narrow" />],
    ["rtl", <AlertRtl key="rtl" />],
    [
      "one line with a close",
      <div key="one-line" className="flex max-w-xl flex-col gap-3">
        <Alert tone="success">
          <AlertTitle>Saved</AlertTitle>
          <AlertClose />
        </Alert>
        <Button variant="outline" size="sm">
          After the alert
        </Button>
      </div>,
    ],
    [
      "uncontrolled",
      <Alert key="uncontrolled" tone="info" className="max-w-xl">
        <AlertTitle>Tip</AlertTitle>
        <AlertDescription>Press ? to see every shortcut.</AlertDescription>
        <AlertClose />
      </Alert>,
    ],
  ]
  // The docs' width (576), wider than the fixtures' column, shrinking on a narrow screen.
  return (
    <div className="flex w-xl max-w-[calc(100vw-4rem)] flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
