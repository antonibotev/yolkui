import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/** The selection slides; arrow keys switch the panel at once. */
export default function TabsDemo() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-md">
      <TabsList aria-label="Settings">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="text-body-sm text-muted-foreground">
        Your name and email, as your team sees them.
      </TabsContent>
      <TabsContent value="password" className="text-body-sm text-muted-foreground">
        Change your password. You stay signed in on this device.
      </TabsContent>
      <TabsContent value="billing" className="text-body-sm text-muted-foreground">
        Your plan, invoices and payment method.
      </TabsContent>
    </Tabs>
  )
}
