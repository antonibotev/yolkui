import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled tab fades to 60% and cannot be opened, but keeps focus (aria-disabled),
 * so arrow keys still reach it and a screen reader says it is dimmed. A Tooltip
 * around it says why, on hover and on focus (phones never see it).
 */
export default function TabsDisabled() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList aria-label="Workspace">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <Tooltip>
          <TooltipTrigger render={<TabsTrigger value="audit" disabled />}>Audit log</TooltipTrigger>
          <TooltipContent>Available on the Business plan</TooltipContent>
        </Tooltip>
        <TabsTrigger value="members">Members</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-body-sm text-muted-foreground">
        Projects, usage and recent activity.
      </TabsContent>
      <TabsContent value="audit" className="text-body-sm text-muted-foreground">
        Every change, who made it and when.
      </TabsContent>
      <TabsContent value="members" className="text-body-sm text-muted-foreground">
        People in this workspace and their roles.
      </TabsContent>
    </Tabs>
  )
}
