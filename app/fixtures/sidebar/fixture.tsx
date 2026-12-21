"use client"

import * as React from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

const rows = ["Home", "Inbox", "Calendar", "Settings"]

/**
 * A sidebar as an app has it: the provider around the page, no frame, the default
 * shortcut on, and a page long enough to scroll. The docs examples all sit in a box.
 */
export function SidebarFixture() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent role="navigation" aria-label="App">
          <SidebarGroup>
            <SidebarGroupLabel>App</SidebarGroupLabel>
            <SidebarMenu>
              {rows.map((row, index) => (
                <SidebarMenuItem key={row}>
                  <SidebarMenuButton isActive={index === 0} render={<a href={`#${row.toLowerCase()}`} />}>
                    <span>{row}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset render={<div />}>
        <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger />
          <span className="text-label text-foreground">Page</span>
        </div>
        <textarea aria-label="Notes" className="m-3 rounded-lg border p-2 text-body" />
        {/* Tall enough that the page scrolls under the fixed sidebar. */}
        <div className="h-[200vh]" aria-hidden="true" />
      </SidebarInset>
    </SidebarProvider>
  )
}
