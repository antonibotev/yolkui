import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Button, ButtonLink } from "@/components/ui/button"
import ButtonDemo from "@/components/examples/button-demo"
import ButtonStates from "@/components/examples/button-states"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { expectNoA11yViolations } from "./a11y"

function Icon() {
  return (
    <svg data-testid="icon" viewBox="0 0 16 16">
      <path d="M8 3.5V12.5" />
    </svg>
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe("Button", () => {
  it("defaults to type=button so it never submits a form by accident", () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole("button")).toHaveAttribute("type", "button")
  })

  it("keeps adjacent text in one span, so the gap never lands between words", () => {
    render(<Button>Delete {3} files</Button>)
    const button = screen.getByRole("button", { name: "Delete 3 files" })
    expect(button.querySelectorAll("span")).toHaveLength(1)
  })

  it("wraps text so a leading icon is the only first child and a trailing one the only last", () => {
    const { rerender } = render(
      <Button>
        <Icon />
        Save
      </Button>,
    )
    let button = screen.getByRole("button")
    expect(button.firstElementChild).toBe(screen.getByTestId("icon"))
    expect(button.lastElementChild?.tagName).toBe("SPAN")

    rerender(
      <Button>
        Save
        <Icon />
      </Button>,
    )
    button = screen.getByRole("button")
    expect(button.firstElementChild?.tagName).toBe("SPAN")
    expect(button.lastElementChild).toBe(screen.getByTestId("icon"))
  })

  it("stays focusable while disabled but does not activate", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Publish
      </Button>,
    )
    const button = screen.getByRole("button")

    expect(button).toHaveAttribute("aria-disabled", "true")
    expect(button).not.toHaveAttribute("disabled")
    await user.tab()
    expect(button).toHaveFocus()
    await user.click(button)
    await user.keyboard("{Enter}")
    expect(onClick).not.toHaveBeenCalled()
  })

  it("announces loading and blocks activation, keeping the content in place", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button loading loadingText="Saving changes" onClick={onClick}>
        <Icon />
        Save
      </Button>,
    )
    const button = screen.getByRole("button")

    expect(button).toHaveAttribute("aria-busy", "true")
    expect(button).toHaveAttribute("aria-disabled", "true")
    expect(button).toHaveAttribute("data-loading")
    // The name stays put: the live region announces loading, so it is heard once.
    expect(button).toHaveAccessibleName("Save")
    // The icon stays first and the label stays rendered (transparent in CSS), so the
    // padding rules see the same children and the width never changes.
    expect(button.firstElementChild).toBe(screen.getByTestId("icon"))
    expect(button).toHaveTextContent("Save")

    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("puts the spinner in one overlay, last and not an svg, whatever the label is", () => {
    const { rerender } = render(
      <Button loading>
        <span>Save</span>
      </Button>,
    )
    let button = screen.getByRole("button")
    // A label passed as an element is not mistaken for a leading icon.
    expect(button.querySelectorAll("[data-slot=spinner]")).toHaveLength(1)
    expect(button.querySelector(":scope > svg")).toBeNull()
    let overlay = button.querySelector("[data-slot=spinner-overlay]")
    expect(button.lastElementChild).toBe(overlay)
    expect(overlay).toContainElement(button.querySelector("[data-slot=spinner]") as HTMLElement)

    rerender(
      <Button loading>
        Save
        <Icon />
      </Button>,
    )
    button = screen.getByRole("button")
    overlay = button.querySelector("[data-slot=spinner-overlay]")
    // The trailing icon is right before the overlay, which its padding rule reads.
    expect(overlay?.previousElementSibling).toBe(screen.getByTestId("icon"))
  })

  it("announces loading once through a shared live region, and clears it when done", { tags: ["@enhancement"] }, async () => {
    const { rerender } = render(<Button loadingText="Saving changes">Save</Button>)
    const region = document.querySelector("[data-slot=button-announcer]")
    // The region exists before loading, or the first message is often missed.
    expect(region).toHaveAttribute("role", "status")
    expect(region).toHaveAttribute("aria-live", "polite")
    expect(region).toBeEmptyDOMElement()

    rerender(
      <Button loading loadingText="Saving changes">
        Save
      </Button>,
    )
    await waitFor(() => expect(region).toHaveTextContent("Saving changes"))
    // Outside the button, so its name is unchanged by the region.
    expect(screen.getByRole("button")).not.toContainElement(region as HTMLElement)

    rerender(<Button loadingText="Saving changes">Save</Button>)
    expect(region).toBeEmptyDOMElement()
    expect(document.querySelectorAll("[data-slot=button-announcer]")).toHaveLength(1)
  })

  it("stays silent for a button that mounts already loading", async () => {
    render(
      <Button loading loadingText="Restoring">
        Save
      </Button>,
    )
    await new Promise((resolve) => setTimeout(resolve, 150))
    expect(document.querySelector("[data-slot=button-announcer]")).not.toHaveTextContent("Restoring")
  })

  it("sizes icons that have no size of their own, and leaves a size-* alone", () => {
    render(<Button>Save</Button>)
    const button = screen.getByRole("button")
    // jsdom has no layout, so the contract is the selector: unsized svgs only.
    expect(button).toHaveClass("[&_svg:not([class*='size-'])]:size-4")
    expect(button).not.toHaveClass("[&_svg]:size-4")
  })

  it("gives xs, sm and their icon-only squares a 14px icon, sm 6 to its label and 14 · 10 at its ends", () => {
    render(
      <>
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="icon-sm" aria-label="Copy" />
        <Button>Default</Button>
      </>,
    )
    const sized = "[&_svg:not([class*='size-'])]:size-3.5"
    expect(screen.getByRole("button", { name: "Extra small" })).toHaveClass(sized, "gap-1")
    expect(screen.getByRole("button", { name: "Small" })).toHaveClass(sized, "gap-1.5", "px-3.5", "has-[>svg:first-child]:ps-2.5")
    expect(screen.getByRole("button", { name: "Copy" })).toHaveClass(sized)
    expect(screen.getByRole("button", { name: "Default" })).not.toHaveClass(sized)
  })

  it("greys a disabled button in forced colors, not a loading one", () => {
    render(<Button disabled>Publish</Button>)
    expect(screen.getByRole("button")).toHaveClass(
      "forced-colors:aria-disabled:not-aria-busy:text-[GrayText]",
      "forced-colors:aria-disabled:not-aria-busy:border-[GrayText]",
    )
  })

  it("warns in development when an icon-only button has no label", { tags: ["@enhancement"] }, () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const { rerender } = render(
      <Button size="icon">
        <Icon />
      </Button>,
    )
    expect(warn).toHaveBeenCalledOnce()

    warn.mockClear()
    rerender(
      <Button size="icon" aria-label="Add item">
        <Icon />
      </Button>,
    )
    expect(warn).not.toHaveBeenCalled()
  })

  it("exposes its variant and size as data attributes", () => {
    render(
      <Button variant="soft" size="sm">
        Save
      </Button>,
    )
    const button = screen.getByRole("button", { name: "Save" })
    expect(button).toHaveAttribute("data-variant", "soft")
    expect(button).toHaveAttribute("data-size", "sm")
  })

  it("defaults data-size to default", () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("data-size", "default")
  })

  it("rounds fully as a pill and exposes its shape", () => {
    const { rerender } = render(<Button>Save</Button>)
    let button = screen.getByRole("button", { name: "Save" })
    expect(button).toHaveAttribute("data-shape", "default")
    expect(button).toHaveClass("rounded-lg")

    rerender(<Button shape="pill">Save</Button>)
    button = screen.getByRole("button", { name: "Save" })
    expect(button).toHaveAttribute("data-shape", "pill")
    expect(button).toHaveClass("rounded-full")
    expect(button).not.toHaveClass("rounded-lg")
  })

  it("rounds xs a step less (6), the other sizes at 8, a pill fully at every size", () => {
    const { rerender } = render(<Button size="sm">Save</Button>)
    for (const size of ["xs", "icon-xs"] as const) {
      rerender(<Button size={size} aria-label="Save">Save</Button>)
      const button = screen.getByRole("button", { name: "Save" })
      expect(button).toHaveClass("rounded-md")
      expect(button).not.toHaveClass("rounded-lg")
      rerender(<Button size={size} shape="pill" aria-label="Save">Save</Button>)
      expect(screen.getByRole("button", { name: "Save" })).toHaveClass("rounded-full")
      expect(screen.getByRole("button", { name: "Save" })).not.toHaveClass("rounded-md")
    }
    for (const size of ["sm", "icon-sm", "default", "lg", "icon", "icon-lg"] as const) {
      rerender(<Button size={size} aria-label="Save">Save</Button>)
      expect(screen.getByRole("button", { name: "Save" })).toHaveClass("rounded-lg")
    }
  })

  it("passes aria-invalid through to the button", () => {
    render(<Button aria-invalid>Pick a date</Button>)
    expect(screen.getByRole("button", { name: "Pick a date" })).toHaveAttribute("aria-invalid", "true")
  })

  it("has no axe violations across its states", async () => {
    const { container } = render(
      <div>
        <Button>Save</Button>
        <Button disabled>Publish</Button>
        <Button loading loadingText="Saving">
          Save
        </Button>
        <Button size="icon" aria-label="Add item">
          <Icon />
        </Button>
        <Button variant="outline" aria-invalid>
          Pick a date
        </Button>
      </div>,
    )
    await expectNoA11yViolations(container)
  })
})

