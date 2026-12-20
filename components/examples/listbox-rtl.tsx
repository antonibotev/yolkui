import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox"

/** Right to left: the text starts on the right and the check sits on the left. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function ListboxRtl() {
  return (
    // "Language"
    <Listbox dir="rtl" lang="ar" aria-label="اللغة" defaultValue="ar" className="max-w-xs">
      <ListboxItem value="ar">
        {/* "Arabic" */}
        العربية
        <ListboxItemIndicator />
      </ListboxItem>
      <ListboxItem value="en">
        {/* "English" */}
        الإنجليزية
        <ListboxItemIndicator />
      </ListboxItem>
      <ListboxItem value="fr">
        {/* "French" */}
        الفرنسية
        <ListboxItemIndicator />
      </ListboxItem>
    </Listbox>
  )
}
