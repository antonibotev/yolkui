/**
 * Docs search: what the index holds, how a query picks and orders results, and
 * where a match sits in a title. Site-only and free of the docs text itself, so
 * the header's code stays small; the index comes from /search-index.json.
 */

export interface SearchPage {
  kind: "page"
  /** The sidebar group: Getting started, Foundations or Components. */
  group: string
  title: string
  href: string
  description: string
}

export interface SearchSection {
  kind: "section"
  /** The title of the page the section is on. */
  page: string
  title: string
  href: string
}

export type SearchEntry = SearchPage | SearchSection

export interface SearchIndex {
  pages: SearchPage[]
  sections: SearchSection[]
}

// A type, not an interface, so it fits Base UI's group shape (which has an index signature).
export type SearchGroup = {
  label: string
  items: SearchEntry[]
}

/** The heading of the group of sections, after the page groups. */
export const SECTIONS_LABEL = "On the pages"
export const RECENT_LABEL = "Recent"
/** What shows under Recent before someone types a query. */
export const START_GROUP = "Getting started"

const MAX_PAGES = 8
const MAX_SECTIONS = 8

function normalize(text: string) {
  return text.trim().toLowerCase()
}

/** 0 for a match at the start, 1 at the start of a word, 2 anywhere else; -1 for none. */
function rank(text: string, query: string) {
  const at = text.toLowerCase().indexOf(query)
  if (at === -1) return -1
  if (at === 0) return 0
  return /[\s\-/(]/.test(text[at - 1]) ? 1 : 2
}

/**
 * The results for a query, in groups: pages whose title holds it, in the sidebar's
 * group order, then sections whose title or page title holds it. A section that
 * matches by its own title comes before one that matches only by its page.
 */
export function searchDocs(index: SearchIndex, rawQuery: string): SearchGroup[] {
  const query = normalize(rawQuery)
  if (!query) return []

  const pages = index.pages
    .map((page, order) => ({ page, order, score: rank(page.title, query) }))
    .filter((hit) => hit.score !== -1)
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .slice(0, MAX_PAGES)
    .map((hit) => hit.page)

  const groups: SearchGroup[] = []
  for (const page of pages) {
    const group = groups.find((g) => g.label === page.group)
    if (group) group.items.push(page)
    else groups.push({ label: page.group, items: [page] })
  }
  // Groups in the sidebar's order, whatever order their best match had.
  const groupOrder = [...new Set(index.pages.map((page) => page.group))]
  groups.sort((a, b) => groupOrder.indexOf(a.label) - groupOrder.indexOf(b.label))

  const sections = index.sections
    .map((section, order) => {
      const own = rank(section.title, query)
      const byPage = rank(section.page, query)
      // Its own title first (0 to 2), then its page's title (3 to 5).
      const score = own !== -1 ? own : byPage !== -1 ? 3 + byPage : -1
      return { section, order, score }
    })
    .filter((hit) => hit.score !== -1)
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .slice(0, MAX_SECTIONS)
    .map((hit) => hit.section)

  if (sections.length) groups.push({ label: SECTIONS_LABEL, items: sections })
  return groups
}

/**
 * The text cut around the first match, for a <mark>: [before, match, after].
 * No match gives the whole text as `before`.
 */
export function splitMatch(text: string, rawQuery: string): [string, string, string] {
  const query = normalize(rawQuery)
  const at = query ? text.toLowerCase().indexOf(query) : -1
  if (at === -1) return [text, "", ""]
  return [text.slice(0, at), text.slice(at, at + query.length), text.slice(at + query.length)]
}

/** The key Recent keeps an entry under. */
export function entryKey(entry: SearchEntry) {
  return entry.href
}
