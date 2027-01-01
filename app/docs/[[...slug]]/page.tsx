import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Code } from "@/components/docs/code"
import { CopyPage } from "@/components/docs/copy-page"
import { ElyxIcon, PaperIcon } from "@/components/docs/icons"
import { Button, ButtonLink } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { DocsPage, DocsSection } from "@/components/docs/docs-page"
import type { TocItem } from "@/components/docs/docs-toc"
import { Example } from "@/components/docs/example"
import { GlyphTable, ShadowTables } from "@/components/docs/foundation-tables"
import { InlineCode } from "@/components/docs/inline-code"
import { KeyboardKeys } from "@/components/docs/keyboard-keys"
import { textLink, withCode } from "@/components/docs/rich-text"
import { authorJsonLd, faqJsonLd, JsonLd } from "@/components/docs/json-ld"
import { InstallTabs, type ManualInstall, ShellTabs } from "@/components/docs/install-tabs"
import { TokenTables } from "@/components/docs/token-table"
import { CLI, componentContent, type DocsSectionContent, guideContent } from "@/lib/docs-content"
import { highlight } from "@/lib/docs-highlight"
import { themeCss } from "@/lib/docs-theme"
import { cliCommand, installCommand, managers, shellCommand } from "@/lib/docs-install"
import { buildItem } from "@/lib/registry"
import { componentPages, componentsMarkdown, guideMarkdown, pageMarkdown, splitSections } from "@/lib/docs-page"
import { allDocsPages, type DocsPage as DocsNavPage, docsPageDescription, docsPageTitle, findDocsPage, PAPER_OPEN, SHARE_IMAGE, SITE_URL } from "@/lib/docs-nav"
import { cn } from "@/lib/utils"

/**
 * Every docs page from the nav config, built at build time. A component page shows
 * its hero example, Installation, then its sections from lib/docs-content.ts.
 */
export function generateStaticParams() {
  return allDocsPages.map((page) => ({ slug: page.href.split("/").slice(2) }))
}

export const dynamicParams = false

/** The pages before and after, in the sidebar's order: guides first, then components. */
function pagerFor(href: string) {
  const pages = allDocsPages.filter((p) => !p.hidden)
  const index = pages.findIndex((p) => p.href === href)
  return { prev: pages[index - 1], next: pages[index + 1] }
}

function hrefFor(slug: string[] | undefined) {
  return ["/docs", ...(slug ?? [])].join("/")
}

