import { icons } from "lucide-react"

/** One Lucide icon at a size, with the line YolkUI draws at that size. */
export function Glyph({ name = "Check", size = 16 }: { name?: string; size?: number }) {
  const Icon = icons[name as keyof typeof icons]
  const strokeWidth = size < 24 ? (1.5 * 24) / size : 2
  return Icon ? <Icon size={size} strokeWidth={strokeWidth} absoluteStrokeWidth={false} /> : null
}
