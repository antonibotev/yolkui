"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"
import { Calendar, Settings, User } from "lucide-react"

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/ui/command"

/** Under dir="rtl" the icons sit on the right and the shortcuts on the left. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function CommandRtl() {
  return (
    <DirectionProvider direction="rtl">
      {/* label: "Commands" */}
      <Command dir="rtl" lang="ar" label="الأوامر" className="w-full max-w-sm shadow-(--popover-shadow) ring-1 ring-hairline">
        {/* "Type a command…" */}
        <CommandInput placeholder="اكتب أمرًا…" />
        <CommandList>
          {/* "No command found." */}
          <CommandEmpty>لا يوجد أمر مطابق.</CommandEmpty>
          {/* "Suggestions" */}
          <CommandGroup heading="اقتراحات">
            {/* "Calendar" · "Profile" · "Settings" */}
            <CommandItem>
              <Calendar />
              التقويم
            </CommandItem>
            <CommandItem>
              <User />
              الملف الشخصي
              <CommandShortcut dir="ltr">⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem>
              <Settings />
              الإعدادات
              <CommandShortcut dir="ltr">⌘,</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </DirectionProvider>
  )
}
