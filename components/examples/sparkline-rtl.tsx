"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Sparkline } from "@/components/ui/sparkline"

const data = [190, 250, 227, 238, 228, 158, 173, 215, 214, 274, 308, 252, 243, 235, 191, 241, 301, 294, 329, 328, 254, 255, 274, 262, 330, 378, 342, 347, 330, 268]

/** The first value stands on the right. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function SparklineRtl() {
  return (
    <DirectionProvider direction="rtl">
      <p dir="rtl" lang="ar" className="flex items-center gap-3 text-body-sm">
        {/* "Visitors" · "Visitors, up 12% in 30 days" */}
        الزوار
        <Sparkline type="area" data={data} title="الزوار، زيادة 12% خلال 30 يومًا" />
      </p>
    </DirectionProvider>
  )
}
