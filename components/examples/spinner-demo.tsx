import { Spinner } from "@/components/ui/spinner"

export default function SpinnerDemo() {
  return (
    <div className="flex items-center gap-2 font-sans text-label text-foreground">
      <Spinner aria-hidden="true" />
      <span role="status">Processing payment…</span>
    </div>
  )
}
