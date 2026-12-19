import { Spinner } from "@/components/ui/spinner"

/** Alone, the spinner is the whole message: its name says what is loading. */
export default function SpinnerAlone() {
  return (
    <div className="flex h-24 w-full max-w-xs items-center justify-center rounded-lg border border-dashed">
      <Spinner aria-label="Loading comments" className="text-muted-foreground" />
    </div>
  )
}
