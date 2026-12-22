import { buildIndex, buildItem, loadSourceRegistry } from "@/lib/registry"
import { servedThemes } from "@/themes"

/** /r/styles/<style>/<item>.json: the same registry with a style's classes and tokens. */
export function generateStaticParams() {
  const names = ["registry", ...loadSourceRegistry().items.map((item) => item.name)]
  return servedThemes().flatMap((theme) => names.map((name) => ({ theme, name: `${name}.json` })))
}

export const dynamicParams = false

export async function GET(_request: Request, { params }: RouteContext<"/r/themes/[theme]/[name]">) {
  const { theme, name } = await params
  const slug = name.replace(/\.json$/, "")
  return Response.json(slug === "registry" ? buildIndex(theme) : buildItem(slug, theme))
}
