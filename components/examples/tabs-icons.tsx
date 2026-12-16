import { LayoutGrid, LayoutList, Monitor, Moon, Sun } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/** Icons follow Button's spacing; an icon-only tab is square and needs aria-label. */
export default function TabsIcons() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Tabs defaultValue="light">
        <TabsList aria-label="Theme">
          <TabsTrigger value="light">
            <Sun />
            Light
          </TabsTrigger>
          <TabsTrigger value="dark">
            <Moon />
            Dark
          </TabsTrigger>
          <TabsTrigger value="system">
            <Monitor />
            System
          </TabsTrigger>
        </TabsList>
        <TabsContent value="light" className="text-body-sm text-muted-foreground">
          Light colors all day.
        </TabsContent>
        <TabsContent value="dark" className="text-body-sm text-muted-foreground">
          Dark colors all day.
        </TabsContent>
        <TabsContent value="system" className="text-body-sm text-muted-foreground">
          Follows your device.
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="list">
        <TabsList aria-label="View">
          <TabsTrigger value="list" aria-label="List">
            <LayoutList />
          </TabsTrigger>
          <TabsTrigger value="grid" aria-label="Grid">
            <LayoutGrid />
          </TabsTrigger>
        </TabsList>
        <TabsContent value="list" className="text-body-sm text-muted-foreground">
          Projects in rows.
        </TabsContent>
        <TabsContent value="grid" className="text-body-sm text-muted-foreground">
          Projects as cards.
        </TabsContent>
      </Tabs>
    </div>
  )
}
