import { BarList } from "@/components/ui/bar-list"

const data = [
  { page: "/pricing", views: 8204 },
  { page: "/docs/installation", views: 6911 },
  { page: "/", views: 5120 },
  { page: "/blog/how-we-made-our-dashboard-twice-as-fast", views: 2480 },
  { page: "/changelog", views: 1962 },
  { page: "/contact", views: 310 },
]

/** The most visited pages, from the highest number down. A long name is cut with an ellipsis. */
export default function BarListDemo() {
  return (
    <div className="w-full max-w-xl">
      <div className="mb-3 flex justify-between text-caption text-muted-foreground">
        <span>Page</span>
        <span>Views</span>
      </div>
      <BarList data={data} index="page" category="views" title="Views by page" />
    </div>
  )
}