export async function generateMetadata({ params }: PageProps<"/docs/[[...slug]]">): Promise<Metadata> {
  const page = findDocsPage(hrefFor((await params).slug))
  if (!page) return {}
  const title = docsPageTitle(page)
  const description = docsPageDescription(page)
  return {
    title,
    description,
    alternates: { canonical: page.href },
    openGraph: {
      title,
      description,
      url: SITE_URL + page.href,
      siteName: "YolkUI",
      type: "website",
      locale: "en_US",
      images: [SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, site: "@Sinote", creator: "@Sinote", images: [SHARE_IMAGE] },
  }
}

export default async function Page({ params }: PageProps<"/docs/[[...slug]]">) {
  const { slug } = await params
  const page = findDocsPage(hrefFor(slug))
  if (!page) notFound()

  const isComponent = page.href.startsWith("/docs/components/")

  if (!isComponent) {
    const guide = guideContent[page.href]
    const isHub = page.href === "/docs/components"
    return (
      <DocsPage
        title={page.title}
        description={page.description}
        toc={guide?.map(({ id, title }) => ({ id, title })) ?? []}
        pager={pagerFor(page.href)}
        actions={
          isHub ? (
            <CopyPage markdown={componentsMarkdown(page)} />
          ) : guide ? (
            <div className="flex items-center gap-2">
              <PaperButton page={page} />
              <ElyxButton page={page} />
              <CopyPage markdown={guideMarkdown(page, guide)} />
            </div>
          ) : null
        }
      >
        {page.href === "/docs" ? <JsonLd data={authorJsonLd} /> : null}
        {isHub ? (
          <ComponentList />
        ) : guide ? (
          <Sections sections={guide} />
        ) : (
          <p className="text-body-sm leading-6 text-muted-foreground">This page is being written.</p>
        )}
      </DocsPage>
    )
  }

  const name = page.href.split("/").pop()!
  const content = componentContent[name]
  const parts = splitSections(content?.sections ?? [])
  const manual = manualInstall(name)
  const pager = pagerFor(page.href)

  const toc: TocItem[] = [
    { id: "installation", title: "Installation" },
    ...(content?.usage || parts.usage || parts.notes.length
      ? [{ id: "usage", title: "Usage" }, ...parts.notes.map(({ id, title }) => ({ id, title, level: 3 as const }))]
      : []),
    ...(content?.composition ? [{ id: "composition", title: "Composition" }] : []),
    ...(parts.examples.length
      ? [
          { id: "examples", title: "Examples" },
          ...parts.examples.map(({ id, title }) => ({ id, title, level: 3 as const })),
        ]
      : []),
    ...(parts.api ? [{ id: "api", title: "API Reference" }] : []),
    ...(parts.accessibility ? [{ id: "accessibility", title: "Accessibility" }] : []),
  ]

  return (
    <DocsPage
      title={page.title}
      description={page.description}
      toc={toc}
      pager={pager}
      actions={
        content ? (
          <div className="flex items-center gap-2">
            <PaperButton page={page} />
            <ElyxButton page={page} />
            <CopyPage markdown={pageMarkdown(page, content, manual)} />
          </div>
        ) : null
      }
    >
      {content ? <Example name={content.demo} /> : null}
      <DocsSection id="installation" title="Installation">
        <InstallTabs name={name} cli={CLI} manual={manual} html={await installHtml(name, manual)} />
      </DocsSection>
      {content?.usage || parts.usage || parts.notes.length ? (
        <DocsSection id="usage" title="Usage">
          {content?.usage ? <p className="text-body-sm leading-6 text-muted-foreground">{withCode(content.usage.when)}</p> : null}
          {parts.usage ? <SectionBody section={parts.usage} /> : null}
          {content?.usage ? <Code code={content.usage.code} /> : null}
          {parts.notes.map((section) => (
            <DocsSection key={section.id} id={section.id} title={section.title} level={3}>
              <SectionBody section={section} />
            </DocsSection>
          ))}
        </DocsSection>
      ) : null}
      {content?.composition ? (
        <DocsSection id="composition" title="Composition">
          <Code code={content.composition} lang="text" lineNumbers={false} />
        </DocsSection>
      ) : null}
      {parts.examples.length ? (
        <DocsSection id="examples" title="Examples">
          <div className="flex flex-col gap-10">
            {parts.examples.map((section) => (
              <DocsSection key={section.id} id={section.id} title={section.title} level={3}>
                <SectionBody section={section} />
              </DocsSection>
            ))}
          </div>
        </DocsSection>
      ) : null}
      {parts.api ? (
        <DocsSection id="api" title="API Reference">
          <p className="text-body-sm leading-6 text-muted-foreground">{withCode(parts.api.text)}</p>
          {parts.api.table ? <ApiTables {...parts.api.table} /> : null}
        </DocsSection>
      ) : null}
      {parts.accessibility ? (
        <DocsSection id="accessibility" title="Accessibility">
          <SectionBody section={parts.accessibility} />
          {content?.keyboard?.length ? (
            <div className="flex flex-col gap-3">
              <h3 className="text-h6 font-medium text-foreground">Keyboard</h3>
              <DocsTable head={["Key", "What it does"]} rows={content.keyboard} keys />
            </div>
          ) : null}
        </DocsSection>
      ) : null}
    </DocsPage>
  )
}

/** The page's design in the Paper file, beside Copy page: an inactive button until the file is shared. */
function PaperButton({ page }: { page: DocsNavPage }) {
  if (!page.paper) return null
  return !PAPER_OPEN ? (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            disabled
            variant="secondary"
            size="icon-sm"
            shape="pill"
            className="shrink-0"
            aria-label={`Open ${page.title} in Paper`}
          />
        }
      >
        <PaperIcon />
      </TooltipTrigger>
      <TooltipContent>Paper is coming soon</TooltipContent>
    </Tooltip>
  ) : (
    <Tooltip type="label">
      <TooltipTrigger
        render={
          <ButtonLink
            href={page.paper}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            size="icon-sm"
            shape="pill"
            className="shrink-0"
          />
        }
      >
        <PaperIcon />
      </TooltipTrigger>
      <TooltipContent>Open {page.title} in Paper</TooltipContent>
    </Tooltip>
  )
}

