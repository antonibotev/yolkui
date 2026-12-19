import { Spinner } from "@/components/ui/spinner"

/** One of them says "Loading"; the rest only repeat it, so a screen reader skips them. */
export default function SpinnerSize() {
  return (
    <div className="flex items-center gap-6 text-foreground">
      <Spinner className="size-3" />
      <Spinner aria-hidden="true" />
      <Spinner aria-hidden="true" className="size-5" />
      <Spinner aria-hidden="true" className="size-6" />
      <Spinner aria-hidden="true" className="size-8" />
    </div>
  )
}
