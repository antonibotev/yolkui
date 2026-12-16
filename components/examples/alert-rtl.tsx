"use client"

import { Alert, AlertAction, AlertClose, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

/**
 * In a right-to-left page the icon moves to the right and the button and the ×
 * to the left on their own. The text is Arabic (lang="ar"), as in a real RTL app.
 */
export default function AlertRtl() {
  return (
    // "Information" / "A new version is ready" / "Restart to update." / "Restart" / "Close"
    <Alert tone="info" dir="rtl" lang="ar" toneLabel="معلومة" className="max-w-xl">
      <AlertTitle>إصدار جديد جاهز</AlertTitle>
      <AlertDescription>أعد التشغيل للتحديث.</AlertDescription>
      <AlertAction>
        <Button size="sm" variant="outline">إعادة التشغيل</Button>
      </AlertAction>
      <AlertClose aria-label="إغلاق" />
    </Alert>
  )
}
