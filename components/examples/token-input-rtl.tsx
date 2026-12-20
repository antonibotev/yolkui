"use client"

import { TokenInput } from "@/components/ui/token-input"

/** Right to left: the tokens start on the right and the text follows them to the left. ArrowRight steps back onto the last token. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function TokenInputRtl() {
  return (
    <div dir="rtl" lang="ar" className="w-full max-w-sm">
      {/* "Tags" · "design", "programming" · "Add a tag" · "Remove …" · "… added / removed" */}
      <TokenInput
        aria-label="الوسوم"
        defaultValue={["تصميم", "برمجة"]}
        placeholder="أضف وسمًا"
        getRemoveLabel={(token) => `إزالة ${token}`}
        getAnnouncement={(token, change) => (change === "added" ? `تمت إضافة ${token}` : `تمت إزالة ${token}`)}
      />
    </div>
  )
}
