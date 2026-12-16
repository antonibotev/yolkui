import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { iconProps } from "@/components/docs/icons"
import { pageBackground, siteTokens } from "@/components/docs/page-background"
import { SiteFooter } from "@/components/docs/site-footer"
import { SiteHeader } from "@/components/docs/site-header"
import { ButtonLink } from "@/components/ui/button"
import { PAPER_URL } from "@/lib/docs-nav"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: { absolute: "Page not found · YolkUI" },
  description: "This page isn't here. Start from the YolkUI docs, the components or the design file in Paper.",
}

const links = [
  { title: "Installation", text: "Set up the CLI and add your first component.", href: "/docs/installation" },
  { title: "Components", text: "Every component, with examples and its API.", href: "/docs/components" },
  { title: "Theming", text: "Tokens, colors, radius and dark mode.", href: "/docs/theming" },
  { title: "Paper", text: "The design file, with every component and token.", href: PAPER_URL },
]

// The home page's link card, with an arrow: right for a page here, up and right for Paper.
const cardLink =
  "flex flex-1 flex-col gap-1 rounded-xl px-4 py-3 ring-1 ring-hairline outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring forced-colors:border forced-colors:border-[CanvasText]"

/** Any address the site does not have: say so, then point at the docs and the pages people open first. */
export default function NotFound() {
  return (
    <div className={cn("flex min-h-dvh flex-col overflow-x-clip", pageBackground, siteTokens)}>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-300 min-w-0 flex-1 flex-col justify-center gap-12 px-4 py-12 sm:px-6 sm:py-16">
        <section aria-labelledby="not-found" className="flex max-w-160 flex-col gap-5">
          <p className="text-body font-medium text-muted-foreground">404</p>
          <h1 id="not-found" className="text-h1 font-normal tracking-tight text-foreground sm:text-display sm:font-normal">
            This page isn&apos;t here
          </h1>
          <p className="text-body-lg text-muted-foreground">
            The link may be old, or the page moved when the docs changed. Start from the docs, or from one of these pages.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-3">
            <ButtonLink render={<Link href="/docs" />}>
              Go to the docs
              <ArrowRight {...iconProps} />
            </ButtonLink>
            <ButtonLink render={<Link href="/" />} variant="ghost">
              Home
            </ButtonLink>
          </div>
        </section>
        <nav aria-label="Pages to start from">
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {links.map((link) => {
              const external = !link.href.startsWith("/")
              const Arrow = external ? ArrowUpRight : ArrowRight
              const content = (
                <>
                  <span className="flex items-center justify-between gap-2 text-label text-foreground">
                    {link.title}
                    <Arrow {...iconProps} className="text-muted-foreground" />
                  </span>
                  <span className="text-body-sm text-muted-foreground">{link.text}</span>
                </>
              )
              return (
                <li key={link.href} className="flex">
                  {external ? (
                    <a href={link.href} className={cardLink}>
                      {content}
                    </a>
                  ) : (
                    <Link href={link.href} className={cardLink}>
                      {content}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>
      </main>
      <SiteFooter />
    </div>
  )
}
