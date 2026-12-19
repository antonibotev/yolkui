import { Badge } from "@/components/ui/badge"
import { AspectRatio } from "@/components/ui/aspect-ratio"

/** The ratio has no direction; what sits on top follows it: `end-2` puts the badge on the left here. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function AspectRatioRtl() {
  return (
    <div dir="rtl" lang="ar" className="w-full max-w-sm">
      <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg bg-muted">
        {/* "People at a design systems meetup" */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cards/meetup.svg" alt="أشخاص في لقاء عن أنظمة التصميم" className="size-full object-cover" />
        {/* "Featured" */}
        <Badge emphasis="solid" className="absolute end-2 top-2">
          مميز
        </Badge>
      </AspectRatio>
    </div>
  )
}
