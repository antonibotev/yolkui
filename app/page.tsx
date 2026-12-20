import type { Metadata } from "next"
import Link from "next/link"
import { Code, Contrast, Keyboard, Languages, Package, Palette } from "lucide-react"
import { BaseUIMark, ElyxIcon, iconProps, PaperIcon, ReactMark, TailwindMark } from "@/components/docs/icons"
import { JsonLd } from "@/components/docs/json-ld"
import { LandingBoard } from "@/components/docs/landing-board"
import { pageBackground, siteTokens } from "@/components/docs/page-background"
import { withCode } from "@/components/docs/rich-text"
import { SiteFooter } from "@/components/docs/site-footer"
import { SiteHeader } from "@/components/docs/site-header"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ButtonLink } from "@/components/ui/button"
import { findDocsPage, SHARE_IMAGE, SITE_URL } from "@/lib/docs-nav"
import { components, faq, features, hero, landingMeta } from "@/lib/landing-content"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: { absolute: landingMeta.title },
  description: landingMeta.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: landingMeta.title,
    description: landingMeta.description,
    url: SITE_URL,
    siteName: "YolkUI",
    type: "website",
    locale: "en_US",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: landingMeta.title,
    description: landingMeta.description,
    site: "@Sinote",
    creator: "@Sinote",
    images: [SHARE_IMAGE],
  },
}

/** schema.org WebSite and Organization: the name search engines show for the site. */
const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: "YolkUI", url: SITE_URL, description: landingMeta.description },
    { "@type": "Organization", name: "YolkUI", url: SITE_URL, logo: `${SITE_URL}/icon.svg` },
  ],
}

const featureIcons = { keyboard: Keyboard, languages: Languages, contrast: Contrast, code: Code, package: Package, palette: Palette }

const madeWith = [
  { name: "Tailwind CSS", Mark: TailwindMark },
  { name: "React", Mark: ReactMark },
  { name: "Base UI", Mark: BaseUIMark },
  { name: "Paper", Mark: PaperIcon },
  { name: "Elyx", Mark: ElyxIcon },
]

/** A section's small mono label and its heading, as the sidebar's group titles and a page title. */
/** A section title in two lines, the second two steps paler (gray-500, past the muted text); the space between them keeps the heading's name whole. */
function SectionHeading({ id, overline, title }: { id: string; overline: string; title: readonly [string, string] }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-overline-mono text-muted-foreground">{overline}</p>
      <h2 id={id} className="text-h2 font-medium text-foreground sm:text-h1">
        <span className="block">{title[0]}</span> <span className="block text-gray-500">{title[1]}</span>
      </h2>
    </div>
  )
}

const cardLink =
  "flex flex-col gap-1 rounded-xl px-4 py-3 ring-1 ring-hairline outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring forced-colors:border forced-colors:border-[CanvasText]"

/** The home page: what YolkUI is, a preview built from it, what every component does, and where to go next. */
export default function HomePage() {
  const componentLinks = components.items.map((item) => {
    const page = findDocsPage(`/docs/components/${item.name}`)
    if (!page) throw new Error(`No docs page for ${item.name}`)
    return { ...item, title: page.title, href: page.href }
  })

  return (
    <div className={cn("flex min-h-dvh flex-col overflow-x-clip", pageBackground, siteTokens)}>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-300 min-w-0 flex-1 flex-col px-4 sm:px-6">
        <section aria-labelledby="hero" className="flex flex-col items-center pt-16 pb-16 text-center sm:pt-24">
          <ul aria-label="Made with" className="flex items-center gap-7 pb-9 text-gray-400 dark:text-gray-500">
            {madeWith.map(({ name, Mark }) => (
              <li key={name} className="flex">
                <Mark className="h-6 w-auto" aria-hidden={false} role="img" aria-label={name} />
              </li>
            ))}
          </ul>
          <h1 id="hero" className="max-w-160 text-h1 font-medium text-balance text-foreground sm:text-display">
            {hero.title}
          </h1>
          <p className="max-w-140 pt-5 text-body text-muted-foreground">{withCode(hero.lead)}</p>
          <div className="flex flex-wrap justify-center gap-3 pt-8">
            <ButtonLink render={<Link href="/docs/installation" />}>Installation</ButtonLink>
            <ButtonLink render={<Link href="/docs/components" />} variant="soft">
              All components
            </ButtonLink>
          </div>
        </section>

        {/* The preview is wider than the 1200 column: 1440, or the whole window. */}
        <section aria-label="Preview" className="mx-[calc(50%_-_min(50vw,720px))] pb-24 lg:pb-30">
          <LandingBoard />
        </section>

        <section aria-labelledby="accessibility" className="flex flex-col gap-14 pb-24 lg:pb-30">
          <SectionHeading id="accessibility" overline={features.overline} title={features.title} />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.items.map((item) => {
              const Icon = featureIcons[item.icon]
              return (
                <li key={item.title} className="flex flex-col gap-2">
                  <Icon {...iconProps} className="text-foreground" />
                  <h3 className="pt-2 text-h5 font-medium text-foreground">{item.title}</h3>
                  <p className="text-body-sm leading-6 text-muted-foreground">{withCode(item.text)}</p>
                </li>
              )
            })}
          </ul>
        </section>

        <section aria-labelledby="components" className="flex flex-col gap-10 pb-24 lg:pb-30">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading id="components" overline={components.overline} title={components.title} />
            <ButtonLink render={<Link href="/docs/components" />} variant="ghost" size="sm" shape="pill">
              {components.all}
            </ButtonLink>
          </div>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {componentLinks.map((item) => (
              <li key={item.href} className="flex">
                <Link href={item.href} className={cn(cardLink, "flex-1")}>
                  <span className="text-label text-foreground">{item.title}</span>
                  <span className="text-body-sm text-muted-foreground">{item.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Two columns 24 apart, as the grids above: the heading in the first, the questions in the second. */}
        <section aria-labelledby="questions" className="grid gap-10 pb-24 lg:grid-cols-2 lg:gap-6 lg:pb-30">
          <div className="min-w-0">
            <SectionHeading id="questions" overline={faq.overline} title={faq.title} />
          </div>
          <Accordion defaultValue={[faq.items[0].question]} className="min-w-0">
            {faq.items.map((item) => (
              <AccordionItem key={item.question} value={item.question}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent className="leading-6 text-muted-foreground">{withCode(item.answer)}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </main>
      <SiteFooter />
      <JsonLd data={siteJsonLd} />
    </div>
  )
}
