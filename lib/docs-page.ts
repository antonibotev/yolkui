import { readFileSync } from "node:fs"
import path from "node:path"
import { CLI, type ComponentContent, componentContent, type DocsSectionContent, guideContent } from "@/lib/docs-content"
import { componentGlyphs, shadowGroups } from "@/lib/docs-foundations"
import { allDocsPages, SITE_URL } from "@/lib/docs-nav"
import { themeCss, themeGroups } from "@/lib/docs-theme"
import { buildItem } from "@/lib/registry"

/** What the Manual tab lists: the npm packages and the files to copy. */
export interface ManualFiles {
  dependencies: string[]
  files: { path: string }[]
}

export /**
 * A component page's sections, by role. A section with a live example is an
 * example; one without (setup, a note on routers or search engines) belongs to
 * Usage, under its own heading; `usage` is Usage's own text.
 */
function splitSections(sections: DocsSectionContent[]) {
  const by = (id: string) => sections.find((section) => section.id === id)
  const fixed = ["usage", "api", "accessibility"]
  return {
    usage: by("usage"),
    notes: sections.filter((section) => !fixed.includes(section.id) && !section.example),
    api: by("api"),
    accessibility: by("accessibility"),
    examples: sections.filter((section) => !fixed.includes(section.id) && section.example),
  }
}

export /** The page as Markdown, for Copy page: every section, with each example's code. */
function pageMarkdown(page: { title: string; description: string; href: string }, content: ComponentContent, manual: ManualFiles) {
  const name = page.href.split("/").pop()!
  const fence = (code: string, lang = "tsx") => `\`\`\`${lang}\n${code}\n\`\`\``
  const exampleCode = (example: string) =>
    readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "components/examples", `${example}.tsx`), "utf8").trim()
  const parts = splitSections(content.sections)
  const body = (section: DocsSectionContent) =>
    [
      section.text,
      ...(section.points ?? []).map((point) => `- ${point}`),
      ...[section.code ?? []].flat().map((code) => fence(code)),
      section.example ? fence(exampleCode(section.example)) : "",
    ]
      .filter(Boolean)
      .join("\n\n")
  const table = (head: string[], rows: string[][]) =>
    [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((row) => `| ${row.join(" | ")} |`)].join("\n")
  const out = [
    `# ${page.title}`,
    page.description,
    fence(exampleCode(content.demo)),
    "## Installation",
    fence(`${CLI} add ${name}`, "bash"),
    manual.dependencies.length ? `Manual: install ${manual.dependencies.join(", ")}, then copy ${manual.files.map((f) => f.path).join(", ")}.` : "",
  ]
  if (content.usage || parts.usage || parts.notes.length) {
    out.push("## Usage", content.usage?.when ?? "", parts.usage ? body(parts.usage) : "", content.usage ? fence(content.usage.code) : "")
    for (const section of parts.notes) out.push(`### ${section.title}`, body(section))
  }
  if (content.composition) out.push("## Composition", fence(content.composition, "text"))
  if (parts.examples.length) {
    out.push("## Examples")
    for (const section of parts.examples) out.push(`### ${section.title}`, body(section))
  }
  if (parts.api) out.push("## API Reference", parts.api.text, parts.api.table ? table(parts.api.table.head, parts.api.table.rows) : "")
  if (parts.accessibility) {
    out.push("## Accessibility", body(parts.accessibility))
    if (content.keyboard?.length) out.push("### Keyboard", table(["Key", "What it does"], content.keyboard))
  }
  return absolute(out.filter(Boolean).join("\n\n")) + "\n"
}

/** A site path as a full URL, for Markdown read away from the site. */
const absolute = (text: string) => text.replace(/\]\(\//g, `](${SITE_URL}/`)

/** A guide page (Introduction, Installation, Theming…) as Markdown, for Copy page and llms-full.txt. */
export function guideMarkdown(page: { title: string; description: string }, sections: DocsSectionContent[]) {
  const fence = (code: string, lang = "tsx") => `\`\`\`${lang}\n${code}\n\`\`\``
  const table = (head: string[], rows: string[][]) =>
    [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((row) => `| ${row.join(" | ")} |`)].join("\n")
  const out = [`# ${page.title}`, page.description]
  for (const section of sections) {
    out.push(`## ${section.title}`, section.text ?? "")
    for (const point of section.points ?? []) out.push(`- ${point}`)
    if (section.table) out.push(table(section.table.head, section.table.rows))
    if (section.shell) out.push(fence(section.shell, "bash"))
    for (const code of [section.code ?? []].flat()) out.push(fence(code))
    if (section.example) {
      out.push(fence(readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "components/examples", `${section.example}.tsx`), "utf8").trim()))
    }
    for (const { question, answer } of section.faq ?? []) out.push(`### ${question}`, answer)
    if (section.block === "theme-colors") {
      out.push(
        table(
          ["Token", "Text on it", "Used for"],
          themeGroups.flatMap((group) => group.tokens.map((t) => [`\`${t.token}\``, t.foreground ? `\`${t.foreground}\`` : "", t.use])),
        ),
      )
    }
    if (section.block === "theme-css") out.push(fence(themeCss(), "css"))
    if (section.block === "utils") out.push(fence(buildItem("utils").files?.[0]?.content ?? "", "ts"))
    if (section.block === "shadows") {
      out.push(table(["Token", "Used by"], shadowGroups.flatMap((group) => group.rows.map((r) => [`\`${r.token}\``, r.use]))))
    }
    if (section.block === "glyphs") {
      out.push(table(["Lucide name", "Used by"], componentGlyphs.map((g) => [`\`${g.lucide}\``, g.use])))
    }
  }
  return absolute(out.filter(Boolean).join("\n\n")) + "\n"
}

/** What the Manual tab lists for a component, for Markdown away from the page. */
export function manualFiles(name: string): ManualFiles {
  try {
    const item = buildItem(name)
    return { dependencies: item.dependencies ?? [], files: (item.files ?? []).map((file) => ({ path: file.path })) }
  } catch {
    return { dependencies: [], files: [] }
  }
}

/** Every component page, in the sidebar's (alphabetical) order. */
export const componentPages = () => allDocsPages.filter((page) => page.href.startsWith("/docs/components/") && !page.hidden)

/** The All components page as Markdown: each component with its one line. */
export function componentsMarkdown(page: { title: string; description: string }) {
  const list = componentPages().map((c) => `- [${c.title}](${SITE_URL}${c.href}): ${c.description}`)
  return [`# ${page.title}`, page.description, list.join("\n")].join("\n\n") + "\n"
}

/** Any docs page as Markdown, the same text Copy page gives: for llms-full.txt, `<page>.md` and `Accept: text/markdown`. */
export function docsMarkdown(page: { title: string; description: string; href: string }) {
  const name = page.href.split("/").pop()!
  const component = page.href.startsWith("/docs/components/") ? componentContent[name] : undefined
  if (component) return pageMarkdown(page, component, manualFiles(name))
  if (page.href === "/docs/components") return componentsMarkdown(page)
  const guide = guideContent[page.href]
  return guide ? guideMarkdown(page, guide) : null
}
