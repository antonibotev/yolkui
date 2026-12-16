import { docsGroups, SITE_URL } from "@/lib/docs-nav"

export const dynamic = "force-static"

/** The docs as a list for AI tools (llmstxt.org): every page with a link and a line about it. */
export function GET() {
  const body = [
    "# YolkUI",
    "> Accessible React components on Base UI and Tailwind CSS v4. The CLI copies each one into your project (`npx @yolkui/cli add <name>`), and from then on the code is yours to change. Token names, parts and props match shadcn/ui.",
    `The home page: ${SITE_URL} (Markdown at ${SITE_URL}/index.md).`,
    `Every page in one file: ${SITE_URL}/llms-full.txt. Each page is also Markdown at its own URL with .md added (${SITE_URL}/docs/components/select.md), or when the request accepts text/markdown.`,
    ...docsGroups.map((group) =>
      [`## ${group.title}`, ...group.pages.filter((p) => !p.hidden).map((p) => `- [${p.title}](${SITE_URL}${p.href}): ${p.description}`)].join("\n"),
    ),
  ].join("\n\n")
  return new Response(`${body}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
