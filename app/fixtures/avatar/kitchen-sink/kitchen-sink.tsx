"use client"

import * as React from "react"

import AvatarFallbackExample from "@/components/examples/avatar-fallback"
import AvatarGroupExample from "@/components/examples/avatar-group"
import AvatarListExample from "@/components/examples/avatar-list"
import AvatarNotificationExample from "@/components/examples/avatar-notification"
import AvatarPhotoExample from "@/components/examples/avatar-photo"
import AvatarSizesExample from "@/components/examples/avatar-sizes"
import AvatarStatusExample from "@/components/examples/avatar-status"
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

/** Every variant on one page: the docs examples and the props they leave out. */
export function AvatarKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["sizes", <AvatarSizesExample key="sizes" />],
    ["photo", <AvatarPhotoExample key="photo" />],
    ["fallback", <AvatarFallbackExample key="fallback" />],
    ["status", <AvatarStatusExample key="status" />],
    ["notification", <AvatarNotificationExample key="notification" />],
    ["group", <AvatarGroupExample key="group" />],
    ["list", <AvatarListExample key="list" />],
    [
      "loading",
      <div key="loading" className="flex gap-4">
        <Avatar size="lg" name="Slow Photo">
          <AvatarImage src="/avatars/slow.svg" />
          <AvatarFallback />
        </Avatar>
        <Avatar size="lg" name="Broken Photo">
          <AvatarImage src="/avatars/missing.svg" />
          <AvatarFallback />
        </Avatar>
        <Avatar size="lg" name="Initials Only">
          <AvatarFallback />
        </Avatar>
      </div>,
    ],
    [
      "rtl",
      <div key="rtl" dir="rtl" lang="ar">
        <Avatar size="lg" name="أدا لوفليس">
          <AvatarFallback />
          <AvatarBadge tone="success" label="متصلة" />
        </Avatar>
      </div>,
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