/** The component's board in Elyx, beside its design in Paper. */
function ElyxButton({ page }: { page: DocsNavPage }) {
  if (!page.elyx) return null
  return (
    <Tooltip type="label">
      <TooltipTrigger
        render={
          <ButtonLink
            href={page.elyx}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            size="icon-sm"
            shape="pill"
            className="shrink-0"
          />
        }
      >
        <ElyxIcon />
      </TooltipTrigger>
      <TooltipContent>Open {page.title} in Elyx</TooltipContent>
    </Tooltip>
  )
}

/** What the Manual tab needs: the file, its npm packages and the YolkUI items it builds on. */
function manualInstall(name: string): ManualInstall {
  try {
    const item = buildItem(name)
    return {
      dependencies: item.dependencies ?? [],
      needs: (item.registryDependencies ?? []).map((url) => url.split("/").pop()!.replace(/\.json$/, "")),
      files: (item.files ?? []).map((file) => ({ path: file.path, content: file.content ?? "" })),
    }
  } catch {
    return { dependencies: [], needs: [], files: [] }
  }
}

/** Every command and file the Installation tabs can show, coloured, by its text. */
async function installHtml(name: string, manual: ManualInstall) {
  const commands = managers.flatMap((m) => [
    cliCommand(m.id, CLI, name),
    ...(manual.dependencies.length ? [installCommand(m.id, manual.dependencies)] : []),
  ])
  const entries = await Promise.all([
    ...commands.map(async (code) => [code, await highlight(code, "shellscript")] as const),
    ...manual.files.map(async (file) => [file.content, await highlight(file.content, "tsx")] as const),
  ])
  return Object.fromEntries(entries)
}

/**
 * The API Reference: one table per part when the rows say which part ("On"), as
 * Base UI's docs; otherwise one table.
 */
