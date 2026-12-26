import { BarList } from "@/components/ui/bar-list"

const data = [
  { country: "United States", code: "us", revenue: 48200 },
  { country: "Germany", code: "de", revenue: 21400 },
  { country: "United Kingdom", code: "gb", revenue: 17900 },
  { country: "Japan", code: "jp", revenue: 9600 },
  { country: "Canada", code: "ca", revenue: 7300 },
]

/** href makes a link of the whole row, and its bar darkens under the pointer. valueFormatter writes the numbers as money. */
export default function BarListLinks() {
  return (
    <div className="w-full max-w-xl">
      <div className="mb-3 flex justify-between text-caption text-muted-foreground">
        <span>Country</span>
        <span>Revenue</span>
      </div>
      <BarList
        data={data}
        index="country"
        category="revenue"
        title="Revenue by country"
        href={(row) => `#${row.code}`}
        valueFormatter={(value) => `$${(value / 1000).toFixed(1)}K`}
      />
    </div>
  )
}
