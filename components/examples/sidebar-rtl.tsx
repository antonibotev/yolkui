import { DirectionProvider } from "@base-ui/react/direction-provider"
import { Calendar, House, Inbox, Settings } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"

/**
 * In a right-to-left app the sidebar sits on the right: side names a side of the
 * screen, so pass "right". Inside, everything follows the text: icons on the
 * right, badges on the left, and the trigger shows its glyph mirrored. The text is
 * Arabic (lang="ar"), as in a real RTL app.
 *
 * The classes on SidebarProvider frame it for this preview, and SidebarInset is a
 * div because this page already has a main; an app needs neither.
 */
export default function SidebarRtl() {
  return (
    <DirectionProvider direction="rtl">
      {/* mobileTitle: "Sidebar" */}
      <SidebarProvider dir="rtl" lang="ar" keyboardShortcut={false} className="h-96 min-h-0 w-full contain-layout overflow-hidden rounded-lg border">
        <Sidebar side="right" collapsible="icon" mobileTitle="الشريط الجانبي">
          {/* "Workspace" */}
          <SidebarContent role="navigation" aria-label="مساحة العمل">
            <SidebarGroup>
              <SidebarGroupLabel>مساحة العمل</SidebarGroupLabel>
              <SidebarMenu>
                {/* "Home" · "Inbox" · "Calendar" · "Settings" */}
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="الرئيسية" render={<a href="#rtl-home" />}>
                    <House />
                    <span>الرئيسية</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="البريد الوارد" render={<a href="#rtl-inbox" />}>
                    <Inbox />
                    <span>البريد الوارد</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>12</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="التقويم" render={<a href="#rtl-calendar" />}>
                    <Calendar />
                    <span>التقويم</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="الإعدادات" render={<a href="#rtl-settings" />}>
                    <Settings />
                    <span>الإعدادات</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          {/* "Toggle sidebar" */}
          <SidebarRail title="إظهار أو إخفاء الشريط الجانبي" />
        </Sidebar>
        <SidebarInset render={<div />}>
          <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
            <SidebarTrigger aria-label="إظهار أو إخفاء الشريط الجانبي" />
            {/* "Home" */}
            <h3 className="text-label text-foreground">الرئيسية</h3>
          </div>
          <div className="m-3 flex-1 rounded-lg bg-muted" />
        </SidebarInset>
      </SidebarProvider>
    </DirectionProvider>
  )
}
