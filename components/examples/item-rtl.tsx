import { ChevronLeft, ShieldAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"

/**
 * Under dir="rtl" the media sits on the right and the actions on the left. A
 * chevron that points onward is the left one here. The text is Arabic
 * (lang="ar"), as in a real RTL app.
 */
export default function ItemRtl() {
  return (
    <div dir="rtl" lang="ar" className="flex w-full max-w-md flex-col gap-4">
      <Item variant="outline">
        <ItemMedia variant="icon">
          <ShieldAlert />
        </ItemMedia>
        <ItemContent>
          {/* "Security alert" · "Someone signed in from a new device." */}
          <ItemTitle>تنبيه أمني</ItemTitle>
          <ItemDescription>تم تسجيل الدخول من جهاز جديد.</ItemDescription>
        </ItemContent>
        <ItemActions>
          {/* "Review" */}
          <Button variant="outline" size="sm">
            مراجعة
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm" render={<a href="#" />}>
        <ItemContent>
          {/* "Visit the documentation" */}
          <ItemTitle>زيارة التوثيق</ItemTitle>
        </ItemContent>
        <ItemActions>
          <ChevronLeft aria-hidden="true" className="size-4 text-muted-foreground [stroke-width:2.25]" />
        </ItemActions>
      </Item>
    </div>
  )
}
