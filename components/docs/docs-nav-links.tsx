"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ButtonLink } from "@/components/ui/button"
import { docsGroups, docsTopNav } from "@/lib/docs-nav"
import { cn } from "@/lib/utils"

/** The header links: ghost pill buttons, the current section filled with --accent. */
export function DocsTopNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Main" className="flex items-center gap-3">
      {docsTopNav.map((item) => {
        const current = item.match(pathname)
        return (
          <ButtonLink
            key={item.href}
            render={<Link href={item.href} />}
            variant="ghost"
            size="sm"
            shape="pill"
            aria-current={current ? "page" : undefined}
            className={cn(current && "bg-accent text-foreground")}
          >
            {item.title}
          </ButtonLink>
        )
      })}
    </nav>
  )
}

/**
 * The sidebar groups. A row is a plain link: muted at rest, foreground on hover, the
 * current page filled with --accent. `onNavigate` lets the phone menu close itself.
 */
export function DocsSidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Docs" className="flex flex-col gap-10">
      {docsGroups.map((group) => (
        <div key={group.title} className="flex flex-col gap-1">
          <h2 className="px-3 pb-3 text-overline-mono text-muted-foreground">{group.title}</h2>
          <ul className="flex flex-col gap-1">
            {group.pages.filter((page) => !page.hidden).map((page) => {
              const current = pathname === page.href
              return (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    onClick={onNavigate}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "block rounded-full px-3 py-1.5 text-body-sm text-muted-foreground",
                      "transition-[color,background-color] hover:text-foreground",
                      "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
                      "aria-[current=page]:bg-accent aria-[current=page]:text-foreground",
                      "forced-colors:aria-[current=page]:border forced-colors:aria-[current=page]:border-[Highlight]",
                    )}
                  >
                    {page.title}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
