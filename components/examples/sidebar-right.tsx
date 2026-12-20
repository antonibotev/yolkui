import { FileText, Lock, Share, Users } from "lucide-react"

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
 * side="right" puts the sidebar on the right edge of the screen: details beside
 * the page, or a second sidebar. Put it after the page in the code, so the reading
 * order matches what shows.
 *
 * The classes on SidebarProvider frame it for this preview, and SidebarInset is a
 * div because this page already has a main; an app needs neither.
 */
export default function SidebarRight() {
  return (
    <SidebarProvider keyboardShortcut={false} className="h-96 min-h-0 w-full contain-layout overflow-hidden rounded-lg border">
      <SidebarInset render={<div />}>
        <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger />
          <h3 className="text-label text-foreground">Document</h3>
        </div>
        <div className="m-3 flex-1 rounded-lg bg-muted" />
      </SidebarInset>
      <Sidebar side="right">
        <SidebarContent role="navigation" aria-label="Details">
          <SidebarGroup>
            <SidebarGroupLabel>Details</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive render={<a href="#summary" />}>
                  <FileText />
                  <span>Summary</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<a href="#people" />}>
                  <Users />
                  <span>People</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<a href="#sharing" />}>
                  <Share />
                  <span>Sharing</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<a href="#permissions" />}>
                  <Lock />
                  <span>Permissions</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}
