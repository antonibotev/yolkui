"use client"

import * as React from "react"

import EmptyAvatar from "@/components/examples/empty-avatar"
import EmptyAvatarGroup from "@/components/examples/empty-avatar-group"
import EmptyBackground from "@/components/examples/empty-background"
import EmptyDemo from "@/components/examples/empty-demo"
import EmptyInputGroup from "@/components/examples/empty-input-group"
import EmptyLoading from "@/components/examples/empty-loading"
import EmptyOutline from "@/components/examples/empty-outline"
import EmptyRtl from "@/components/examples/empty-rtl"

/** Every variant on one page: the docs examples and the props they leave out. */
export function EmptyKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["avatar", <EmptyAvatar key="empty-avatar" />],
    ["avatar group", <EmptyAvatarGroup key="empty-avatar-group" />],
    ["background", <EmptyBackground key="empty-background" />],
    ["demo", <EmptyDemo key="empty-demo" />],
    ["input group", <EmptyInputGroup key="empty-input-group" />],
    ["loading", <EmptyLoading key="empty-loading" />],
    ["outline", <EmptyOutline key="empty-outline" />],
    ["rtl", <EmptyRtl key="empty-rtl" />],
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
