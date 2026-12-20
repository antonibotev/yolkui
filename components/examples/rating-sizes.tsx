import { Rating } from "@/components/ui/rating"

/** The three sizes: 16, 20 and 24px stars. */
export default function RatingSizes() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Rating size="sm" aria-label="Small rating" defaultValue={3} />
      <Rating aria-label="Default rating" defaultValue={3} />
      <Rating size="lg" aria-label="Large rating" defaultValue={3} />
    </div>
  )
}
