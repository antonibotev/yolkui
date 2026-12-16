import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import PaginationCompact from "@/components/examples/pagination-compact"
import PaginationDemo from "@/components/examples/pagination-demo"
import PaginationLinks from "@/components/examples/pagination-links"
import PaginationParts from "@/components/examples/pagination-parts"
import PaginationRouter from "@/components/examples/pagination-router"
import PaginationRtl from "@/components/examples/pagination-rtl"
import PaginationSizes from "@/components/examples/pagination-sizes"
import PaginationSummary from "@/components/examples/pagination-summary"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  getPaginationRange,
} from "@/components/ui/pagination"
import { expectNoA11yViolations } from "./a11y"

// jsdom applies no media queries, so both the wide and the phone items are in the
// DOM; the wide ones are the items without sm:hidden.
const wide = (nav: HTMLElement) =>
  within(nav)
    .getAllByRole("listitem", { hidden: true })
    .filter((item) => !item.classList.contains("sm:hidden"))
const phone = (nav: HTMLElement) =>
  within(nav)
    .getAllByRole("listitem", { hidden: true })
    .filter((item) => !item.classList.contains("max-sm:hidden"))
const text = (items: HTMLElement[]) =>
  items.map((item) => (item.querySelector("[data-slot=pagination-ellipsis]") ? "…" : item.textContent))

