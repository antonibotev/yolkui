import { BookOpen, ChevronDown, ChevronRight, LifeBuoy, Settings } from "lucide-react"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

/**
 * A second level, and groups that close. A row becomes a Collapsible's trigger and
 * its SidebarMenuSub the content: the chevron turns and the links run along a
 * line under the row's icon. The second group's label is a trigger too, so the
 * whole group folds away.
 *
 * The classes on SidebarProvider frame it for this preview, and SidebarInset is a
 * div because this page already has a main; an app needs neither.
 */
export default function SidebarSubmenu() {
  return (
    <SidebarProvider keyboardShortcut={false} className="h-96 min-h-0 w-full contain-layout overflow-hidden rounded-lg border">
      <Sidebar>
        <SidebarContent role="navigation" aria-label="Documentation">
          <SidebarGroup>
            <SidebarGroupLabel>Guides</SidebarGroupLabel>
            <SidebarMenu>
              <Collapsible defaultOpen className="group/collapsible" render={<SidebarMenuItem />}>
                <CollapsibleTrigger render={<SidebarMenuButton />}>
                  <BookOpen />
                  <span>Getting started</span>
                  <ChevronRight className="ms-auto group-data-open/collapsible:rotate-90" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#installation" isActive>
                        <span>Installation</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#project-structure">
                        <span>Project structure</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </CollapsibleContent>
              </Collapsible>
              <Collapsible className="group/collapsible" render={<SidebarMenuItem />}>
                <CollapsibleTrigger render={<SidebarMenuButton />}>
                  <Settings />
                  <span>Configuration</span>
                  <ChevronRight className="ms-auto group-data-open/collapsible:rotate-90" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#environment" size="sm">
                        <span>Environment</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#deployment" size="sm">
                        <span>Deployment</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </CollapsibleContent>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroup>
          <Collapsible defaultOpen className="group/help">
            <SidebarGroup>
              <SidebarGroupLabel render={<CollapsibleTrigger />}>
                Help
                <ChevronDown className="ms-auto group-data-open/help:rotate-180" />
              </SidebarGroupLabel>
              <CollapsibleContent>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton render={<a href="#support" />}>
                        <LifeBuoy />
                        <span>Support</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </CollapsibleContent>
            </SidebarGroup>
          </Collapsible>
        </SidebarContent>
      </Sidebar>
      <SidebarInset render={<div />}>
        <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger />
          <h3 className="text-label text-foreground">Installation</h3>
        </div>
        <div className="m-3 flex-1 rounded-lg bg-muted" />
      </SidebarInset>
    </SidebarProvider>
  )
}
