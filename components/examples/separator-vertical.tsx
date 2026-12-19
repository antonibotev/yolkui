import { Separator } from "@/components/ui/separator"

/** A vertical separator takes the height of its row, so the row is a flex box. */
export default function SeparatorVertical() {
  return (
    <div className="flex h-5 items-center gap-4 font-sans text-label text-foreground">
      <div>Blog</div>
      <Separator orientation="vertical" />
      <div>Docs</div>
      <Separator orientation="vertical" />
      <div>Source</div>
    </div>
  )
}