describe("Button in a Tooltip", () => {
  it("reads its open look from aria-expanded, so a tooltip never lights it up", async () => {
    const user = userEvent.setup()
    render(
      <Tooltip>
        <TooltipTrigger render={<Button variant="ghost" disabled />}>Export</TooltipTrigger>
        <TooltipContent>Nothing to export yet</TooltipContent>
      </Tooltip>,
    )
    const button = screen.getByRole("button", { name: "Export" })
    await user.tab()
    expect(await screen.findByText("Nothing to export yet")).toBeInTheDocument()
    // The tooltip marks its trigger data-popup-open; no class of the button reads it.
    expect(button).toHaveAttribute("data-popup-open")
    expect(button.className).not.toContain("data-popup-open")
    expect(button).toHaveClass("aria-expanded:bg-accent")
    expect(button).not.toHaveAttribute("aria-expanded", "true")
  })
})

describe("ButtonLink", () => {
  it("exposes its size as a data attribute", () => {
    render(
      <ButtonLink href="/docs" size="lg">
        Docs
      </ButtonLink>,
    )
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("data-size", "lg")
  })

  it("renders a real link, not role=button", () => {
    render(<ButtonLink href="/docs">Docs</ButtonLink>)
    const link = screen.getByRole("link", { name: "Docs" })
    expect(link).toHaveAttribute("href", "/docs")
    expect(link).toHaveAttribute("data-slot", "button")
  })

  it("renders through a custom element via render", () => {
    render(<ButtonLink render={<a href="/custom" data-router="yes" />}>Custom</ButtonLink>)
    expect(screen.getByRole("link", { name: "Custom" })).toHaveAttribute("data-router", "yes")
  })
})