describe("getPaginationRange", () => {
  it("shows every page when they fit in seven places", () => {
    expect(getPaginationRange(1, 0)).toEqual([])
    expect(getPaginationRange(1, 1)).toEqual([1])
    expect(getPaginationRange(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it("keeps seven places on every page of a long range", () => {
    expect(getPaginationRange(1, 20)).toEqual([1, 2, 3, 4, 5, "ellipsis", 20])
    expect(getPaginationRange(4, 20)).toEqual([1, 2, 3, 4, 5, "ellipsis", 20])
    expect(getPaginationRange(5, 20)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 20])
    expect(getPaginationRange(10, 20)).toEqual([1, "ellipsis", 9, 10, 11, "ellipsis", 20])
    expect(getPaginationRange(16, 20)).toEqual([1, "ellipsis", 15, 16, 17, "ellipsis", 20])
    expect(getPaginationRange(17, 20)).toEqual([1, "ellipsis", 16, 17, 18, 19, 20])
    expect(getPaginationRange(20, 20)).toEqual([1, "ellipsis", 16, 17, 18, 19, 20])
    for (let page = 1; page <= 20; page++) expect(getPaginationRange(page, 20)).toHaveLength(7)
    for (let page = 1; page <= 8; page++) expect(getPaginationRange(page, 8)).toHaveLength(7)
  })

  it("never hides a single page behind the dots", () => {
    // Dots always stand for at least two pages; one page would take the same room.
    for (let total = 8; total <= 30; total++) {
      for (let page = 1; page <= total; page++) {
        const range = getPaginationRange(page, total)
        range.forEach((entry, index) => {
          if (entry !== "ellipsis") return
          const before = range[index - 1] as number
          const after = range[index + 1] as number
          expect(after - before).toBeGreaterThan(2)
        })
        expect(range).toContain(page)
      }
    }
  })

  it("takes five places with no siblings and nine with two, and clamps the page", () => {
    expect(getPaginationRange(10, 20, 0)).toEqual([1, "ellipsis", 10, "ellipsis", 20])
    expect(getPaginationRange(1, 20, 0)).toEqual([1, 2, 3, "ellipsis", 20])
    expect(getPaginationRange(10, 20, 2)).toHaveLength(9)
    expect(getPaginationRange(99, 20)).toEqual([1, "ellipsis", 16, 17, 18, 19, 20])
    expect(getPaginationRange(-3, 20)).toEqual([1, 2, 3, 4, 5, "ellipsis", 20])
  })
})

describe("Pagination", () => {
  it("is a nav landmark named Pagination, holding a list", () => {
    render(<PaginationDemo />)
    const nav = screen.getByRole("navigation", { name: "Pagination" })
    expect(nav).toHaveAttribute("data-slot", "pagination")
    expect(within(nav).getByRole("list").tagName).toBe("UL")
  })

  it("draws Previous, seven places and Next, and five places for a phone", () => {
    render(<PaginationDemo />)
    const nav = screen.getByRole("navigation")
    expect(text(wide(nav))).toEqual(["Previous", "1", "…", "9", "10", "11", "…", "20", "Next"])
    expect(text(phone(nav))).toEqual(["Previous", "1", "…", "10", "…", "20", "Next"])
    // The wide-only items hide below sm, the phone-only ones from sm up.
    expect(within(nav).getAllByRole("listitem", { hidden: true }).filter((item) => item.classList.contains("max-sm:hidden"))).toHaveLength(7)
  })

  it("renders one list when the pages fit a phone as they are", () => {
    render(<PaginationRouter />)
    const nav = screen.getByRole("navigation")
    const items = within(nav).getAllByRole("listitem")
    expect(items).toHaveLength(7)
    items.forEach((item) => expect(item).not.toHaveClass("max-sm:hidden", "sm:hidden"))
  })

  it("marks the current page: aria-current, the outline button, full-strength text", () => {
    render(<PaginationDemo />)
    const [current] = screen.getAllByRole("button", { name: "Page 10" })
    expect(current).toHaveAttribute("aria-current", "page")
    expect(current).toHaveAttribute("data-active")
    expect(current).toHaveAttribute("data-variant", "outline")
    expect(current).toHaveClass("border", "border-outline-border", "text-foreground")
    const [other] = screen.getAllByRole("button", { name: "Page 9" })
    expect(other).not.toHaveAttribute("aria-current")
    expect(other).toHaveAttribute("data-variant", "ghost")
    expect(other).not.toHaveClass("border-outline-border")
  })

  it("is a row of buttons without href, and tells which page was chosen", async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={10} total={20} onPageChange={onPageChange} />)
    const [eleven] = screen.getAllByRole("button", { name: "Page 11" })
    expect(eleven.tagName).toBe("BUTTON")
    expect(eleven).toHaveAttribute("type", "button")
    await user.click(eleven)
    expect(onPageChange).toHaveBeenLastCalledWith(11)
    await user.click(screen.getByRole("button", { name: "Go to previous page" }))
    expect(onPageChange).toHaveBeenLastCalledWith(9)
    await user.click(screen.getByRole("button", { name: "Go to next page" }))
    expect(onPageChange).toHaveBeenLastCalledWith(11)
  })

  it("moves through the pages and keeps focus on the page that was clicked", async () => {
    const user = userEvent.setup()
    render(<PaginationDemo />)
    const nav = screen.getByRole("navigation")
    const [eleven] = screen.getAllByRole("button", { name: "Page 11" })
    await user.click(eleven)
    expect(text(wide(nav))).toEqual(["Previous", "1", "…", "10", "11", "12", "…", "20", "Next"])
    expect(document.activeElement).toHaveAccessibleName("Page 11")
    expect(document.activeElement).toHaveAttribute("aria-current", "page")
  })

  it("makes every page a link from an href template or function", () => {
    const { unmount } = render(<PaginationLinks />)
    const [three] = screen.getAllByRole("link", { name: "Page 3" })
    expect(three.tagName).toBe("A")
    expect(three).toHaveAttribute("href", "?page=3")
    const previous = screen.getByRole("link", { name: "Go to previous page" })
    expect(previous).toHaveAttribute("href", "?page=1")
    expect(previous).toHaveAttribute("rel", "prev")
    const next = screen.getByRole("link", { name: "Go to next page" })
    expect(next).toHaveAttribute("href", "?page=3")
    expect(next).toHaveAttribute("rel", "next")
    unmount()
    render(<Pagination page={2} total={3} href={(page) => `/p/${page}`} />)
    expect(screen.getByRole("link", { name: "Page 3" })).toHaveAttribute("href", "/p/3")
  })

  it("takes a router's link as a function too", () => {
    render(<Pagination page={1} total={3} renderLink={(page) => <a href={`/c/${page}`} data-router="" />} />)
    const two = screen.getByRole("link", { name: "Page 2" })
    expect(two).toHaveAttribute("href", "/c/2")
    expect(two).toHaveAttribute("data-router")
  })

  it("takes a router's link through renderLink", () => {
    render(<PaginationRouter />)
    const two = screen.getByRole("link", { name: "Page 2" })
    expect(two).toHaveAttribute("href", "?page=2")
    expect(two).toHaveAttribute("data-slot", "pagination-link")
    expect(two).toHaveTextContent("2")
    // The ends of a router row say which way they go, too.
    expect(screen.getByRole("link", { name: "Go to next page" })).toHaveAttribute("rel", "next")
    expect(screen.getByRole("link", { name: "Go to previous page" })).not.toHaveAttribute("rel")
  })

  it("draws Previous on the first page as inactive: focusable, no address, no action", async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={1} total={20} href="?page={page}" onPageChange={onPageChange} />)
    const previous = screen.getByRole("link", { name: "Go to previous page" })
    // Still an <a>, so the node (and keyboard focus) survives the change.
    expect(previous.tagName).toBe("A")
    expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(previous).toHaveAttribute("tabindex", "0")
    expect(previous).not.toHaveAttribute("href")
    expect(previous).toHaveClass("aria-disabled:not-aria-busy:opacity-60", "aria-disabled:not-aria-busy:cursor-not-allowed")
    await user.click(previous)
    expect(onPageChange).not.toHaveBeenCalled()
    expect(previous).not.toHaveAttribute("rel")
    // Choosing the page you are on reports nothing either.
    await user.click(screen.getAllByRole("link", { name: "Page 1" })[0])
    expect(onPageChange).not.toHaveBeenCalled()
    previous.focus()
    expect(previous).toHaveFocus()
    // Next still goes somewhere.
    expect(screen.getByRole("link", { name: "Go to next page" })).toHaveAttribute("href", "?page=2")
  })

  it("keeps an inactive button a button, and never acts on it", async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={20} total={20} onPageChange={onPageChange} />)
    const next = screen.getByRole("button", { name: "Go to next page" })
    expect(next.tagName).toBe("BUTTON")
    expect(next).toHaveAttribute("aria-disabled", "true")
    expect(next).not.toHaveAttribute("disabled")
    await user.click(next)
    expect(onPageChange).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Go to previous page" })).not.toHaveAttribute("aria-disabled")
  })

  it("keeps focus on Previous when it reaches the first page", async () => {
    const user = userEvent.setup()
    render(<Pagination defaultPage={2} total={20} />)
    const previous = screen.getByRole("button", { name: "Go to previous page" })
    previous.focus()
    await user.keyboard("{Enter}")
    expect(screen.getAllByRole("button", { name: "Page 1" })[0]).toHaveAttribute("aria-current", "page")
    expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(previous).toHaveFocus()
    // A second press does nothing.
    await user.keyboard("{Enter}")
    expect(previous).toHaveFocus()
  })

  it("holds the page itself from defaultPage, and still reports it", async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination defaultPage={3} total={5} onPageChange={onPageChange} />)
    expect(screen.getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page")
    await user.click(screen.getByRole("button", { name: "Page 5" }))
    expect(onPageChange).toHaveBeenLastCalledWith(5)
    expect(screen.getByRole("button", { name: "Page 5" })).toHaveAttribute("aria-current", "page")
  })

  it("stays where it is told when the page is held outside", async () => {
    const user = userEvent.setup()
    render(<Pagination page={3} total={5} onPageChange={() => {}} />)
    await user.click(screen.getByRole("button", { name: "Page 5" }))
    expect(screen.getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page")
  })

  it("keeps an inactive router link the same link: address kept, click cancelled", async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    const { rerender } = render(
      <Pagination page={2} total={5} href="/c/{page}" renderLink={<a href="" data-router="" />} onPageChange={onPageChange} />,
    )
    const previous = screen.getByRole("link", { name: "Go to previous page" })
    previous.focus()
    rerender(<Pagination page={1} total={5} href="/c/{page}" renderLink={<a href="" data-router="" />} onPageChange={onPageChange} />)
    // The same node, so focus is still on it.
    expect(screen.getByRole("link", { name: "Go to previous page" })).toBe(previous)
    expect(previous).toHaveFocus()
    expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(previous).toHaveAttribute("href", "/c/1")
    const click = new MouseEvent("click", { bubbles: true, cancelable: true })
    previous.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    await user.click(previous)
    expect(onPageChange).not.toHaveBeenCalled()
  })

  it("narrows the largest size to 36 on a phone, keeping its height", () => {
    render(<PaginationSizes />)
    const nav = screen.getByRole("navigation", { name: "Large pages" })
    expect(within(nav).getAllByRole("button", { name: "Page 1" })[0]).toHaveClass("h-10", "min-w-10", "max-sm:min-w-9")
    expect(within(nav).getByRole("button", { name: "Go to next page" })).toHaveClass("h-10", "max-sm:w-9")
  })

  it("is five places and arrows without words at every width when compact", () => {
    render(<PaginationCompact />)
    const nav = screen.getByRole("navigation", { name: "Comments pages" })
    const items = within(nav).getAllByRole("listitem", { hidden: true })
    expect(text(items)).toEqual(["Previous", "1", "…", "10", "…", "20", "Next"])
    items.forEach((item) => expect(item).not.toHaveClass("max-sm:hidden", "sm:hidden"))
    const previous = within(nav).getByRole("button", { name: "Go to previous page" })
    expect(within(previous).getByText("Previous")).toHaveClass("hidden")
    expect(previous).toHaveClass("w-9", "px-0!")
  })

  it("hides the words of Previous and Next on a phone and keeps their names", () => {
    render(<PaginationDemo />)
    const previous = screen.getByRole("button", { name: "Go to previous page" })
    expect(within(previous).getByText("Previous")).toHaveClass("max-sm:hidden")
    expect(previous).toHaveClass("max-sm:w-9", "max-sm:px-0!")
    expect(previous.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
    expect(previous.querySelector("svg")).toHaveClass("rtl:-scale-x-100")
  })

  it("takes Button's sizes", () => {
    render(<PaginationSizes />)
    const heights = { "Extra small pages": ["h-7", "min-w-7"], "Small pages": ["h-8", "min-w-8"], "Default pages": ["h-9", "min-w-9"], "Large pages": ["h-10", "min-w-10"] }
    for (const [name, classes] of Object.entries(heights)) {
      const nav = screen.getByRole("navigation", { name })
      expect(within(nav).getAllByRole("button", { name: "Page 1" })[0]).toHaveClass(...classes, "tabular-nums")
      expect(within(nav).getByRole("button", { name: "Go to next page" })).toHaveClass(classes[0])
    }
  })

  it("hides the dots from screen readers", () => {
    render(<PaginationDemo />)
    const dots = document.querySelectorAll("[data-slot=pagination-ellipsis]")
    expect(dots.length).toBeGreaterThan(0)
    dots.forEach((dot) => {
      expect(dot).toHaveAttribute("aria-hidden", "true")
      expect(dot.closest("li")).toHaveAttribute("aria-hidden", "true")
    })
  })

  it("translates its words and names", () => {
    render(<PaginationRtl />)
    const nav = screen.getByRole("navigation", { name: "ترقيم الصفحات" })
    expect(nav).toHaveAttribute("dir", "rtl")
    expect(within(nav).getByRole("button", { name: "الانتقال إلى الصفحة السابقة" })).toHaveTextContent("السابق")
    expect(within(nav).getByRole("button", { name: "الانتقال إلى الصفحة التالية" })).toHaveTextContent("التالي")
    expect(within(nav).getAllByRole("button", { name: "الصفحة 3" })[0]).toHaveAttribute("aria-current", "page")
  })

  it("works as parts: links, the current page, a custom label, className", () => {
    render(
      <Pagination aria-label="Results">
        <PaginationContent className="gap-2">
          <PaginationItem>
            <PaginationPrevious href="/1" text="Back" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="/2" isActive className="custom">
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="/3" aria-label="Forward" disabled />
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    )
    expect(screen.getByRole("list")).toHaveClass("flex", "gap-2")
    const back = screen.getByRole("link", { name: "Go to previous page" })
    expect(back).toHaveTextContent("Back")
    expect(back).toHaveAttribute("data-slot", "pagination-link")
    expect(back).toHaveAttribute("data-edge", "previous")
    const two = screen.getByRole("link", { name: "2" })
    expect(two).toHaveAttribute("aria-current", "page")
    expect(two).toHaveClass("custom")
    const forward = screen.getByRole("link", { name: "Forward" })
    expect(forward).toHaveAttribute("aria-disabled", "true")
    expect(forward).toHaveAttribute("data-edge", "next")
    expect(forward).not.toHaveAttribute("href")
  })

  it("has no accessibility violations in any example", async () => {
    for (const Example of [PaginationCompact, PaginationDemo, PaginationLinks, PaginationParts, PaginationRouter, PaginationRtl, PaginationSizes, PaginationSummary]) {
      const { container, unmount } = render(<Example />)
      await expectNoA11yViolations(container)
      unmount()
    }
  })
})
