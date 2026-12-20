"use client"

import * as React from "react"
import { Calendar, House, Inbox, Settings } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar"

// Any component inside the provider reads and changes the sidebar with useSidebar.
function ToggleButton() {
  const { toggleSidebar, state } = useSidebar()
  return (
    <Button variant="outline" size="sm" onClick={toggleSidebar}>
      {state === "expanded" ? "Hide navigation" : "Show navigation"}
    </Button>
  )
}

/**
 * Your code holds the state: open and onOpenChange on SidebarProvider, here to
 * show it beside the button. useSidebar gives any component inside the provider
 * the state and toggleSidebar, so a button of your own can stand in for
 * SidebarTrigger. On a phone the same call opens the sheet.
 *
 * The classes on SidebarProvider frame it for this preview, and SidebarInset is a
 * div because this page already has a main; an app needs neither.
 */
export default function SidebarControlled() {
  const [open, setOpen] = React.useState(true)
  return (
    <SidebarProvider open={open} onOpenChange={setOpen} keyboardShortcut={false} className="h-96 min-h-0 w-full contain-layout overflow-hidden rounded-lg border">
      <Sidebar>
        <SidebarContent role="navigation" aria-label="Team">
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive render={<a href="#home" />}>
                  <House />
                  <span>Home</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<a href="#inbox" />}>
                  <Inbox />
                  <span>Inbox</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<a href="#calendar" />}>
                  <Calendar />
                  <span>Calendar</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<a href="#settings" />}>
                  <Settings />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset render={<div />}>
        <div className="flex h-12 shrink-0 items-center gap-3 border-b px-3">
          <ToggleButton />
          <p className="text-body-sm text-muted-foreground">The sidebar is {open ? "open" : "closed"}.</p>
        </div>
        <div className="m-3 flex-1 rounded-lg bg-muted" />
      </SidebarInset>
    </SidebarProvider>
  )
}
