"use client"

import * as React from "react"

import ItemAvatar from "@/components/examples/item-avatar"
import ItemDemo from "@/components/examples/item-demo"
import ItemDropdown from "@/components/examples/item-dropdown"
import ItemGroup from "@/components/examples/item-group"
import ItemHeader from "@/components/examples/item-header"
import ItemIcon from "@/components/examples/item-icon"
import ItemImage from "@/components/examples/item-image"
import ItemLink from "@/components/examples/item-link"
import ItemRtl from "@/components/examples/item-rtl"
import ItemSize from "@/components/examples/item-size"
import ItemVariant from "@/components/examples/item-variant"

/** Every variant on one page: the docs examples and the props they leave out. */
export function ItemKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["avatar", <ItemAvatar key="item-avatar" />],
    ["demo", <ItemDemo key="item-demo" />],
    ["dropdown", <ItemDropdown key="item-dropdown" />],
    ["group", <ItemGroup key="item-group" />],
    ["header", <ItemHeader key="item-header" />],
    ["icon", <ItemIcon key="item-icon" />],
    ["image", <ItemImage key="item-image" />],
    ["link", <ItemLink key="item-link" />],
    ["rtl", <ItemRtl key="item-rtl" />],
    ["size", <ItemSize key="item-size" />],
    ["variant", <ItemVariant key="item-variant" />],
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
