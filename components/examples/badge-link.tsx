import { Badge } from "@/components/ui/badge"

/**
 * render makes a badge a link (or a button): it takes the focus outline and a hover,
 * which a plain badge never has. For a router, pass its link: render={<Link href="…" />}.
 */
export default function BadgeLink() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge render={<a href="#design" />}>Design</Badge>
      <Badge tone="accent" render={<a href="#engineering" />}>
        Engineering
      </Badge>
      <Badge tone="success" emphasis="solid" render={<a href="#released" />}>
        Released
      </Badge>
    </div>
  )
}
