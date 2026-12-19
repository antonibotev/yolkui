import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

/**
 * In a right-to-left app the sheet that sits on the right in English moves to the
 * left: side names a side of the screen, so pass the other one. Inside, the ×
 * follows the text and sits on the left. The text is Arabic (lang="ar"), as in a
 * real RTL app.
 */
export default function SheetRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        <Sheet>
          {/* "Edit profile" */}
          <SheetTrigger render={<Button variant="outline" />}>تعديل الملف الشخصي</SheetTrigger>
          {/* closeLabel: "Close" */}
          <SheetContent side="left" dir="rtl" lang="ar" closeLabel="إغلاق">
            <SheetHeader>
              {/* "Edit profile" · "Change the name people see." */}
              <SheetTitle>تعديل الملف الشخصي</SheetTitle>
              <SheetDescription>غيّر الاسم الذي يراه الآخرون.</SheetDescription>
            </SheetHeader>
            <SheetFooter>
              {/* "Save" · "Cancel" */}
              <SheetClose render={<Button />}>حفظ</SheetClose>
              <SheetClose render={<Button variant="outline" />}>إلغاء</SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </DirectionProvider>
  )
}
