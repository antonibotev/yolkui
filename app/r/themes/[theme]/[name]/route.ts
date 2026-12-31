import { buildIndex, buildItem, loadSourceRegistry } from "@/lib/registry"
import { servedThemes } from "@/themes"

const EMPTY = { theme: "none", name: "none.json" }

/** /r/styles/<style>/<item>.json: the same registry with a style's classes and tokens. */
export function generateStaticParams() {
  const names = ["registry", ...loadSourceRegistry().items.map((item) => item.name)]
  const files = servedThemes().flatMap((theme) => names.map((name) => ({ theme, name: `${name}.json` })))
  // The build to plain files wants at least one path here. scripts/build-static.mjs drops this one.
  return files.length || process.env.STATIC_EXPORT !== "1" ? files : [EMPTY]
}

export const dynamic = "force-static"
export const dynamicParams = false

export async function GET(_request: Request, { params }: RouteContext<"/r/themes/[theme]/[name]">) {
  const { theme, name } = await params
  if (theme === EMPTY.theme) return Response.json({})
  const slug = name.replace(/\.json$/, "")
  return Response.json(slug === "registry" ? buildIndex(theme) : buildItem(slug, theme))
}
