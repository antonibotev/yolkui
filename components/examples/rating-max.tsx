import { Rating } from "@/components/ui/rating"

/** max={10} draws ten stars, for a score out of ten. Each is still one radio, named "7 stars". */
export default function RatingMax() {
  return <Rating aria-label="Score out of ten" max={10} defaultValue={7} />
}
