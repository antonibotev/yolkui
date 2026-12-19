import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarTrigger } from "@/components/ui/menubar"

/**
 * Inside a DirectionProvider the first menu sits on the right, Arrow Left moves
 * to the next one, and each menu lines up with its trigger's right edge. The text
 * is Arabic (lang="ar"), as in a real RTL app.
 */
export default function MenubarRtl() {
  return (
    <DirectionProvider direction="rtl">
      {/* aria-label: "Document" */}
      <Menubar dir="rtl" lang="ar" aria-label="المستند">
        <MenubarMenu>
          {/* "File" */}
          <MenubarTrigger>ملف</MenubarTrigger>
          <MenubarContent dir="rtl" lang="ar">
            {/* "New tab" · "New window" · "Print" */}
            <MenubarItem>علامة تبويب جديدة</MenubarItem>
            <MenubarItem>نافذة جديدة</MenubarItem>
            <MenubarSeparator />
            <MenubarItem>طباعة</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          {/* "Edit" */}
          <MenubarTrigger>تحرير</MenubarTrigger>
          <MenubarContent dir="rtl" lang="ar">
            {/* "Undo" · "Redo" */}
            <MenubarItem>تراجع</MenubarItem>
            <MenubarItem>إعادة</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </DirectionProvider>
  )
}
