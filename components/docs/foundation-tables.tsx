import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleAlert,
  CircleCheck,
  Ellipsis,
  Eye,
  EyeOff,
  Info,
  LoaderCircle,
  type LucideIcon,
  Minus,
  Plus,
  Search,
  TriangleAlert,
  User,
  X,
} from "lucide-react"
import { InlineCode } from "@/components/docs/inline-code"
import { componentGlyphs, type ShadowRow, shadowGroups } from "@/lib/docs-foundations"
import { cn } from "@/lib/utils"

const panel = "relative overflow-x-auto rounded-xl bg-(--docs-panel) ring-1 ring-hairline"
const th = "px-4 py-2.5 text-start font-medium text-foreground"

function Head({ columns }: { columns: string[] }) {
  return (
    <thead>
      <tr className="border-b border-border">
        {columns.map((h) => (
          <th key={h} scope="col" className={th}>
            {h}
          </th>
        ))}
      </tr>
    </thead>
  )
}

// Written out so Tailwind finds each class in the source.
const shadowClass: Record<string, string> = {
  "--popover-shadow": "shadow-(--popover-shadow)",
  "--dialog-shadow": "shadow-(--dialog-shadow)",
  "--shadow-soft": "shadow-soft",
  "--shadow-soft-hover": "shadow-soft-hover",
  "--shadow-soft-invalid": "shadow-soft-invalid",
  "--shadow-soft-invalid-hover": "shadow-soft-invalid-hover",
  "--shadow-accent-soft": "shadow-accent-soft",
  "--shadow-brand-soft": "shadow-brand-soft",
}

/** The Shadows page: each shadow drawn on the fill its components use, in the page's theme. */
export function ShadowTables() {
  return (
    <div className="flex min-w-0 flex-col gap-8">
      {shadowGroups.map((group) => (
        <div key={group.title} className="flex min-w-0 flex-col gap-3">
          <h3 className="text-h6 font-medium text-foreground">{group.title}</h3>
          <div className={panel}>
            <table className="w-full min-w-140 border-collapse text-start text-body-sm">
              {/* Fixed widths so the columns line up across the two tables. */}
              <colgroup>
                <col className="w-72" />
                <col className="w-32" />
                <col />
              </colgroup>
              <Head columns={["Token", "Sample", "Used by"]} />
              <tbody>
                {group.rows.map((row) => (
                  <tr key={row.token} className="border-b border-border last:border-b-0">
                    <th scope="row" className="px-4 py-5 text-start align-top font-normal whitespace-nowrap">
                      <InlineCode>{row.token}</InlineCode>
                    </th>
                    <td className="px-4 py-5 align-top">
                      <ShadowSample row={row} />
                    </td>
                    <td className="px-4 py-5 align-top leading-6 text-muted-foreground">{row.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}

function ShadowSample({ row }: { row: ShadowRow }) {
  return (
    <div
      aria-hidden
      className={cn(
        "h-10 w-20 shrink-0 rounded-lg forced-colors:border forced-colors:border-[CanvasText]",
        row.edge && "ring-1 ring-hairline",
        shadowClass[row.token],
      )}
      style={{ background: `var(${row.fill})` }}
    />
  )
}

const glyphIcon: Record<string, LucideIcon> = {
  "chevron-down": ChevronDown,
  "chevron-up": ChevronUp,
  "chevron-right": ChevronRight,
  "chevron-left": ChevronLeft,
  ellipsis: Ellipsis,
  check: Check,
  minus: Minus,
  x: X,
  plus: Plus,
  search: Search,
  eye: Eye,
  "eye-off": EyeOff,
  "circle-check": CircleCheck,
  "triangle-alert": TriangleAlert,
  "circle-alert": CircleAlert,
  info: Info,
  "loader-circle": LoaderCircle,
  user: User,
}

/**
 * The Icons page: every glyph the components draw, at 16px with the components'
 * 1.5px line (2.25 on Lucide's 24 grid).
 */
export function GlyphTable() {
  return (
    <div className={panel}>
      <table className="w-full min-w-120 border-collapse text-start text-body-sm">
        <Head columns={["Glyph", "Lucide name", "Used by"]} />
        <tbody>
          {componentGlyphs.map(({ lucide, use }) => {
            const Icon = glyphIcon[lucide]
            return (
              <tr key={lucide} className="border-b border-border last:border-b-0">
                <td className="px-4 py-2.5 align-top">
                  <span className="flex h-6 items-center text-foreground">
                    <Icon aria-hidden className="size-4" strokeWidth={2.25} />
                  </span>
                </td>
                <th scope="row" className="px-4 py-2.5 text-start align-top font-normal whitespace-nowrap">
                  <InlineCode>{lucide}</InlineCode>
                </th>
                <td className="px-4 py-2.5 align-top leading-6 text-muted-foreground">{use}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
