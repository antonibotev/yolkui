import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const sections = [
  { value: "general", label: "General", text: "Workspace name, language and time zone." },
  { value: "notifications", label: "Notifications", text: "What reaches your inbox, and when." },
  { value: "security", label: "Security", text: "Passwords, two-factor and active sessions." },
  { value: "billing", label: "Billing", text: "Your plan, invoices and payment method." },
]

/**
 * orientation="vertical": the list stands beside its panel, every tab as wide as the
 * widest, labels at the start; arrow keys go up and down. Both variants.
 */
export default function TabsVertical() {
  return (
    <div className="flex flex-col gap-10">
      {(["default", "line"] as const).map((variant) => (
        <Tabs key={variant} orientation="vertical" defaultValue="general" className="w-full max-w-lg">
          <TabsList variant={variant} aria-label={variant === "line" ? "Settings sections, line" : "Settings sections"}>
            {sections.map((section) => (
              <TabsTrigger key={section.value} value={section.value}>
                {section.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {sections.map((section) => (
            <TabsContent key={section.value} value={section.value} className="pt-2 text-body-sm text-muted-foreground">
              {section.text}
            </TabsContent>
          ))}
        </Tabs>
      ))}
    </div>
  )
}
