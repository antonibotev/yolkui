import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"

/**
 * In a right-to-left app a side panel that would sit on the right moves to the
 * left: swipeDirection names a side of the screen, so pass the other one. The
 * text is Arabic (lang="ar"), as in a real RTL app.
 */
export default function DrawerRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        <Drawer swipeDirection="left">
          {/* "Open the menu" */}
          <DrawerTrigger render={<Button variant="outline" />}>فتح القائمة</DrawerTrigger>
          <DrawerContent dir="rtl" lang="ar">
            <DrawerHeader>
              {/* "Settings" · "Change how the app looks and works." */}
              <DrawerTitle>الإعدادات</DrawerTitle>
              <DrawerDescription>غيّر شكل التطبيق وطريقة عمله.</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              {/* "Close" */}
              <DrawerClose render={<Button variant="outline" />}>إغلاق</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    </DirectionProvider>
  )
}
