"use client"

import { Heart } from "lucide-react"

import { Rating } from "@/components/ui/rating"

/** icon puts another shape in place of the star: the same icon draws empty as an outline and filled. getValueLabel names each score in the icon's word. */
export default function RatingIcon() {
  return <Rating aria-label="How much you liked it" icon={<Heart />} defaultValue={3} getValueLabel={(value) => `${value} ${value === 1 ? "heart" : "hearts"}`} />
}
