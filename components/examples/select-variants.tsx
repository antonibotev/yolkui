import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const sorts = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Name", value: "name" },
]

const variants = ["soft", "outline", "secondary"] as const

/** soft (the default) for forms; outline and secondary for a select on its own, a sort or a filter. */
export default function SelectVariants() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {variants.map((variant) => (
        <Select key={variant} items={sorts} defaultValue="newest">
          <SelectTrigger variant={variant} aria-label={`Sort, ${variant}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sorts.map((sort) => (
              <SelectItem key={sort.value} value={sort.value}>
                {sort.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
    </div>
  )
}
