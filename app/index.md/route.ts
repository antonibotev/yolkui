import { homeMarkdown } from "@/lib/landing-content"

export const dynamic = "force-static"

/** The home page as Markdown, for AI coding agents. next.config.ts also sends `/` here for `Accept: text/markdown`. */
export function GET() {
  return new Response(homeMarkdown(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" },
  })
}
