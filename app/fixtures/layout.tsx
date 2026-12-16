import type { Metadata } from "next"
import { notFound } from "next/navigation"

// Pages the browser tests open for behaviour no docs example shows. Built only when
// YOLKUI_FIXTURES=1 (Playwright's server sets it); everywhere else they are a 404.
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function FixturesLayout({ children }: LayoutProps<"/fixtures">) {
  if (process.env.YOLKUI_FIXTURES !== "1") notFound()
  return <main className="mx-auto w-full max-w-md p-8">{children}</main>
}
