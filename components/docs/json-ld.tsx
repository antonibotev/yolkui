/**
 * Structured data for search engines and AI, as Next.js recommends: a script tag in
 * the page, with `<` escaped so no string in it can close the tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  )
}

/** Guide text without its marks: [text](href) becomes text, `code` and **lead** plain. */
export function plainText(text: string) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
}

/** schema.org FAQPage from the questions the page shows, word for word. */
export function faqJsonLd(faq: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: plainText(answer) },
    })),
  }
}

/** schema.org Person for the author, with the profiles the Introduction links to. */
export const authorJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Antoni Botev",
  url: "https://antonibotev.com",
  jobTitle: "Product designer",
  sameAs: ["https://x.com/Sinote", "https://github.com/antonibotev", "https://www.linkedin.com/in/antonibotev/"],
}
