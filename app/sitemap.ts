import type { MetadataRoute } from "next"
import dates from "@/lib/docs-dates.json"
import { allDocsPages, SITE_URL } from "@/lib/docs-nav"

const lastChanged: Record<string, { date: string }> = dates

export const dynamic = "force-static"

/**
 * The home page, then every docs page in the navigation, so the sitemap lists a new page as soon as the nav has it,
 * with the day its content last changed (lib/docs-dates.json, kept by scripts/docs-dates.ts).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    ...allDocsPages
      .filter((page) => !page.hidden)
      .map((page) => ({ url: SITE_URL + page.href, lastModified: lastChanged[page.href]?.date })),
  ]
}
