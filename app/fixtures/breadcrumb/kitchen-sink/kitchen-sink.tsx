"use client"

import * as React from "react"

import BreadcrumbDemo from "@/components/examples/breadcrumb-demo"
import BreadcrumbEllipsisExample from "@/components/examples/breadcrumb-ellipsis"
import BreadcrumbIcons from "@/components/examples/breadcrumb-icons"
import BreadcrumbRouterLink from "@/components/examples/breadcrumb-link"
import BreadcrumbLong from "@/components/examples/breadcrumb-long"
import BreadcrumbRtl from "@/components/examples/breadcrumb-rtl"
import BreadcrumbSeparatorExample from "@/components/examples/breadcrumb-separator"
import BreadcrumbTruncate from "@/components/examples/breadcrumb-truncate"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

/** Every variant on one page: the docs examples and the parts they leave out. */
export function BreadcrumbKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <BreadcrumbDemo key="demo" />],
    ["icons", <BreadcrumbIcons key="icons" />],
    ["separator", <BreadcrumbSeparatorExample key="separator" />],
    ["ellipsis", <BreadcrumbEllipsisExample key="ellipsis" />],
    ["router link", <BreadcrumbRouterLink key="router-link" />],
    ["long", <BreadcrumbLong key="long" />],
    ["truncate", <BreadcrumbTruncate key="truncate" />],
    ["rtl", <BreadcrumbRtl key="rtl" />],
    [
      "decorative ellipsis",
      <Breadcrumb key="decorative" aria-label="Breadcrumb, shortened">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#top">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Invoices</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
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
