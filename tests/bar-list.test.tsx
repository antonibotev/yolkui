import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { BarList, type BarListProps } from "@/components/ui/bar-list"
import { expectNoA11yViolations } from "./a11y"

const data = [
  { page: "/docs", views: 500 },
  { page: "/pricing", views: 2000 },
  { page: "/blog", views: null },
  { page: "/", views: 1000 },
]
const draw = (props: Partial<BarListProps> = {}) => render(<BarList data={data} index="page" category="views" title="Views by page" {...props} />)
const items = () => screen.getAllByRole("listitem").map((item) => item.textContent)
const bars = () => [...document.querySelectorAll<HTMLElement>("[data-slot=bar-list-bar]")].map((bar) => bar.style.width)

describe("BarList", () => {
  it("lists the rows from the highest value, with a missing one last", () => {
    draw()
    expect(screen.getByRole("list", { name: "Views by page" })).toBeInTheDocument()
    expect(items()).toEqual(["/pricing 2,000", "/ 1,000", "/docs 500", "/blog –"])
  })

  it("draws each bar as a share of the longest", () => {
    draw()
    expect(bars()).toEqual(["100%", "50%", "25%"])
  })

  it.each([
    ["ascending", ["/docs 500", "/ 1,000", "/pricing 2,000", "/blog –"]],
    ["none", ["/docs 500", "/pricing 2,000", "/blog –", "/ 1,000"]],
  ] as const)("keeps the %s order", (sortOrder, expected) => {
    draw({ sortOrder })
    expect(items()).toEqual(expected)
  })

  it("writes the values with valueFormatter", () => {
    draw({ valueFormatter: (value) => `$${value}` })
    expect(items()[0]).toBe("/pricing $2000")
  })

  it("makes a link of each row that leads somewhere", () => {
    draw({ href: ({ page }) => (page === "/" ? undefined : `https://example.com${page}`) })
    expect(screen.getByRole("link", { name: "/pricing" })).toHaveAttribute("href", "https://example.com/pricing")
    expect(screen.getAllByRole("link")).toHaveLength(3)
  })

  it("draws no bar for zero and negative values", () => {
    draw({ data: [{ page: "a", views: 0 }, { page: "b", views: -4 }] })
    expect(items()).toEqual(["a 0", "b -4"])
    expect(bars()).toEqual([])
  })

  it("has no axe violations", async () => {
    const { container } = draw({ href: () => "https://example.com" })
    await expectNoA11yViolations(container)
  })
})
