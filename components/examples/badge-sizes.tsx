import { Badge } from "@/components/ui/badge"

/** A count badge alone says only a number: give it context ("3 unread") nearby. */
export default function BadgeSizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge tone="success" size="sm">Paid</Badge>
      <Badge tone="success">Paid</Badge>
      <Badge tone="success" emphasis="dot" size="sm">Paid</Badge>
      <Badge tone="success" emphasis="dot">Paid</Badge>
      <Badge tone="success" shape="pill">Paid</Badge>
      <Badge emphasis="solid" size="count">3</Badge>
      <Badge emphasis="solid" size="count">12</Badge>
      <Badge emphasis="solid" size="count">99+</Badge>
      <Badge tone="destructive" emphasis="solid" size="count">2</Badge>
    </div>
  )
}
