import { Rating } from "@/components/ui/rating"

/** A disabled rating fades, cannot change and sends nothing with its form. Its stars still take focus, and the line under it says why. */
export default function RatingDisabled() {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <Rating aria-label="Your rating" aria-describedby="rating-disabled-note" disabled defaultValue={3} />
      <p id="rating-disabled-note" className="text-caption text-muted-foreground">
        You can rate an order once it arrives.
      </p>
    </div>
  )
}
