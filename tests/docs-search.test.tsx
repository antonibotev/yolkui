import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { buildSearchIndex } from "@/lib/docs-search-index"
import { RECENT_LABEL, SECTIONS_LABEL, searchDocs, splitMatch, START_GROUP } from "@/lib/docs-search"
import { allDocsPages } from "@/lib/docs-nav"
import { expectNoA11yViolations } from "./a11y"

// The docs search: the index holds every page and its sections, a query picks and
// orders them as the Paper boards draw, and the dialog works from the keyboard.

const push = vi.fn()
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }), usePathname: () => "/docs/installation" }))

const index = buildSearchIndex()

describe("search index", () => {
  it("holds every page in the sidebar, once, with its group", () => {
    const visible = allDocsPages.filter((page) => !page.hidden).map((page) => page.href)
    expect(index.pages.map((page) => page.href)).toEqual(visible)
    expect(new Set(index.pages.map((page) => page.group))).toEqual(new Set(["Getting started", "Foundations", "Components"]))
  })

  it("holds a component page's examples but not its API Reference or Accessibility", () => {
    const button = index.sections.filter((section) => section.page === "Button").map((section) => section.title)
    expect(button).toContain("Icons")
    expect(button).not.toContain("API")
    expect(button).not.toContain("Accessibility")
  })

  it("points each section at an anchor on its page", () => {
    for (const section of index.sections) {
      const [path, hash] = section.href.split("#")
      expect(allDocsPages.some((page) => page.href === path)).toBe(true)
      expect(hash).toMatch(/^[a-z0-9-]+$/)
    }
  })
})

describe("search results", () => {
  const labels = (query: string) => searchDocs(index, query).map((group) => group.label)
  const titles = (query: string, label: string) =>
    searchDocs(index, query)
      .find((group) => group.label === label)
      ?.items.map((item) => (item.kind === "page" ? item.title : `${item.page} › ${item.title}`))

  it("finds nothing for an empty query", () => {
    expect(searchDocs(index, "   ")).toEqual([])
  })

  it("puts a title that starts with the query first", () => {
    expect(titles("button", "Components")?.slice(0, 2)).toEqual(["Button", "Button Group"])
  })

  it("ignores case and the spaces around the query", () => {
    expect(titles("  BUTTON ", "Components")?.[0]).toBe("Button")
  })

  it("lists page groups in the sidebar's order, then sections", () => {
    expect(labels("color")).toEqual(["Foundations", "Components", SECTIONS_LABEL])
    expect(labels("menu").at(-1)).toBe(SECTIONS_LABEL)
  })

  it("puts sections that match by their own title before those that match only by their page", () => {
    const sections = searchDocs(index, "menu").find((group) => group.label === SECTIONS_LABEL)!.items
    const own = sections.map((item) => item.title.toLowerCase().includes("menu"))
    expect(own.indexOf(false)).toBeGreaterThan(own.lastIndexOf(true))
  })

  it("keeps at most 8 pages and 8 sections", () => {
    const groups = searchDocs(index, "e")
    const pages = groups.filter((group) => group.label !== SECTIONS_LABEL).flatMap((group) => group.items)
    expect(pages.length).toBeLessThanOrEqual(8)
    expect(groups.find((group) => group.label === SECTIONS_LABEL)!.items.length).toBeLessThanOrEqual(8)
  })

  it("finds nothing for a word the docs do not have", () => {
    expect(searchDocs(index, "data table")).toEqual([])
  })
})

describe("match", () => {
  it("cuts the text around the first match, keeping its case", () => {
    expect(splitMatch("Buttons that close it", "button")).toEqual(["", "Button", "s that close it"])
    expect(splitMatch("With buttons", "BUTTON")).toEqual(["With ", "button", "s"])
  })

  it("leaves the text whole without a match", () => {
    expect(splitMatch("Select", "menu")).toEqual(["Select", "", ""])
  })
})

