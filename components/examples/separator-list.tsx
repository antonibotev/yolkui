import { Separator } from "@/components/ui/separator"

const rows = [
  { name: "Plan", value: "Team" },
  { name: "Seats", value: "12 of 20" },
  { name: "Renews", value: "March 1, 2027" },
]

/**
 * The list already says where each row ends, so the lines only decorate:
 * aria-hidden keeps a screen reader from reading "separator" between the rows.
 */
export default function SeparatorList() {
  return (
    <ul className="flex w-full max-w-sm flex-col gap-2 font-sans text-label">
      {rows.map((row, index) => (
        <li key={row.name} className="flex flex-col gap-2">
          {index > 0 && <Separator aria-hidden />}
          <div className="flex items-center justify-between gap-4">
            <span className="text-foreground">{row.name}</span>
            <span className="text-muted-foreground">{row.value}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
