import { SiteHeader } from "@/components/docs/site-header"
import { DocsSidebarNav } from "@/components/docs/docs-nav-links"
import { pageBackground, siteTokens } from "@/components/docs/page-background"
import { cn } from "@/lib/utils"

/**
 * The docs shell, as the Paper "YolkUI — Docs shell" artboards: a 64px header, a
 * 240px sidebar from lg up, and the page (article + "On this page") beside it.
 * No lines between the parts; spacing separates them.
 */
export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className={cn("flex min-h-dvh flex-col", pageBackground, siteTokens)}>
      <SiteHeader />
      <div className="flex flex-1">
        {/* The sidebar's scroll box reaches up under the header (-mt-16, top-0), so its
            links pass under the header's blur fade as the article does, instead of
            being cut at the header's edge. pt-28 = header 64 + 48; scroll-pt-28 keeps
            a link focused by Tab from scrolling in under the header. */}
        <aside className="sticky top-0 -mt-16 hidden h-dvh w-60 shrink-0 scroll-pt-28 overflow-y-auto [scrollbar-width:none] px-3 pt-28 pb-6 lg:block [&::-webkit-scrollbar]:hidden">
          <DocsSidebarNav />
        </aside>
        {/* A long name with no spaces in a sentence (a constant, a prop with its value)
            breaks where the line ends; Firefox would let it widen the page on a phone. */}
        <main className="min-w-0 flex-1 wrap-break-word">{children}</main>
      </div>
    </div>
  )
}
