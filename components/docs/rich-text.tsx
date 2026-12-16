import Link from "next/link"
import { InlineCode } from "@/components/docs/inline-code"

/** A link inside site text: the text colour, a faint underline that darkens on hover. */
export const textLink =
  "rounded-xs text-foreground underline decoration-foreground/25 decoration-1 underline-offset-3 outline-none hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"

/**
 * Site text: `backticks` mark code, **stars** a lead-in, [text](href) a link (a path
 * stays in the site).
 */
export function withCode(text: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const strong = part.match(/^\*\*([^*]+)\*\*$/)
    if (strong) return <strong key={i} className="font-medium text-foreground">{strong[1]}</strong>
    const code = part.match(/^`([^`]+)`$/)
    if (code) return <InlineCode key={i} className="whitespace-nowrap">{code[1]}</InlineCode>
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (!link) return part
    return link[2].startsWith("/") ? (
      <Link key={i} href={link[2]} className={textLink}>
        {link[1]}
      </Link>
    ) : (
      <a key={i} href={link[2]} className={textLink}>
        {link[1]}
      </a>
    )
  })
}
