import { createHash } from "node:crypto"
import { describe, expect, it } from "vitest"
import dates from "@/lib/docs-dates.json"
import { allDocsPages } from "@/lib/docs-nav"
import { docsMarkdown } from "@/lib/docs-page"

const FIX = "run `npm run docs:dates` and commit lib/docs-dates.json"
const recorded: Record<string, { hash: string; date: string }> = dates
const hash = (markdown: string) => createHash("sha256").update(markdown).digest("hex").slice(0, 16)

describe("sitemap dates", () => {
  const pages = allDocsPages.filter((page) => !page.hidden)

  it("records a date for every docs page", () => {
    for (const page of pages) expect(recorded[page.href], `${page.href}: ${FIX}`).toBeDefined()
  })

  it("moves a page's date when its content changes", () => {
    for (const page of pages) {
      const markdown = docsMarkdown(page)
      if (!markdown) continue
      expect(recorded[page.href]?.hash, `${page.href} changed: ${FIX}`).toBe(hash(markdown))
    }
  })

  it("writes each date as a day, never in the future", () => {
    const today = new Date().toISOString().slice(0, 10)
    for (const [href, { date }] of Object.entries(recorded)) {
      expect(date, href).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(date <= today, href).toBe(true)
    }
  })
})
