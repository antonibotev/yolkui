import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

const sizes = [
  { size: "xs", label: "xs · 28" },
  { size: "sm", label: "sm · 32" },
  { size: "default", label: "default · 36" },
  { size: "lg", label: "lg · 40" },
] as const

/** Button's and Input's heights, and the pill shape. */
export default function NativeSelectSizes() {
  return (
    <div className="space-y-3">
      {sizes.map(({ size, label }) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{label}</span>
          <NativeSelect size={size} aria-label={`Rows per page, ${size}`} defaultValue="25">
            <NativeSelectOption value="10">10 rows</NativeSelectOption>
            <NativeSelectOption value="25">25 rows</NativeSelectOption>
            <NativeSelectOption value="50">50 rows</NativeSelectOption>
          </NativeSelect>
          <NativeSelect size={size} shape="pill" aria-label={`Rows per page, ${size} pill`} defaultValue="25">
            <NativeSelectOption value="10">10 rows</NativeSelectOption>
            <NativeSelectOption value="25">25 rows</NativeSelectOption>
            <NativeSelectOption value="50">50 rows</NativeSelectOption>
          </NativeSelect>
        </div>
      ))}
    </div>
  )
}
