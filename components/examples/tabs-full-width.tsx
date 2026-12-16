import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/** Give the list a width and the tabs share it equally. */
export default function TabsFullWidth() {
  return (
    <Tabs defaultValue="monthly" className="w-full">
      <TabsList className="w-full" aria-label="Billing period">
        <TabsTrigger value="monthly">Monthly</TabsTrigger>
        <TabsTrigger value="yearly">Yearly</TabsTrigger>
        <TabsTrigger value="lifetime">Lifetime</TabsTrigger>
      </TabsList>
      <TabsContent value="monthly" className="text-body-sm text-muted-foreground">
        Billed every month. Cancel any time.
      </TabsContent>
      <TabsContent value="yearly" className="text-body-sm text-muted-foreground">
        Billed once a year, two months free.
      </TabsContent>
      <TabsContent value="lifetime" className="text-body-sm text-muted-foreground">
        One payment, every update included.
      </TabsContent>
    </Tabs>
  )
}
