import { Bold, Bookmark, Lock, Pin, Star } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { Toggle } from "@/components/ui/toggle"

type Look = Pick<ComponentProps<typeof Toggle>, "size" | "shape">

/** One size: an icon alone, a label off and a label on. */
export function ToggleSize(look: Look) {
  return (
    <div className="flex items-center gap-3">
      <Toggle {...look} defaultPressed aria-label="Bold">
        <Bold />
      </Toggle>
      <Toggle {...look}>
        <Pin />
        Pin
      </Toggle>
      <Toggle {...look} defaultPressed>
        <Pin />
        Pin
      </Toggle>
    </div>
  )
}

/** One toggle for the states. */
export function ToggleState({ on, disabled }: { on?: boolean; disabled?: boolean }) {
  return (
    <Toggle defaultPressed={on} disabled={disabled}>
      {disabled ? <Lock /> : <Pin />}
      {disabled ? "Lock layer" : "Pin"}
    </Toggle>
  )
}

const saved = (
  <>
    <Toggle variant="ghost" fill defaultPressed aria-label="Saved">
      <Bookmark />
    </Toggle>
    <Toggle variant="ghost" fill aria-label="Not saved">
      <Bookmark />
    </Toggle>
  </>
)

const samples: Record<string, ReactNode> = {
  default: (
    <>
      <Toggle defaultPressed aria-label="Bold">
        <Bold />
      </Toggle>
      <Toggle>
        <Pin />
        Pin to top
      </Toggle>
    </>
  ),
  outline: (
    <>
      <Toggle variant="outline" defaultPressed aria-label="Bold">
        <Bold />
      </Toggle>
      <Toggle variant="outline">
        <Pin />
        Pin to top
      </Toggle>
    </>
  ),
  ghost: saved,
  "default-fill": (
    <>
      <Toggle fill defaultPressed>
        <Star />
        Star
      </Toggle>
      <Toggle fill>
        <Star />
        Star
      </Toggle>
    </>
  ),
  "outline-fill": (
    <>
      <Toggle variant="outline" fill defaultPressed>
        <Pin />
        Pin
      </Toggle>
      <Toggle variant="outline" fill>
        <Pin />
        Pin
      </Toggle>
    </>
  ),
}

export function ToggleSample({ sample = "default" }: { sample?: string }) {
  return <div className="flex items-center gap-3">{samples[sample]}</div>
}
