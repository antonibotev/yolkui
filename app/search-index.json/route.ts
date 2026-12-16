import { buildSearchIndex } from "@/lib/docs-search-index"

export const dynamic = "force-static"

/** What the docs search looks through, built once at build time and fetched when it first opens. */
export function GET() {
  return Response.json(buildSearchIndex())
}
