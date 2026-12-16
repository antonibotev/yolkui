import { allDocsPages } from "@/lib/docs-nav"
import { docsMarkdown } from "@/lib/docs-page"

export const dynamic = "force-static"

/** Every docs page as Markdown in one file, in the sidebar's order, for AI tools. */
export function GET() {
  const pages = allDocsPages
    .filter((page) => !page.hidden)
    .map(docsMarkdown)
    .filter(Boolean)
  return new Response(pages.join("\n---\n\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
