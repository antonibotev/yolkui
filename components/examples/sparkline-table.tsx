import { Sparkline } from "@/components/ui/sparkline"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const pages = [
  { page: "/pricing", views: "8,204", change: "up 18%", data: [238, 235, 212, 220, 194, 183, 229, 244, 254, 286, 262, 231, 245, 237, 247, 301, 308, 299, 312, 280, 259, 292, 301, 318, 363, 349, 324, 332, 309, 309] },
  { page: "/docs", views: "6,911", change: "up 3%", data: [226, 193, 206, 204, 209, 252, 252, 233, 238, 210, 190, 221, 231, 238, 268, 250, 219, 224, 209, 208, 251, 258, 252, 264, 234, 207, 227, 228, 238, 277] },
  { page: "/blog", views: "2,480", change: "down 41%", data: [273, 267, 282, 273, 289, 300, 263, 245, 235, 204, 216, 240, 227, 231, 225, 178, 166, 169, 154, 174, 193, 165, 154, 140, 100, 103, 121, 112, 127, 129] },
  { page: "/changelog", views: "1,962", change: "no change", data: [51, 63, 68, 68, 76, 69, 56, 59, 57, 57, 71, 73, 68, 70, 60, 51, 60, 62, 65, 76, 72, 62, 62, 56, 53, 66, 70, 69, 75, 65] },
]

/** One chart in each row of a table, so the rows compare at a glance. */
export default function SparklineTable() {
  return (
    <Table aria-label="Views by page">
      <TableHeader>
        <TableRow>
          <TableHead>Page</TableHead>
          <TableHead>Last 30 days</TableHead>
          <TableHead className="text-end">Views</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {pages.map(({ page, views, change, data }) => (
          <TableRow key={page}>
            <TableCell>{page}</TableCell>
            <TableCell>
              <Sparkline data={data} title={`${page}, ${change} in 30 days`} className="h-6 w-24" />
            </TableCell>
            <TableCell className="text-end tabular-nums">{views}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
