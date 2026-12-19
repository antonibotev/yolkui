import { Separator } from "@/components/ui/separator"

/** A separator has no side of its own, so right to left needs nothing from it. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function SeparatorRtl() {
  return (
    <div dir="rtl" lang="ar" className="flex max-w-sm flex-col gap-4 font-sans text-label text-foreground">
      {/* "Your account" */}
      <div className="font-medium">حسابك</div>
      <Separator />
      <div className="flex h-5 items-center gap-4">
        {/* "Settings" · "Billing" · "Help" */}
        <div>الإعدادات</div>
        <Separator orientation="vertical" />
        <div>الفواتير</div>
        <Separator orientation="vertical" />
        <div>المساعدة</div>
      </div>
    </div>
  )
}
