import { Rating } from "@/components/ui/rating"

/** An average that cannot change. The last star fills a fifth of the way for 4.2, and a screen reader hears "Rated 4.2 out of 5". */
export default function RatingReadOnly() {
  return (
    <div className="flex items-center gap-2">
      <Rating readOnly value={4.2} />
      <span className="text-body-sm text-muted-foreground">4.2 from 128 reviews</span>
    </div>
  )
}
