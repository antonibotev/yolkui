import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Bookmark, Italic, Pin, Star, Underline } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type Size = Pick<ComponentProps<typeof ToggleGroup>, "size">

// Elyx's focus state lands on the first control, so the focused one further along wears
// the same outline by class.
const FOCUS = "text-foreground outline-2 outline-offset-2 outline-ring outline-solid"

const alignment = (size?: Size["size"], focused?: boolean) => (
  <ToggleGroup size={size} aria-label="Text alignment" defaultValue={["left"]}>
    <ToggleGroupItem value="left" aria-label="Align left">
      <AlignLeft />
    </ToggleGroupItem>
    <ToggleGroupItem value="center" aria-label="Align center" className={focused ? FOCUS : undefined}>
      <AlignCenter />
    </ToggleGroupItem>
    <ToggleGroupItem value="right" aria-label="Align right">
      <AlignRight />
    </ToggleGroupItem>
  </ToggleGroup>
)

const formatting = (pressed: string[]) => (
  <ToggleGroup multiple aria-label="Formatting" defaultValue={pressed}>
    <ToggleGroupItem value="bold" aria-label="Bold">
      <Bold />
    </ToggleGroupItem>
    <ToggleGroupItem value="italic" aria-label="Italic">
      <Italic />
    </ToggleGroupItem>
    <ToggleGroupItem value="underline" aria-label="Underline">
      <Underline />
    </ToggleGroupItem>
  </ToggleGroup>
)

/** One size: icons apart, then labels joined into a pill. */
export function ToggleGroupSize({ size }: Size) {
  return (
    <div className="flex items-center gap-3">
      {alignment(size)}
      <ToggleGroup size={size} shape="pill" variant="outline" spacing={0} aria-label="View" defaultValue={["list"]}>
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}

const samples: Record<string, ReactNode> = {
  single: alignment(),
  focus: alignment("default", true),
  multiple: formatting(["bold", "italic"]),
  disabled: (
    <ToggleGroup aria-label="Text alignment" defaultValue={["left"]}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <AlignLeft />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <AlignCenter />
      </ToggleGroupItem>
      <ToggleGroupItem value="justify" aria-label="Justify" disabled>
        <AlignJustify />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
  default: formatting(["bold"]),
  outline: (
    <ToggleGroup variant="outline" spacing={0} multiple aria-label="Status" defaultValue={["open"]}>
      <ToggleGroupItem value="open">Open</ToggleGroupItem>
      <ToggleGroupItem value="draft">Draft</ToggleGroupItem>
      <ToggleGroupItem value="closed">Closed</ToggleGroupItem>
    </ToggleGroup>
  ),
  vertical: (
    <ToggleGroup variant="outline" spacing={0} orientation="vertical" aria-label="Density" defaultValue={["comfortable"]}>
      <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
      <ToggleGroupItem value="comfortable">Comfortable</ToggleGroupItem>
    </ToggleGroup>
  ),
  fill: (
    <ToggleGroup variant="ghost" fill multiple aria-label="Message" defaultValue={["star"]}>
      <ToggleGroupItem value="bookmark" aria-label="Bookmark">
        <Bookmark />
      </ToggleGroupItem>
      <ToggleGroupItem value="star" aria-label="Star">
        <Star />
      </ToggleGroupItem>
      <ToggleGroupItem value="pin" aria-label="Pin">
        <Pin />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
}

export function ToggleGroupSample({ sample = "single" }: { sample?: string }) {
  return samples[sample]
}
