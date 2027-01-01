import { ChevronRight, Plus } from "lucide-react"
import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"

type ButtonSampleProps = Pick<ComponentProps<typeof Button>, "variant" | "size" | "shape"> & {
  icon?: "none" | "start" | "end" | "both" | "only"
  invalid?: boolean
}

/** The real Button with icons or aria-invalid, which a board has no way to pass itself. */
export function ButtonSample({ icon = "none", invalid, ...rest }: ButtonSampleProps) {
  const props = invalid ? { ...rest, "aria-invalid": true } : rest
  if (icon === "only") {
    return (
      <Button {...props} aria-label="Add">
        <Plus />
      </Button>
    )
  }
  return (
    <Button {...props}>
      {icon === "start" || icon === "both" ? <Plus /> : null}
      Button
      {icon === "end" || icon === "both" ? <ChevronRight /> : null}
    </Button>
  )
}
