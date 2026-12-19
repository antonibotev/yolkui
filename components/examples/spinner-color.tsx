import { Spinner } from "@/components/ui/spinner"

/** The arc takes the text colour: set it on the spinner or on what holds it. */
export default function SpinnerColor() {
  return (
    <div className="flex items-center gap-6">
      <Spinner className="size-5 text-foreground" />
      <Spinner aria-hidden="true" className="size-5 text-muted-foreground" />
      <Spinner aria-hidden="true" className="size-5 text-accent-primary" />
      <Spinner aria-hidden="true" className="size-5 text-success" />
      <Spinner aria-hidden="true" className="size-5 text-destructive" />
    </div>
  )
}
