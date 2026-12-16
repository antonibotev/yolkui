import { describe, expect, it } from "vitest"
import { faqJsonLd } from "@/components/docs/json-ld"
import { guideContent } from "@/lib/docs-content"

// A FAQ's structured data must say exactly what the page shows, in plain text.

const faqs = Object.entries(guideContent).flatMap(([href, sections]) =>
  (sections ?? []).filter((s) => s.faq).map((s) => ({ href, faq: s.faq! })),
)

describe("docs FAQ", () => {
  it("exists on the Introduction page", () => {
    expect(faqs.map((f) => f.href)).toContain("/docs")
  })

  for (const { href, faq } of faqs) {
    it(`${href}: every question is one, and the schema matches the page word for word`, () => {
      const data = faqJsonLd(faq)
      expect(data["@type"]).toBe("FAQPage")
      expect(data.mainEntity).toHaveLength(faq.length)
      data.mainEntity.forEach((entry, i) => {
        expect(entry.name).toBe(faq[i].question)
        expect(entry.name.endsWith("?")).toBe(true)
        expect(entry.acceptedAnswer.text).not.toMatch(/[`*[\]]|\]\(/)
        expect(faq[i].answer.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*]/g, "")).toBe(entry.acceptedAnswer.text)
      })
    })
  }
})
