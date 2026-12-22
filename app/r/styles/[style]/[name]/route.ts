import { buildIndex, buildItem, loadSourceRegistry } from "@/lib/registry"
import { servedStyles } from "@/styles"

/** /r/styles/<style>/<item>.json: the same registry with a style's classes and tokens. */
export function generateStaticParams() {
  const names = ["registry", ...loadSourceRegistry().items.map((item) => item.name)]
  return servedStyles().flatMap((style) => names.map((name) => ({ style, name: `${name}.json` })))
}

export const dynamicParams = false

export async function GET(_request: Request, { params }: RouteContext<"/r/styles/[style]/[name]">) {
  const { style, name } = await params
  const slug = name.replace(/\.json$/, "")
  return Response.json(slug === "registry" ? buildIndex(style) : buildItem(slug, style))
}
