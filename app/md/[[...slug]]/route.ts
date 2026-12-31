import { allDocsPages, findDocsPage } from "@/lib/docs-nav"
import { docsMarkdown } from "@/lib/docs-page"

export const dynamic = "force-static"
export const dynamicParams = false

/**
 * Each docs page as Markdown, for AI coding agents. next.config.ts sends `/docs/<page>.md`
 * and a request for `/docs/<page>` with `Accept: text/markdown` here; this path is not linked.
 */
export function generateStaticParams() {
  return allDocsPages.filter((page) => !page.hidden).map((page) => ({ slug: `${page.href}.md`.split("/").slice(1) }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const page = findDocsPage("/" + ((await params).slug ?? []).join("/").replace(/\.md$/, ""))
  const markdown = page && !page.hidden ? docsMarkdown(page) : null
  if (!markdown) return new Response("Not found\n", { status: 404 })
  return new Response(markdown, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" },
  })
}
