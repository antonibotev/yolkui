import { DirectionProvider } from "@base-ui/react/direction-provider"

import { ButtonLink } from "@/components/ui/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

/**
 * In a right-to-left page align="start" lines the card up with the link's right
 * edge. The text is Arabic (lang="ar"), as in a real RTL app.
 */
export default function HoverCardRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        <HoverCard>
          {/* "Release notes" */}
          <HoverCardTrigger render={<ButtonLink variant="link" href="#" />}>ملاحظات الإصدار</HoverCardTrigger>
          <HoverCardContent align="start" dir="rtl" lang="ar">
            <div className="flex flex-col gap-1">
              {/* "Version 0.3" · "The date picker takes a range." */}
              <div className="text-label text-popover-foreground">الإصدار 0.3</div>
              <p className="text-body-sm text-muted-foreground">منتقي التاريخ يقبل نطاقًا من التواريخ.</p>
            </div>
          </HoverCardContent>
        </HoverCard>
      </div>
    </DirectionProvider>
  )
}
