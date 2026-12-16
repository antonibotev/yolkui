import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeAll, describe, expect, it } from "vitest"

import { LandingBoard } from "@/components/docs/landing-board"
import { SiteFooter } from "@/components/docs/site-footer"
import { findDocsPage } from "@/lib/docs-nav"
import { components, faq, features, footer, hero, landingMeta } from "@/lib/landing-content"
import { expectNoA11yViolations } from "./a11y"

// The home page: its words follow the site's search and voice rules, every link it
// builds points at a page, and the preview and footer pass axe.

const dash = /[‒-―]| - /

describe("home page content", () => {
  it("keeps the search title under 60 characters and the description at 150 to 160", () => {
    expect(landingMeta.title.length).toBeLessThan(60)
    expect(landingMeta.description.length).toBeGreaterThanOrEqual(150)
    expect(landingMeta.description.length).toBeLessThanOrEqual(160)
  })

  it("names the search query in the title, the heading and the opening lines", () => {
    expect(landingMeta.title.toLowerCase()).toContain("accessible react components")
    expect(hero.title.toLowerCase()).toContain("accessible react components")
    expect(hero.lead.toLowerCase()).toContain("accessible components")
  })

  it("uses no dashes anywhere a visitor reads", () => {
    const text = [
      landingMeta.title,
      landingMeta.description,
      hero.title,
      hero.lead,
      ...features.title,
      ...features.items.flatMap((item) => [item.title, item.text]),
      ...components.title,
      ...components.items.map((item) => item.text),
      ...faq.title,
      ...faq.items.flatMap((item) => [item.question, item.answer]),
      footer.text,
    ]
    for (const line of text) expect(line, line).not.toMatch(dash)
  })

  it("links every component card to a docs page", () => {
    for (const item of components.items) expect(findDocsPage(`/docs/components/${item.name}`), item.name).toBeDefined()
  })

  it("takes its answers from Introduction, with section links pointing there", () => {
    expect(faq.items).toHaveLength(5)
    for (const item of faq.items) expect(item.answer, item.question).not.toMatch(/\]\(#/)
  })
})

describe("home page preview", () => {
  // The board's theme switch reads the system theme; jsdom has no matchMedia.
  beforeAll(() => {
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
  })

  it("names every control and passes axe", async () => {
    const { container } = render(<LandingBoard />)
    expect(screen.getByRole("textbox", { name: "API address" })).toBeDefined()
    expect(screen.getByRole("switch", { name: "Analytics" })).toBeDefined()
    expect(screen.getByRole("checkbox", { name: "Deployments" })).toBeDefined()
    expect(screen.getByRole("progressbar", { name: "Build progress" })).toBeDefined()
    expect(screen.getByRole("menu", { name: "Project" })).toBeDefined()
    await expectNoA11yViolations(container)
  })

  it("switches the whole site's theme from the board", async () => {
    render(<LandingBoard />)
    const theme = screen.getByRole("radiogroup", { name: "Theme" })
    await userEvent.click(within(theme).getByRole("radio", { name: "Dark" }))
    expect(document.documentElement.dataset.theme).toBe("dark")
    expect(localStorage.getItem("theme")).toBe("dark")
    await userEvent.click(within(theme).getByRole("radio", { name: "Light" }))
    expect(document.documentElement.dataset.theme).toBe("light")
    await userEvent.click(within(theme).getByRole("radio", { name: "System" }))
    expect(localStorage.getItem("theme")).toBeNull()
  })
})

describe("site footer", () => {
  it("links into the docs from a named navigation and passes axe", async () => {
    const { container } = render(<SiteFooter />)
    const nav = screen.getByRole("navigation", { name: "Footer" })
    for (const link of within(nav).getAllByRole("link")) {
      const href = link.getAttribute("href")!
      if (href.startsWith("/docs")) expect(findDocsPage(href), href).toBeDefined()
    }
    await expectNoA11yViolations(container)
  })
})

describe("home page as Markdown", () => {
  it("serves the same words at /index.md, with absolute links and no hash links", async () => {
    const { GET } = await import("@/app/index.md/route")
    const response = GET()
    expect(response.headers.get("Content-Type")).toContain("text/markdown")
    const markdown = await response.text()
    expect(markdown.startsWith(`# ${hero.title}`)).toBe(true)
    for (const item of faq.items) expect(markdown).toContain(`### ${item.question}`)
    expect(markdown).toContain("](https://yolkui.com/docs/components/dropdown-menu): ")
    expect(markdown).not.toMatch(/\]\(\//)
    expect(markdown).not.toMatch(/\]\(#/)
  })

  it("is named in llms.txt", async () => {
    const { GET } = await import("@/app/llms.txt/route")
    expect(await GET().text()).toContain("https://yolkui.com/index.md")
  })
})
