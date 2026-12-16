import { InlineCode } from "@/components/docs/inline-code"
import { type Contrast, type ThemeGroup, themeContrast, themeGroups } from "@/lib/docs-theme"

/**
 * The Theming page's colors: each token drawn in light and dark side by side, with
 * its contrast written inside in its text color. The swatches set
 * data-theme on themselves, so both themes show whichever one the page is in.
 */
export function TokenTables() {
  const contrast = themeContrast()
  return (
    <div className="flex min-w-0 flex-col gap-8">
      {themeGroups.map((group) => (
        <TokenTable key={group.title} group={group} contrast={contrast} />
      ))}
    </div>
  )
}

function TokenTable({
  group,
  contrast,
}: {
  group: ThemeGroup
  contrast: ReturnType<typeof themeContrast>
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <h3 className="text-h6 font-medium text-foreground">{group.title}</h3>
      <div className="relative overflow-x-auto rounded-xl bg-(--docs-panel) ring-1 ring-hairline">
        <table className="w-full min-w-140 border-collapse text-start text-body-sm">
          {/* Fixed widths so the columns line up from one group to the next. */}
          <colgroup>
            <col className="w-80" />
            <col className="w-28" />
            <col className="w-28" />
            <col />
          </colgroup>
          <thead>
            <tr className="border-b border-border">
              {["Token", "Light", "Dark", "Used for"].map((h) => (
                <th key={h} scope="col" className="px-4 py-2.5 text-start font-medium text-foreground">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {group.tokens.map(({ token, foreground, use }) => (
              <tr key={token} className="border-b border-border last:border-b-0">
                <th scope="row" className="px-4 py-3 text-start align-top font-normal whitespace-nowrap">
                  <div className="flex flex-col items-start gap-1">
                    <InlineCode>{token}</InlineCode>
                    {foreground ? <InlineCode>{foreground}</InlineCode> : null}
                  </div>
                </th>
                {(["light", "dark"] as const).map((theme) => (
                  <td key={theme} className="px-4 py-3 align-top">
                    <Swatch theme={theme} token={token} foreground={foreground} contrast={contrast[token]?.[theme]} />
                  </td>
                ))}
                <td className="px-4 py-3 align-top leading-6 text-muted-foreground">{use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Swatch({
  theme,
  token,
  foreground,
  contrast,
}: {
  theme: "light" | "dark"
  token: string
  foreground?: string
  contrast?: Contrast | null
}) {
  const ink = foreground ?? contrast?.ink
  return (
    // The edge sits on the wrapper, outside data-theme, so it is the page's hairline in
    // both columns: a dark swatch on a light page keeps a dark edge, as a light one does
    // on a dark page. An inset shadow would paint under the fill, so it is a layer on top.
    <div className="relative h-10 w-20 shrink-0 after:pointer-events-none after:absolute after:inset-0 after:rounded-lg after:ring-1 after:ring-hairline after:ring-inset forced-colors:after:ring-[CanvasText]">
      <div
        data-theme={theme}
        className="flex size-full items-center justify-center rounded-lg font-mono text-caption forced-color-adjust-none"
        style={{ background: `var(${token})`, color: ink ? `var(${ink})` : undefined }}
      >
        {contrast ? (
          <>
            <span aria-hidden>
              {level(contrast)} {contrast.value.toFixed(1)}
            </span>
            <span className="sr-only">
              {contrast.value.toFixed(1)}:1, needs {contrast.needed}:1
            </span>
          </>
        ) : null}
      </div>
    </div>
  )
}

/** AAA from 7:1, AA from 4.5:1 for text; UI for a color held to 3:1 on the page. */
function level({ value, needed }: Contrast) {
  if (needed < 4.5) return "UI"
  return value >= 7 ? "AAA" : "AA"
}
