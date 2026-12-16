import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const sizes = [
  { size: "xs", label: "xs · 28" },
  { size: "sm", label: "sm · 32" },
  { size: "default", label: "default · 36" },
  { size: "lg", label: "lg · 40" },
] as const

const rows = [
  { label: "10 rows", value: "10" },
  { label: "25 rows", value: "25" },
  { label: "50 rows", value: "50" },
]

/** Native Select's heights; each item is 4px shorter than its trigger. */
export default function SelectSizes() {
  return (
    <div className="space-y-3">
      {sizes.map(({ size, label }) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{label}</span>
          <Select items={rows} defaultValue="25">
            <SelectTrigger size={size} aria-label={`Rows per page, ${size}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {rows.map((row) => (
                <SelectItem key={row.value} value={row.value}>
                  {row.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select items={rows} defaultValue="25">
            <SelectTrigger size={size} shape="pill" aria-label={`Rows per page, ${size} pill`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {rows.map((row) => (
                <SelectItem key={row.value} value={row.value}>
                  {row.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
    </div>
  )
}