describe("Button, the WAI-ARIA button pattern", () => {
  it("is a button, activated by Enter and by Space", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    const button = screen.getByRole("button", { name: "Save" })
    button.focus()
    await user.keyboard("{Enter}")
    await user.keyboard(" ")
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it("keeps focus on itself after an action that stays in place", async () => {
    const user = userEvent.setup()
    function Counter() {
      const [count, setCount] = React.useState(0)
      return <Button onClick={() => setCount(count + 1)}>Recalculate {count}</Button>
    }
    render(<Counter />)
    const button = screen.getByRole("button")
    button.focus()
    await user.keyboard("{Enter}")
    expect(button).toHaveTextContent("Recalculate 1")
    expect(button).toHaveFocus()
  })

  it("is named by its text, or by aria-label and aria-labelledby", () => {
    render(
      <div>
        <Button>Publish</Button>
        <Button aria-label="Close">
          <Icon />
        </Button>
        <span id="share">Share this page</span>
        <Button aria-labelledby="share">
          <Icon />
        </Button>
      </div>,
    )
    expect(screen.getByRole("button", { name: "Publish" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Share this page" })).toBeInTheDocument()
  })

  it("is described by the element aria-describedby points at", () => {
    render(
      <>
        <Button aria-describedby="hint">Delete</Button>
        <p id="hint">This cannot be undone.</p>
      </>,
    )
    expect(screen.getByRole("button", { name: "Delete" })).toHaveAccessibleDescription("This cannot be undone.")
  })

  it("says aria-pressed on a toggle, true when on and false when off", async () => {
    const user = userEvent.setup()
    function Bold() {
      const [on, setOn] = React.useState(false)
      return (
        <Button aria-pressed={on} onClick={() => setOn(!on)}>
          Bold
        </Button>
      )
    }
    render(<Bold />)
    const bold = screen.getByRole("button", { name: "Bold" })
    expect(bold).toHaveAttribute("aria-pressed", "false")
    await user.click(bold)
    expect(bold).toHaveAttribute("aria-pressed", "true")
  })

  it("has no axe violations in the demo and every state", async () => {
    const { container } = render(
      <div>
        <ButtonDemo />
        <ButtonStates />
      </div>,
    )
    await expectNoA11yViolations(container)
  })
})

