import { componentContent, guideContent } from "@/lib/docs-content"
import { splitSections } from "@/lib/docs-page"
import { docsGroups } from "@/lib/docs-nav"
import type { SearchIndex } from "@/lib/docs-search"

/**
 * Every page in the sidebar and the sections a reader can jump to: a guide's
 * sections, and a component page's notes and examples (not Usage, API Reference or
 * Accessibility, which every component page has). Server-only: it reads the docs text.
 */
export function buildSearchIndex(): SearchIndex {
  const index: SearchIndex = { pages: [], sections: [] }
  for (const group of docsGroups) {
    for (const page of group.pages) {
      if (page.hidden) continue
      index.pages.push({ kind: "page", group: group.title, title: page.title, href: page.href, description: page.description })
      const name = page.href.split("/").pop()!
      const component = page.href.startsWith("/docs/components/") ? componentContent[name] : undefined
      const sections = component
        ? (({ notes, examples }) => [...notes, ...examples])(splitSections(component.sections))
        : (guideContent[page.href] ?? [])
      for (const section of sections) {
        index.sections.push({ kind: "section", page: page.title, title: section.title, href: `${page.href}#${section.id}` })
      }
    }
  }
  return index
}
