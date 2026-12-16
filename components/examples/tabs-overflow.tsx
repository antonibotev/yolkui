import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const tabs = ["Overview", "Activity", "Members", "Integrations", "Billing", "Security", "Audit log"]

/**
 * More tabs than fit: the list scrolls sideways (touch, wheel, arrow keys) with no
 * scrollbar, and a fade marks the edge that hides more. Both variants.
 */
export default function TabsOverflow() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-6">
      {(["default", "line"] as const).map((variant) => (
        <Tabs key={variant} defaultValue="overview">
          <TabsList variant={variant} aria-label={variant === "line" ? "Workspace sections, line" : "Workspace sections"}>
            {tabs.map((tab) => (
              <TabsTrigger key={tab} value={tab.toLowerCase().replace(/ /g, "-")}>
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent
              key={tab}
              value={tab.toLowerCase().replace(/ /g, "-")}
              className="text-body-sm text-muted-foreground"
            >
              {tab} for this workspace.
            </TabsContent>
          ))}
        </Tabs>
      ))}
    </div>
  )
}
