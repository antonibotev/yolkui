import { Sparkline } from "@/components/ui/sparkline"

const stats = [
  { name: "Visitors", value: "24,310", change: "up 12%", type: "area", color: "var(--chart-1)", data: [600, 692, 663, 684, 674, 576, 603, 669, 673, 765, 819, 742, 734, 727, 668, 745, 837, 832, 887, 890, 788, 794, 826, 813, 917, 991, 944, 956, 935, 850] },
  { name: "Sign-ups", value: "1,284", change: "up 4%", type: "line", color: "var(--chart-2)", data: [48, 40, 38, 38, 33, 40, 47, 45, 47, 47, 37, 37, 41, 40, 48, 53, 47, 46, 44, 37, 42, 49, 48, 53, 54, 45, 44, 45, 42, 49] },
  { name: "Revenue", value: "$48.2K", change: "up 9%", type: "bar", color: "var(--chart-1)", data: [190, 250, 227, 238, 228, 158, 173, 215, 214, 274, 308, 252, 243, 235, 191, 241, 301, 294, 329, 328, 254, 255, 274, 262, 330, 378, 342, 347, 330, 268] },
] as const

/** Three numbers, each with its last thirty days beside it: an area, a line and bars. */
export default function SparklineDemo() {
  return (
    <div className="grid w-full max-w-sm gap-8">
      {stats.map(({ name, value, change, ...spark }) => (
        <div key={name} className="flex items-end justify-between gap-4">
          <div>
            <div className="text-body-sm text-muted-foreground">{name}</div>
            <div className="text-h3 tabular-nums">{value}</div>
          </div>
          <Sparkline {...spark} title={`${name}, ${change} in 30 days`} className="h-12" />
        </div>
      ))}
    </div>
  )
}
