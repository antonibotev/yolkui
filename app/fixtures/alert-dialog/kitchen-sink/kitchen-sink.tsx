"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import AlertDialogAsync from "@/components/examples/alert-dialog-async"
import AlertDialogDemo from "@/components/examples/alert-dialog-demo"
import AlertDialogFromMenu from "@/components/examples/alert-dialog-from-menu"
import AlertDialogMedia from "@/components/examples/alert-dialog-media"
import AlertDialogSmall from "@/components/examples/alert-dialog-small"

/** A small alert named after its variant, so no two on the page share a name. */
function Named({
  name,
  contentProps,
  ...props
}: { name: string; contentProps?: Partial<React.ComponentProps<typeof AlertDialogContent>> } & Omit<
  React.ComponentProps<typeof AlertDialog>,
  "children"
>) {
  return (
    <AlertDialog {...props}>
      <AlertDialogTrigger render={<Button variant="outline" />}>Open {name}</AlertDialogTrigger>
      <AlertDialogContent {...contentProps}>
        <AlertDialogHeader>
          <AlertDialogTitle>{name}</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function Labelled() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Sign out</AlertDialogTrigger>
      <AlertDialogContent aria-label="Sign out">
        <AlertDialogDescription>Sign out of every device?</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Stay signed in</AlertDialogCancel>
          <AlertDialogAction>Sign out everywhere</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** Work that runs 5s, so a check can read the alert while it loads. */
function Loading() {
  const [open, setOpen] = React.useState(false)
  const [isPending, setPending] = React.useState(false)
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="outline" />}>Archive project</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Archive “Yolk website”?</AlertDialogTitle>
          <AlertDialogDescription>You can restore it from the archive.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            loading={isPending}
            onClick={() => {
              setPending(true)
              setTimeout(() => {
                setPending(false)
                setOpen(false)
              }, 5000)
            }}
          >
            Archive
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function AlertDialogKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <AlertDialogDemo key="demo" />],
    ["media", <AlertDialogMedia key="media" />],
    ["small", <AlertDialogSmall key="small" />],
    ["from a menu", <AlertDialogFromMenu key="from-menu" />],
    ["async", <AlertDialogAsync key="async" />],
    ["loading", <Loading key="loading" />],
    ["start, small", <Named key="start-small" name="Start, small" contentProps={{ size: "sm", layout: "start" }} />],
    ["center", <Named key="center" name="Center" contentProps={{ layout: "center" }} />],
    ["aria-label", <Labelled key="aria-label" />],
    ["rtl", <Named key="rtl" name="مغادرة؟" contentProps={{ dir: "rtl", lang: "ar" }} />],
  ]
  return (
    <div className="flex flex-col gap-6">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name} className="flex flex-col items-start gap-2">
          {node}
        </section>
      ))}
    </div>
  )
}
