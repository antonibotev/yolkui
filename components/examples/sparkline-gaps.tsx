import { Sparkline } from "@/components/ui/sparkline"

const data = [8, 7, 5, 5, 2, 1, null, null, 7, 10, 7, 4, 5, null, 4, null, 10, 9, 10, 6, 4, 7, null, null, null, 11, 9, 9, 6, 6]

/** A null in the data leaves a gap, and a value between two gaps shows as a dot. color takes any CSS color. */
export default function SparklineGaps() {
  return <Sparkline data={data} title="Temperature over 30 days, 7 of them missing" color="var(--chart-5)" className="h-12 w-60" />
}