function ApiTables({ head, rows }: { head: string[]; rows: string[][] }) {
  const on = head.indexOf("On")
  if (on === -1) return <DocsTable head={head} rows={rows} />
  const partOf = (row: string[]) => row[on].replace(/`/g, "").trim()
  const parts = [...new Set(rows.map(partOf))]
  const without = (row: string[]) => row.filter((_, i) => i !== on)
  return (
    <div className="flex flex-col gap-6">
      {parts.map((part) => (
        <div key={part} className="flex flex-col gap-3">
          <h3 className="text-body">
            {part === "—" ? <span className="font-medium text-foreground">Functions</span> : <InlineCode>{part}</InlineCode>}
          </h3>
          <DocsTable head={without(head)} rows={rows.filter((row) => partOf(row) === part).map(without)} />
        </div>
      ))}
    </div>
  )
}

/** A section's text, points, table, code and example, in that order; text and points take withCode's marks. */
function SectionBody({ section }: { section: DocsSectionContent }) {
  return (
    <>
      <p className="text-body-sm leading-6 text-muted-foreground">{withCode(section.text)}</p>
      {section.points ? (
        <ul className="flex list-disc flex-col gap-2 ps-5 text-body-sm leading-6 text-muted-foreground">
          {section.points.map((point) => (
            <li key={point}>{withCode(point)}</li>
          ))}
        </ul>
      ) : null}
      {section.table ? <DocsTable {...section.table} /> : null}
      {[section.code ?? []].flat().map((code) => (
        <Code key={code} code={code} />
      ))}
      {section.example ? <Example name={section.example} /> : null}
    </>
  )
}

/** Every component as a plain link, in alphabetical columns (down, then across). */
function ComponentList() {
  return (
    <ul className="columns-2 gap-6 text-body-sm sm:columns-4">
      {componentPages().map((card) => (
        <li key={card.href} className="mb-3 break-inside-avoid">
          <Link href={card.href} className={textLink}>
            {card.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** lib/utils.ts as the registry ships it, for the manual setup. */
function utilsFile() {
  return buildItem("utils").files?.[0]?.content ?? ""
}

/** Each guide command in every package manager's words, coloured, by its text. */
async function shellHtml(sections: DocsSectionContent[]) {
  const commands = sections.flatMap((s) => (s.shell ? managers.map((m) => shellCommand(m.id, s.shell!)) : []))
  return Object.fromEntries(await Promise.all(commands.map(async (code) => [code, await highlight(code, "shellscript")] as const)))
}

async function Sections({ sections }: { sections: DocsSectionContent[] }) {
  const html = await shellHtml(sections)
  return sections.map((section) => (
    <DocsSection key={section.id} id={section.id} title={section.title}>
      {section.text ? (
        <p className="text-body-sm leading-6 text-muted-foreground">{withCode(section.text)}</p>
      ) : null}
      {section.points ? (
        <ul className="flex list-disc flex-col gap-2 ps-5 text-body-sm leading-6 text-muted-foreground">
          {section.points.map((point) => (
            <li key={point}>{withCode(point)}</li>
          ))}
        </ul>
      ) : null}
      {section.table ? <DocsTable {...section.table} /> : null}
      {section.shell ? <ShellTabs shell={section.shell} html={html} /> : null}
      {[section.code ?? []].flat().map((code) => (
        <Code key={code} code={code} />
      ))}
      {section.example ? <Example name={section.example} /> : null}
      {section.faq ? (
        <div className="flex flex-col gap-6">
          {section.faq.map(({ question, answer }) => (
            <div key={question} className="flex flex-col gap-2">
              <h3 className="text-h6 font-medium text-foreground">{question}</h3>
              <p className="text-body-sm leading-6 text-muted-foreground">{withCode(answer)}</p>
            </div>
          ))}
          <JsonLd data={faqJsonLd(section.faq)} />
        </div>
      ) : null}
      {section.block === "theme-colors" ? <TokenTables /> : null}
      {section.block === "theme-css" ? <Code code={themeCss()} lang="css" title="app/globals.css" /> : null}
      {section.block === "utils" ? <Code code={utilsFile()} lang="tsx" title="lib/utils.ts" /> : null}
      {section.block === "shadows" ? <ShadowTables /> : null}
      {section.block === "glyphs" ? <GlyphTable /> : null}
    </DocsSection>
  ))
}

/**
 * An API table: prop, values, default. It scrolls sideways inside its own box on a
 * narrow screen, never the page (the 320px rule).
 */
function DocsTable({ head, rows, keys = false }: { head: string[]; rows: string[][]; keys?: boolean }) {
  const code = (text: string, key?: number) => (
    <InlineCode key={key}>
      {text}
    </InlineCode>
  )
  // The first column is code, or keys in a Keyboard table; elsewhere `backticks` mark the code parts.
  const cell = (text: string, first: boolean) =>
    first ? keys ? <KeyboardKeys text={text} /> : code(text) : text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? code(part, i) : part))
  return (
    <div className="overflow-x-auto rounded-xl bg-(--docs-panel) ring-1 ring-hairline">
      <table className="w-full min-w-120 border-collapse text-start text-body-sm">
        <thead>
          <tr className="border-b border-border">
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-2.5 text-start font-medium text-foreground">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("|")} className="border-b border-border last:border-b-0">
              {row.map((text, i) => (
                <td key={i} className={cn("px-4 py-2.5 align-top leading-6 text-muted-foreground", i === 0 && "whitespace-nowrap")}>
                  {cell(text, i === 0)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
