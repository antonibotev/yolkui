"use client"

import * as React from "react"

import SidebarActions from "@/components/examples/sidebar-actions"
import SidebarControlled from "@/components/examples/sidebar-controlled"
import SidebarDemo from "@/components/examples/sidebar-demo"
import SidebarDisabled from "@/components/examples/sidebar-disabled"
import SidebarFloating from "@/components/examples/sidebar-floating"
import SidebarHeaderFooter from "@/components/examples/sidebar-header-footer"
import SidebarIcon from "@/components/examples/sidebar-icon"
import SidebarInset from "@/components/examples/sidebar-inset"
import SidebarOffcanvas from "@/components/examples/sidebar-offcanvas"
import SidebarRight from "@/components/examples/sidebar-right"
import SidebarRtl from "@/components/examples/sidebar-rtl"
import SidebarSkeleton from "@/components/examples/sidebar-skeleton"
import SidebarStatic from "@/components/examples/sidebar-static"
import SidebarSubmenu from "@/components/examples/sidebar-submenu"

/** Every variant on one page: the docs examples and the props they leave out. */
export function SidebarKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["actions", <SidebarActions key="sidebar-actions" />],
    ["controlled", <SidebarControlled key="sidebar-controlled" />],
    ["demo", <SidebarDemo key="sidebar-demo" />],
    ["disabled", <SidebarDisabled key="sidebar-disabled" />],
    ["floating", <SidebarFloating key="sidebar-floating" />],
    ["header footer", <SidebarHeaderFooter key="sidebar-header-footer" />],
    ["icon", <SidebarIcon key="sidebar-icon" />],
    ["inset", <SidebarInset key="sidebar-inset" />],
    ["offcanvas", <SidebarOffcanvas key="sidebar-offcanvas" />],
    ["right", <SidebarRight key="sidebar-right" />],
    ["rtl", <SidebarRtl key="sidebar-rtl" />],
    ["skeleton", <SidebarSkeleton key="sidebar-skeleton" />],
    ["static", <SidebarStatic key="sidebar-static" />],
    ["submenu", <SidebarSubmenu key="sidebar-submenu" />],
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
