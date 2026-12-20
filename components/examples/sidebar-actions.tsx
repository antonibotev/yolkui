import { Ellipsis, Folder, Plus } from "lucide-react"

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

const projects = [
  { name: "Website", open: 8 },
  { name: "Mobile app", open: 24 },
  { name: "Brand guide", open: 3 },
]

/**
 * What sits beside a row and a label. SidebarGroupAction is the + at the end of
 * the label. In the first group each row has a SidebarMenuAction that opens a
 * menu; showOnHover hides it until the pointer or focus is on the row (a touch
 * screen always shows it). In the second each row ends in a SidebarMenuBadge.
 * Both actions are icon buttons, so each has an aria-label.
 *
 * The classes on SidebarProvider frame it for this preview, and SidebarInset is a
 * div because this page already has a main; an app needs neither.
 */
export default function SidebarActions() {
  return (
    <SidebarProvider keyboardShortcut={false} className="h-96 min-h-0 w-full contain-layout overflow-hidden rounded-lg border">
      <Sidebar>
        <SidebarContent role="navigation" aria-label="Projects and issues">
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add project">
              <Plus />
            </SidebarGroupAction>
            <SidebarMenu>
              {projects.map((project) => (
                <SidebarMenuItem key={project.name}>
                  <SidebarMenuButton render={<a href={`#${project.name}`} />}>
                    <Folder />
                    <span>{project.name}</span>
                  </SidebarMenuButton>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<SidebarMenuAction showOnHover aria-label={`More for ${project.name}`} />}>
                      <Ellipsis />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="right" align="start">
                      <DropdownMenuItem>Rename</DropdownMenuItem>
                      <DropdownMenuItem>Share</DropdownMenuItem>
                      <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Open issues</SidebarGroupLabel>
            <SidebarMenu>
              {projects.map((project) => (
                <SidebarMenuItem key={project.name}>
                  <SidebarMenuButton render={<a href={`#issues-${project.name}`} />}>
                    <span>{project.name}</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>{project.open}</SidebarMenuBadge>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset render={<div />}>
        <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger />
          <h3 className="text-label text-foreground">Projects</h3>
        </div>
        <div className="m-3 flex-1 rounded-lg bg-muted" />
      </SidebarInset>
    </SidebarProvider>
  )
}
