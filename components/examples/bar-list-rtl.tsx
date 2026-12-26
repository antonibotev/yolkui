"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { BarList } from "@/components/ui/bar-list"

// "Mobile" · "Desktop" · "Tablet"
const data = [
  { device: "الجوال", users: 4200 },
  { device: "سطح المكتب", users: 2900 },
  { device: "الجهاز اللوحي", users: 800 },
]

/** The bars start on the right, and the numbers stand on the left. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function BarListRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar" className="w-full max-w-xl">
        {/* "Users by device" */}
        <BarList data={data} index="device" category="users" title="المستخدمون حسب الجهاز" />
      </div>
    </DirectionProvider>
  )
}
