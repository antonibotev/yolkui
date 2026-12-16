import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

/** spacing={0} joins the items into one control; outline items share a border at each seam. */
export default function ToggleGroupOutline() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup variant="outline" spacing={0} multiple aria-label="Status" defaultValue={["open"]}>
        <ToggleGroupItem value="open">Open</ToggleGroupItem>
        <ToggleGroupItem value="draft">Draft</ToggleGroupItem>
        <ToggleGroupItem value="closed">Closed</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="outline" spacing={0} orientation="vertical" aria-label="Density" defaultValue={["comfortable"]}>
        <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
        <ToggleGroupItem value="comfortable">Comfortable</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