describe("search dialog", () => {
  beforeEach(() => {
    // The header's mode switch reads the system's mode; jsdom has no matchMedia.
    window.matchMedia ??= ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia
    localStorage.clear()
    push.mockClear()
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, json: async () => index }) as Response),
    )
  })
  afterEach(() => vi.unstubAllGlobals())

  async function setup() {
    vi.resetModules()
    const { SiteHeader } = await import("@/components/docs/site-header")
    const user = userEvent.setup()
    render(<SiteHeader />)
    return user
  }

  async function openWithButton(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getAllByRole("button", { name: "Search docs" })[0])
    const dialog = await screen.findByRole("dialog", { name: "Search docs" })
    await within(dialog).findByRole("option", { name: /Introduction/ })
    return dialog
  }

  it("opens from the header button with focus in the field", async () => {
    const user = await setup()
    const dialog = await openWithButton(user)
    expect(within(dialog).getByRole("combobox", { name: "Search docs" })).toHaveFocus()
  })

  it("opens with Ctrl K and closes with it again", async () => {
    const user = await setup()
    await user.keyboard("{Control>}k{/Control}")
    expect(await screen.findByRole("dialog", { name: "Search docs" })).toBeInTheDocument()
    await user.keyboard("{Control>}k{/Control}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("shows the Getting started pages before anything is typed", async () => {
    const user = await setup()
    const dialog = await openWithButton(user)
    expect(within(dialog).getByText(START_GROUP)).toBeInTheDocument()
    expect(within(dialog).queryByText(RECENT_LABEL)).not.toBeInTheDocument()
  })

  it("filters as you type and marks the match", async () => {
    const user = await setup()
    const dialog = await openWithButton(user)
    await user.type(within(dialog).getByRole("combobox"), "button")
    const first = await within(dialog).findByRole("option", { name: /^Button ?A button/ })
    expect(first.querySelector("mark")?.textContent).toBe("Button")
    expect(within(dialog).getByText(SECTIONS_LABEL)).toBeInTheDocument()
  })

  it("highlights the first result, moves with the arrows and opens with Enter", async () => {
    const user = await setup()
    const dialog = await openWithButton(user)
    const field = within(dialog).getByRole("combobox")
    await user.type(field, "button")
    await waitFor(() => expect(within(dialog).getAllByRole("option")[0]).toHaveAttribute("data-highlighted"))
    await user.keyboard("{ArrowDown}")
    const second = within(dialog).getAllByRole("option")[1]
    expect(second).toHaveAttribute("data-highlighted")
    expect(field).toHaveAttribute("aria-activedescendant", second.id)
    await user.keyboard("{Enter}")
    expect(push).toHaveBeenCalledWith("/docs/components/button-group")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("says so when nothing matches", async () => {
    const user = await setup()
    const dialog = await openWithButton(user)
    await user.type(within(dialog).getByRole("combobox"), "data table")
    expect(await within(dialog).findByText("No results for “data table”")).toBeInTheDocument()
  })

  it("keeps what was opened in Recent, newest first, and Delete removes it", async () => {
    const user = await setup()
    let dialog = await openWithButton(user)
    await user.type(within(dialog).getByRole("combobox"), "select")
    await user.keyboard("{Enter}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())

    dialog = await openWithButton(user)
    expect(within(dialog).getByText(RECENT_LABEL)).toBeInTheDocument()
    const option = within(dialog).getAllByRole("option")[0]
    expect(option).toHaveTextContent("Select")
    await waitFor(() => expect(option).toHaveAttribute("data-highlighted"))
    await user.keyboard("{Delete}")
    await waitFor(() => expect(within(dialog).queryByText(RECENT_LABEL)).not.toBeInTheDocument())
    expect(JSON.parse(localStorage.getItem("yolkui-search-recent")!)).toEqual([])
  })

  it("passes axe open, with results and with none", async () => {
    const user = await setup()
    const dialog = await openWithButton(user)
    await expectNoA11yViolations(document.body)
    await user.type(within(dialog).getByRole("combobox"), "menu")
    await within(dialog).findByText(SECTIONS_LABEL)
    await expectNoA11yViolations(document.body)
    await user.clear(within(dialog).getByRole("combobox"))
    await user.type(within(dialog).getByRole("combobox"), "zzz")
    await within(dialog).findByText(/No results/)
    await act(async () => {})
    await expectNoA11yViolations(document.body)
  })
})

