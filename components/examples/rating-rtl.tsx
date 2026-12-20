"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Rating } from "@/components/ui/rating"

/** Right to left: the first star is on the right, a half star fills from the right, and ArrowLeft raises the score. The names are Arabic (lang="ar"), as in a real RTL app. */
export default function RatingRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        {/* "Your rating" · "3.5 stars" */}
        <Rating aria-label="تقييمك" step={0.5} defaultValue={3.5} size="lg" getValueLabel={(value) => `${value} نجوم`} />
      </div>
    </DirectionProvider>
  )
}
