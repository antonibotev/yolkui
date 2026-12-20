import { Rating } from "@/components/ui/rating"

/** step={0.5} splits each star in two: press the first half of a star for a half score. Each half is its own radio, named "2.5 stars". */
export default function RatingHalf() {
  return <Rating aria-label="Film rating" step={0.5} defaultValue={2.5} size="lg" />
}
