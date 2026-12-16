import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/**
 * variant="line": no track, a hairline under the whole list, and a 1px line on the
 * selected tab that lies on the hairline and slides with the selection.
 */
export default function TabsLine() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList variant="line" aria-label="Project">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-body-sm text-muted-foreground">
        Status, owners and the latest release.
      </TabsContent>
      <TabsContent value="activity" className="text-body-sm text-muted-foreground">
        Commits, reviews and deployments, newest first.
      </TabsContent>
      <TabsContent value="settings" className="text-body-sm text-muted-foreground">
        Name, visibility and integrations.
      </TabsContent>
    </Tabs>
  )
}
