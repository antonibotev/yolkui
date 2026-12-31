import { buildIndex, buildItem, loadSourceRegistry } from "@/lib/registry"

/** /r/registry.json is the index; /r/<item>.json is one item. Built at build time. */
export function generateStaticParams() {
  return [
    { name: "registry.json" },
    ...loadSourceRegistry().items.map((item) => ({ name: `${item.name}.json` })),
  ]
}

export const dynamic = "force-static"
export const dynamicParams = false

export async function GET(_request: Request, { params }: RouteContext<"/r/[name]">) {
  const { name } = await params
  const slug = name.replace(/\.json$/, "")
  return Response.json(slug === "registry" ? buildIndex() : buildItem(slug))
}
