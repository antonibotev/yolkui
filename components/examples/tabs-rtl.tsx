import { DirectionProvider } from "@base-ui/react/direction-provider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/**
 * In a right-to-left page the tabs flow from the right on their own; the arrow keys
 * follow only with Base UI's DirectionProvider, set once at the app's root beside
 * dir="rtl". The text is Arabic (lang="ar"), as in a real RTL app.
 */
export default function TabsRtl() {
  return (
    <DirectionProvider direction="rtl">
      {/* Settings: account, password, billing */}
      <Tabs dir="rtl" lang="ar" defaultValue="account" className="w-full max-w-md">
        <TabsList aria-label="الإعدادات">
          <TabsTrigger value="account">الحساب</TabsTrigger>
          <TabsTrigger value="password">كلمة المرور</TabsTrigger>
          <TabsTrigger value="billing">الفوترة</TabsTrigger>
        </TabsList>
        <TabsContent value="account" className="text-body-sm text-muted-foreground">
          اسمك وبريدك الإلكتروني كما يراهما فريقك.
        </TabsContent>
        <TabsContent value="password" className="text-body-sm text-muted-foreground">
          غيّر كلمة المرور. تبقى مسجّلًا على هذا الجهاز.
        </TabsContent>
        <TabsContent value="billing" className="text-body-sm text-muted-foreground">
          خطتك وفواتيرك وطريقة الدفع.
        </TabsContent>
      </Tabs>
    </DirectionProvider>
  )
}
