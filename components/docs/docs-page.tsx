import Link from "next/link"
import { cn } from "@/lib/utils"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { DocsToc, DocsTocMobile, type TocItem } from "@/components/docs/docs-toc"
import { iconProps } from "@/components/docs/icons"

interface PagerLink {
  title: string
  href: string
}

interface DocsPageProps {
  title: string
  /** Beside the title: the Copy page button. */
  actions?: React.ReactNode
  /** The pages before and after this one, at the foot of the page. */
  pager?: { prev?: PagerLink; next?: PagerLink }
  description: string
  toc: TocItem[]
  children: React.ReactNode
}

/** Title and lead, the sections, and "On this page" beside them. */
export function DocsPage({ title, actions, pager, description, toc, children }: DocsPageProps) {
  return (
    <>
      <DocsTocMobile items={toc} />
      {/* "On this page" sits at the end edge, in line with the header's last icon
          (px-6); the article centres in the space between the sidebar and it. */}
      {/* Below xl, with "On this page" above it, the title sits 24 under that row. */}
      <div className={cn("flex gap-12 px-4 pt-12 pb-16 sm:px-12 xl:pe-6", toc.length > 0 && "max-xl:pt-6")}>
        <div className="flex min-w-0 flex-1 justify-center">
          <article className="flex w-full max-w-180 min-w-0 flex-col gap-10">
            <header className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <h1 className="text-h2 font-medium text-foreground sm:text-h1">{title}</h1>
                {actions ? <div className="pt-1 sm:pt-1.5">{actions}</div> : null}
              </div>
              <p className="text-body-sm leading-6 text-muted-foreground">{description}</p>
            </header>
            {children}
            {pager ? <Pager {...pager} /> : null}
          </article>
        </div>
        {/* As the sidebar: the scroll box reaches up under the header (-mt-28 back over
            the header and this row's pt-12, top-0), so a long list passes under the
            header's blur instead of being cut at its edge; pt-28 puts "On this page"
            on the 112 line. -mx-1 px-1 keeps a focused link's outline inside the box. It hugs
            its list (self-start, max-h-dvh), so only a list taller than the window scrolls. */}
        <aside className="sticky top-0 -mx-1 -mt-28 hidden max-h-dvh w-52 shrink-0 self-start scroll-pt-28 overflow-y-auto overscroll-contain [scrollbar-width:none] px-1 pt-28 pb-6 xl:block [&::-webkit-scrollbar]:hidden">
          <DocsToc items={toc} />
        </aside>
      </div>
    </>
  )
}

/** Previous and next page, at the foot of the article. */
function Pager({ prev, next }: { prev?: PagerLink; next?: PagerLink }) {
  const link = "flex flex-col gap-1 rounded-xl px-4 py-3 ring-1 ring-hairline outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
  return (
    <nav aria-label="Previous and next page" className="grid grid-cols-2 gap-6 pt-10">
      {prev ? (
        <Link href={prev.href} className={link}>
          <span className="flex items-center gap-1 text-body-sm text-muted-foreground"><ArrowLeft {...iconProps} className="rtl:-scale-x-100" />Previous</span>
          <span className="text-label text-foreground">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next.href} className={`${link} items-end text-end`}>
          <span className="flex items-center gap-1 text-body-sm text-muted-foreground">Next<ArrowRight {...iconProps} className="rtl:-scale-x-100" /></span>
          <span className="text-label text-foreground">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  )
}

/** A section with a heading the "On this page" list links to; level 3 for an example under Examples. */
export function DocsSection({ id, title, level = 2, children }: { id: string; title: string; level?: 2 | 3; children: React.ReactNode }) {
  const Heading = level === 3 ? "h3" : "h2"
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <Heading id={id} className={level === 3 ? "scroll-mt-20 text-h5 font-medium text-foreground" : "scroll-mt-20 text-h3 font-medium text-foreground"}>
        {title}
      </Heading>
      {children}
    </section>
  )
}
