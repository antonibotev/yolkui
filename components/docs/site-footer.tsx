import Link from "next/link"
import { YolkMark } from "@/components/logo"
import { withCode } from "@/components/docs/rich-text"
import { PAPER_URL } from "@/lib/docs-nav"
import { footer } from "@/lib/landing-content"

/** A footer link: muted, the text colour on hover, as the sidebar rows. */
const footerLink =
  "rounded-xs text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"

const columns = [
  {
    title: "Docs",
    links: [
      { title: "Introduction", href: "/docs" },
      { title: "Installation", href: "/docs/installation" },
      { title: "Theming", href: "/docs/theming" },
      { title: "CLI", href: "/docs/cli" },
    ],
  },
  {
    title: "Components",
    links: [
      { title: "Button", href: "/docs/components/button" },
      { title: "Dialog", href: "/docs/components/dialog" },
      { title: "Select", href: "/docs/components/select" },
      { title: "All components", href: "/docs/components" },
    ],
  },
  {
    title: "Resources",
    links: [
      { title: "Accessibility", href: "/docs/accessibility" },
      { title: "Playground", href: "/playground" },
      { title: "Paper", href: PAPER_URL },
      { title: "Elyx", href: "/docs/elyx" },
      { title: "llms.txt", href: "/llms.txt" },
    ],
  },
]

/** The home page's foot: what YolkUI is, who makes it, and links into the docs. */
export function SiteFooter() {
  return (
    // From lg a six-column grid, 24 apart: the name and line take three columns,
    // the three link columns one each.
    <footer className="mx-auto grid w-full max-w-300 gap-10 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-6 lg:gap-6">
      <div className="flex max-w-80 flex-col gap-3 lg:col-span-3">
        <p className="flex items-center gap-2 text-label text-foreground">
          <YolkMark className="size-6" />
          Yolk UI
        </p>
        <p className="text-body-sm leading-6 text-muted-foreground">{withCode(footer.text)}</p>
      </div>
      <nav aria-label="Footer" className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:col-span-3">
        {columns.map((column) => (
          <div key={column.title} className="flex flex-col gap-3">
            <h2 className="text-overline-mono text-muted-foreground">{column.title}</h2>
            <ul className="flex flex-col gap-2 text-body-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  {link.href.startsWith("/") && !link.href.endsWith(".txt") ? (
                    <Link href={link.href} className={footerLink}>
                      {link.title}
                    </Link>
                  ) : (
                    <a href={link.href} className={footerLink}>
                      {link.title}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </footer>
  )
}
