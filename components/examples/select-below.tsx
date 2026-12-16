import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const sorts = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Most viewed", value: "views" },
]

/** alignItemWithTrigger={false}: the list always opens below the trigger. */
export default function SelectBelow() {
  return (
    <Select items={sorts} defaultValue="newest">
      <SelectTrigger variant="outline" aria-label="Sort">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {sorts.map((sort) => (
          <SelectItem key={sort.value} value={sort.value}>
            {sort.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
