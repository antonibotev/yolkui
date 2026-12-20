import { Bell, ChartLine, CreditCard, Users } from "lucide-react"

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

/**
 * variant="inset": the sidebar's fill runs behind the whole frame and the page is
 * a rounded surface 8 from the edges. The page must be a SidebarInset.
 *
 * The classes on SidebarProvider frame it for this preview, and SidebarInset is a
 * div because this page already has a main; an app needs neither.
 */
export default function SidebarInsetExample() {
  return (
    <SidebarProvider keyboardShortcut={false} className="h-96 min-h-0 w-full contain-layout overflow-hidden rounded-lg border">
      <Sidebar variant="inset">
        <SidebarContent role="navigation" aria-label="Analytics">
          <SidebarGroup>
            <SidebarGroupLabel>Analytics</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive render={<a href="#overview" />}>
                  <ChartLine />
                  <span>Overview</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<a href="#audience" />}>
                  <Users />
                  <span>Audience</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<a href="#revenue" />}>
                  <CreditCard />
                  <span>Revenue</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<a href="#alerts" />}>
                  <Bell />
                  <span>Alerts</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset render={<div />}>
        <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger />
          <h3 className="text-label text-foreground">Overview</h3>
        </div>
        <div className="m-3 flex-1 rounded-lg bg-muted" />
      </SidebarInset>
    </SidebarProvider>
  )
}
