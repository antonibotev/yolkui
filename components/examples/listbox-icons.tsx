import { Bell, Mail, MessageSquare } from "lucide-react"

import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox"

/** An icon before each option's text, 14px beside the 14px text, and the check at the end. */
export default function ListboxIcons() {
  return (
    <Listbox aria-label="Notify me by" defaultValue="email" className="max-w-xs">
      <ListboxItem value="email">
        <Mail />
        Email
        <ListboxItemIndicator />
      </ListboxItem>
      <ListboxItem value="push">
        <Bell />
        Push notification
        <ListboxItemIndicator />
      </ListboxItem>
      <ListboxItem value="sms">
        <MessageSquare />
        Text message
        <ListboxItemIndicator />
      </ListboxItem>
    </Listbox>
  )
}
