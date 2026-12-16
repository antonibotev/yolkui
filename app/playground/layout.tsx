import { SiteHeader } from "@/components/docs/site-header"
import { pageBackground, siteTokens } from "@/components/docs/page-background"
import { cn } from "@/lib/utils"

/** The docs shell without the sidebar: the header, then the page with "On this page" beside it. */
export default function PlaygroundLayout({ children }: LayoutProps<"/playground">) {
  return (
    <div className={cn("flex min-h-dvh flex-col", pageBackground, siteTokens)}>
      <SiteHeader />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  )
}
