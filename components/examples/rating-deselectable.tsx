import { Rating } from "@/components/ui/rating"

/** With `deselectable`, a press on the chosen star clears the score, and so does Space on it. */
export default function RatingDeselectable() {
  return <Rating aria-label="Priority" deselectable defaultValue={4} />
}
