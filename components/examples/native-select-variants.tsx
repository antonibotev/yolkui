import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

/** soft (the default) for forms; outline and secondary for a select on its own, a filter or a sort. */
export default function NativeSelectVariants() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <NativeSelect aria-label="Sort, soft" defaultValue="newest">
        <NativeSelectOption value="newest">Newest first</NativeSelectOption>
        <NativeSelectOption value="oldest">Oldest first</NativeSelectOption>
        <NativeSelectOption value="name">Name</NativeSelectOption>
      </NativeSelect>
      <NativeSelect aria-label="Sort, outline" variant="outline" defaultValue="newest">
        <NativeSelectOption value="newest">Newest first</NativeSelectOption>
        <NativeSelectOption value="oldest">Oldest first</NativeSelectOption>
        <NativeSelectOption value="name">Name</NativeSelectOption>
      </NativeSelect>
      <NativeSelect aria-label="Sort, secondary" variant="secondary" defaultValue="newest">
        <NativeSelectOption value="newest">Newest first</NativeSelectOption>
        <NativeSelectOption value="oldest">Oldest first</NativeSelectOption>
        <NativeSelectOption value="name">Name</NativeSelectOption>
      </NativeSelect>
    </div>
  )
}
