import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import BreadcrumbDemo from "@/components/examples/breadcrumb-demo"
import BreadcrumbEllipsisExample from "@/components/examples/breadcrumb-ellipsis"
import BreadcrumbIcons from "@/components/examples/breadcrumb-icons"
import BreadcrumbLong from "@/components/examples/breadcrumb-long"
import BreadcrumbRtl from "@/components/examples/breadcrumb-rtl"
import BreadcrumbSeparatorExample from "@/components/examples/breadcrumb-separator"
import BreadcrumbTruncate from "@/components/examples/breadcrumb-truncate"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbEllipsisButton,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { expectNoA11yViolations } from "./a11y"

describe("Breadcrumb", () => {
  it("is a nav landmark named Breadcrumb, holding an ordered list", () => {
    render(<BreadcrumbDemo />)
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" })
    expect(nav).toHaveAttribute("data-slot", "breadcrumb")
    const list = within(nav).getByRole("list")
    expect(list.tagName).toBe("OL")
    // Four steps; the separators are presentation and not counted.
    expect(within(list).getAllByRole("listitem")).toHaveLength(4)
  })

  it("takes a translated name", () => {
    render(<BreadcrumbRtl />)
    expect(screen.getByRole("navigation", { name: "مسار التنقل" })).toBeInTheDocument()
  })

  it("marks the last step as the current page, not a link that goes anywhere", () => {
    render(<BreadcrumbDemo />)
    const page = screen.getByText("Settings").closest("[data-slot=breadcrumb-page]")!
    expect(page.tagName).toBe("SPAN")
    expect(page).toHaveAttribute("aria-current", "page")
    expect(page).toHaveAttribute("aria-disabled", "true")
    expect(page).not.toHaveAttribute("href")
    // Darker and medium: colour is never the only sign.
    expect(page).toHaveClass("text-foreground", "font-medium")
  })

  it("renders links as anchors that only change colour on hover and show the focus outline", () => {
    render(<BreadcrumbDemo />)
    const link = screen.getByRole("link", { name: "Projects" })
    expect(link.tagName).toBe("A")
    expect(link).toHaveAttribute("data-slot", "breadcrumb-link")
    expect(link).toHaveClass(
      "hover:text-foreground",
      "outline-none",
      "focus-visible:outline-2",
      "focus-visible:outline-solid",
      "focus-visible:outline-ring",
      // A 24px hit area on 20px text.
      "after:-inset-y-0.5",
    )
    expect(link.className).not.toMatch(/hover:bg-|underline/)
  })

  it("renders a link through render, keeping its classes and slot", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<a href="/projects" data-router="yes" />} className="max-w-40">
              Projects
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    )
    const link = screen.getByRole("link", { name: "Projects" })
    expect(link).toHaveAttribute("href", "/projects")
    expect(link).toHaveAttribute("data-router", "yes")
    expect(link).toHaveClass("hover:text-foreground", "max-w-40")
  })

  it("hides separators from screen readers and draws a chevron by default", () => {
    const { container } = render(<BreadcrumbDemo />)
    const separators = container.querySelectorAll("[data-slot=breadcrumb-separator]")
    expect(separators).toHaveLength(3)
    for (const separator of separators) {
      expect(separator).toHaveAttribute("aria-hidden", "true")
      expect(separator).toHaveAttribute("role", "presentation")
      expect(separator.querySelector("svg")).toHaveAttribute("viewBox", "0 0 24 24")
      // Mirrored in a right-to-left page; lighter than the links.
      expect(separator.querySelector("svg")).toHaveClass("rtl:-scale-x-100")
      expect(separator).toHaveClass("text-input-action")
    }
  })

  it("replaces the chevron with children", () => {
    const { container } = render(<BreadcrumbSeparatorExample />)
    const separator = container.querySelector("[data-slot=breadcrumb-separator]")!
    expect(separator.querySelector("svg")).toBeNull()
    expect(separator).toHaveTextContent("/")
  })

  it("keeps a separator with the step before it, so it never starts a line", () => {
    const { container } = render(<BreadcrumbLong />)
    // The step reserves the separator's room and the separator moves back into it.
    for (const item of container.querySelectorAll("[data-slot=breadcrumb-item]")) {
      expect(item).toHaveClass("has-[+[data-slot=breadcrumb-separator]]:me-5.5")
    }
    for (const separator of container.querySelectorAll("[data-slot=breadcrumb-separator]")) {
      // Only straight after a step: one written inside a BreadcrumbItem keeps its place.
      expect(separator).toHaveClass("[[data-slot=breadcrumb-item]+&]:-ms-5.5", "w-4", "shrink-0")
      expect(separator).not.toHaveClass("-ms-5.5")
    }
    expect(container.querySelector("[data-slot=breadcrumb-list]")).toHaveClass("flex-wrap", "gap-1.5")
  })

  it("puts the text of a link and of the page in a span that can end in an ellipsis", () => {
    render(<BreadcrumbTruncate />)
    const link = screen.getByRole("link", { name: "Atlas redesign for the spring launch" })
    expect(link).toHaveClass("max-w-32", "truncate")
    const label = link.querySelector("span")!
    expect(label).toHaveTextContent("Atlas redesign for the spring launch")
    expect(label).toHaveClass("min-w-0", "overflow-hidden", "text-ellipsis")
    const page = screen.getByText("Quarterly planning notes, final version")
    expect(page.tagName).toBe("SPAN")
    expect(page.parentElement).toHaveAttribute("aria-current", "page")
  })

  it("wraps a label written inside the render element too", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<a href="/home">Home</a>} />
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    )
    const link = screen.getByRole("link", { name: "Home" })
    expect(link).toHaveAttribute("href", "/home")
    expect(link.querySelector("span")).toHaveTextContent("Home")
  })

  it("sizes an icon in a link to 16px unless it sets its own", () => {
    render(<BreadcrumbIcons />)
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass("[&_svg:not([class*='size-'])]:size-4", "gap-1.5")
  })

  it("opens the hidden steps from the three dots, as links, and returns focus on Escape", async () => {
    const user = userEvent.setup()
    render(<BreadcrumbEllipsisExample />)
    const more = screen.getByRole("button", { name: "Show hidden steps" })
    expect(more).toHaveAttribute("data-slot", "breadcrumb-ellipsis-button")
    expect(more).toHaveAttribute("type", "button")
    expect(more).toHaveAttribute("aria-haspopup", "menu")
    expect(more).toHaveClass("after:-inset-1", "data-popup-open:text-foreground", "focus-visible:outline-2")

    await user.click(more)
    const menu = await screen.findByRole("menu")
    const items = within(menu).getAllByRole("menuitem")
    expect(items.map((item) => item.textContent)).toEqual(["Workspace", "Atlas", "Billing"])
    expect(items[0].tagName).toBe("A")

    await user.keyboard("{Escape}")
    expect(screen.queryByRole("menu")).toBeNull()
    expect(more).toHaveFocus()
  })

  it("takes a translated label on the three dots and keeps the default when none is set", () => {
    render(
      <>
        <BreadcrumbEllipsisButton aria-label="Más pasos" />
        <BreadcrumbEllipsisButton aria-label={undefined} data-testid="default" />
      </>,
    )
    expect(screen.getByRole("button", { name: "Más pasos" })).toBeInTheDocument()
    expect(screen.getByTestId("default")).toHaveAttribute("aria-label", "Show hidden steps")
  })

  it("draws a decorative ellipsis that is hidden from screen readers", () => {
    const { container } = render(<BreadcrumbEllipsis />)
    const dots = container.querySelector("[data-slot=breadcrumb-ellipsis]")!
    expect(dots).toHaveAttribute("aria-hidden", "true")
    expect(dots).toHaveClass("size-4")
  })

  it("merges className on every part", () => {
    const { container } = render(
      <Breadcrumb className="a">
        <BreadcrumbList className="b">
          <BreadcrumbItem className="c">
            <BreadcrumbPage className="d">Here</BreadcrumbPage>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="e" />
        </BreadcrumbList>
      </Breadcrumb>,
    )
    for (const name of ["a", "b", "c", "d", "e"]) expect(container.querySelector(`.${name}`)).not.toBeNull()
  })

  it("Tab moves through the links and the three dots, and skips the current page", async () => {
    const user = userEvent.setup()
    render(
      <>
        <BreadcrumbEllipsisExample />
        <button type="button">After</button>
      </>,
    )
    const reached: string[] = []
    for (let i = 0; i < 4; i++) {
      await user.tab()
      reached.push(document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? "")
    }
    expect(reached).toEqual(["Home", "Show hidden steps", "Invoices", "After"])
  })

  it("the three dots open their menu from the keyboard on its first step", async () => {
    const user = userEvent.setup()
    render(<BreadcrumbEllipsisExample />)
    await user.tab()
    await user.tab()
    await user.keyboard("{Enter}")
    const menu = await screen.findByRole("menu")
    expect(within(menu).getByRole("menuitem", { name: "Workspace" })).toHaveFocus()
  })

  it("has no accessibility violations", async () => {
    const { container } = render(<BreadcrumbDemo />)
    await expectNoA11yViolations(container)
  })

  it("has no accessibility violations with the hidden steps' menu open", async () => {
    const user = userEvent.setup()
    const { container } = render(<BreadcrumbEllipsisExample />)
    await user.click(screen.getByRole("button", { name: "Show hidden steps" }))
    const menu = await screen.findByRole("menu")
    await expectNoA11yViolations(container)
    await expectNoA11yViolations(menu)
  })

  it.each([
    ["icons", BreadcrumbIcons],
    ["separator", BreadcrumbSeparatorExample],
    ["ellipsis", BreadcrumbEllipsisExample],
    ["long", BreadcrumbLong],
    ["rtl", BreadcrumbRtl],
    ["truncate", BreadcrumbTruncate],
  ])("has no accessibility violations: %s", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
