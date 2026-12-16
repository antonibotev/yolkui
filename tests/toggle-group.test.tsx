import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import ToggleGroupDemoExample from "@/components/examples/toggle-group-demo"
import ToggleGroupSingleExample from "@/components/examples/toggle-group-single"
import ToggleGroupOutlineExample from "@/components/examples/toggle-group-outline"
import ToggleGroupSizesExample from "@/components/examples/toggle-group-sizes"
import ToggleGroupItemStateExample from "@/components/examples/toggle-group-item-state"
import ToggleGroupDisabledExample from "@/components/examples/toggle-group-disabled"
import { Toolbar } from "@/components/ui/toolbar"
import { expectNoA11yViolations } from "./a11y"

const pressed = (name: string) => screen.getByRole("button", { name }).getAttribute("aria-pressed")

describe("ToggleGroup", () => {
  it("is a named group of toggle buttons", () => {
    render(<ToggleGroupDemoExample />)
    const group = screen.getByRole("group", { name: "Text formatting" })
    expect(group).toHaveAttribute("data-slot", "toggle-group")
    expect(screen.getAllByRole("button")).toHaveLength(3)
    expect(screen.getByRole("button", { name: "Bold" })).toHaveAttribute("data-slot", "toggle-group-item")
    expect(pressed("Bold")).toBe("true")
  })

  it("multiple keeps several on", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <ToggleGroup multiple aria-label="Text formatting" defaultValue={["bold"]} onValueChange={onValueChange}>
        <ToggleGroupItem value="bold" aria-label="Bold">B</ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">I</ToggleGroupItem>
      </ToggleGroup>,
    )
    await user.click(screen.getByRole("button", { name: "Italic" }))
    expect(pressed("Bold")).toBe("true")
    expect(pressed("Italic")).toBe("true")
    expect(onValueChange.mock.lastCall?.[0]).toEqual(["bold", "italic"])
  })

  it("without multiple, one is on at a time and pressing it again empties the group", async () => {
    const user = userEvent.setup()
    render(<ToggleGroupSingleExample />)
    await user.click(screen.getByRole("button", { name: "Align right" }))
    expect(pressed("Align left")).toBe("false")
    expect(pressed("Align right")).toBe("true")
    await user.click(screen.getByRole("button", { name: "Align right" }))
    expect(pressed("Align right")).toBe("false")
  })

  it("is one tab stop, with the arrow keys between items", async () => {
    const user = userEvent.setup()
    render(
      <>
        <ToggleGroupDemoExample />
        <button type="button">After</button>
      </>,
    )
    await user.tab()
    expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus()
    await user.keyboard(" ")
    expect(pressed("Italic")).toBe("true")
    await user.keyboard("{End}")
    expect(screen.getByRole("button", { name: "Underline" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
  })

  it("a disabled item is reachable by the arrows but never changes", async () => {
    const user = userEvent.setup()
    render(
      <ToggleGroup aria-label="Text alignment">
        <ToggleGroupItem value="left" aria-label="Align left">L</ToggleGroupItem>
        <ToggleGroupItem value="justify" aria-label="Justify" disabled>J</ToggleGroupItem>
      </ToggleGroup>,
    )
    await user.tab()
    await user.keyboard("{ArrowRight}")
    const justify = screen.getByRole("button", { name: "Justify" })
    expect(justify).toHaveFocus()
    expect(justify).toHaveAttribute("aria-disabled", "true")
    await user.keyboard(" ")
    await user.click(justify)
    expect(pressed("Justify")).toBe("false")
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("button", { name: "Align left" })).toHaveFocus()
    await user.keyboard("{ArrowLeft}")
    expect(justify).toHaveFocus()
  })

  it("in a right-to-left group the arrows follow the reading direction", async () => {
    const user = userEvent.setup()
    const { DirectionProvider } = await import("@base-ui/react/direction-provider")
    render(
      <DirectionProvider direction="rtl">
        <div dir="rtl">
          <ToggleGroup aria-label="Text alignment">
            <ToggleGroupItem value="a" aria-label="First">A</ToggleGroupItem>
            <ToggleGroupItem value="b" aria-label="Second" disabled>B</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </DirectionProvider>,
    )
    await user.tab()
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("button", { name: "Second" })).toHaveFocus()
  })

  it("Tab enters on the first item, then on the one focused last", async () => {
    const user = userEvent.setup()
    render(
      <>
        <ToggleGroupSingleExample />
        <button type="button">After</button>
      </>,
    )
    await user.tab()
    expect(screen.getByRole("button", { name: "Align left" })).toHaveFocus()
    await user.keyboard("{ArrowRight}{ArrowRight}")
    await user.tab()
    await user.tab({ shift: true })
    expect(screen.getByRole("button", { name: "Align right" })).toHaveFocus()
  })

  it("a disabled group keeps its items focusable, and none of them changes", async () => {
    const user = userEvent.setup()
    render(
      <ToggleGroup aria-label="Text alignment" disabled>
        <ToggleGroupItem value="left" aria-label="Align left">L</ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Align right">R</ToggleGroupItem>
      </ToggleGroup>,
    )
    const group = screen.getByRole("group", { name: "Text alignment" })
    expect(group).toHaveAttribute("aria-disabled", "true")
    for (const item of screen.getAllByRole("button")) {
      expect(item).not.toBeDisabled()
      expect(item).toHaveAttribute("aria-disabled", "true")
    }
    await user.tab()
    expect(screen.getByRole("button", { name: "Align left" })).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("button", { name: "Align right" })).toHaveFocus()
    await user.keyboard(" ")
    await user.click(screen.getByRole("button", { name: "Align left" }))
    expect(pressed("Align left")).toBe("false")
    expect(pressed("Align right")).toBe("false")
  })

  it("passes variant, size, shape and fill from the group to every item", () => {
    render(
      <ToggleGroup aria-label="Saved" variant="outline" size="sm" shape="pill" fill spacing={0}>
        <ToggleGroupItem value="a" aria-label="A">A</ToggleGroupItem>
        <ToggleGroupItem value="b" aria-label="B">B</ToggleGroupItem>
      </ToggleGroup>,
    )
    const group = screen.getByRole("group", { name: "Saved" })
    expect(group).toHaveAttribute("data-spacing", "0")
    expect(group).toHaveAttribute("data-shape", "pill")
    for (const item of screen.getAllByRole("button")) {
      expect(item).toHaveAttribute("data-variant", "outline")
      expect(item).toHaveAttribute("data-size", "sm")
      expect(item).toHaveAttribute("data-shape", "pill")
      expect(item).toHaveAttribute("data-fill")
    }
  })

  it("warns in development when the group has no name", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <ToggleGroup>
        <ToggleGroupItem value="a" aria-label="A">A</ToggleGroupItem>
      </ToggleGroup>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI ToggleGroup: it has no name"), expect.anything())
    warn.mockRestore()
  })

  it("Tab enters on the first item that is not disabled", async () => {
    const user = userEvent.setup()
    render(
      <ToggleGroup aria-label="Text alignment">
        <ToggleGroupItem value="left" aria-label="Align left" disabled>L</ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center">C</ToggleGroupItem>
      </ToggleGroup>,
    )
    await user.tab()
    expect(screen.getByRole("button", { name: "Align center" })).toHaveFocus()
  })

  it("the arrows wrap from the last item to the first and back, and only move focus", async () => {
    const user = userEvent.setup()
    render(<ToggleGroupSingleExample />)
    await user.tab()
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("button", { name: "Align right" })).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("button", { name: "Align left" })).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("button", { name: "Align center" })).toHaveFocus()
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("button", { name: "Align left" })).toHaveFocus()
    expect(pressed("Align left")).toBe("true")
    expect(pressed("Align right")).toBe("false")
  })

  it("loopFocus={false} stops the arrows at the ends", async () => {
    const user = userEvent.setup()
    render(
      <ToggleGroup aria-label="Text alignment" loopFocus={false}>
        <ToggleGroupItem value="left" aria-label="Align left">L</ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Align right">R</ToggleGroupItem>
      </ToggleGroup>,
    )
    await user.tab()
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("button", { name: "Align left" })).toHaveFocus()
    await user.keyboard("{ArrowRight}{ArrowRight}")
    expect(screen.getByRole("button", { name: "Align right" })).toHaveFocus()
  })

  it("Home and End go to the first and last item", async () => {
    const user = userEvent.setup()
    render(<ToggleGroupDemoExample />)
    await user.tab()
    await user.keyboard("{End}")
    expect(screen.getByRole("button", { name: "Underline" })).toHaveFocus()
    await user.keyboard("{Home}")
    expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus()
  })

  it("in a vertical group Down and Up move between items, Left and Right do not", async () => {
    const user = userEvent.setup()
    render(<ToggleGroupOutlineExample />)
    const density = screen.getByRole("group", { name: "Density" })
    expect(density).toHaveAttribute("data-orientation", "vertical")
    screen.getByRole("button", { name: "Comfortable" }).focus()
    await user.keyboard("{ArrowUp}")
    expect(screen.getByRole("button", { name: "Compact" })).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("button", { name: "Compact" })).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    expect(screen.getByRole("button", { name: "Comfortable" })).toHaveFocus()
  })

  it("Space and Enter press and release the focused item, and focus stays on it", async () => {
    const user = userEvent.setup()
    render(<ToggleGroupDemoExample />)
    await user.tab()
    await user.keyboard("{ArrowRight}{Enter}")
    expect(pressed("Italic")).toBe("true")
    await user.keyboard(" ")
    expect(pressed("Italic")).toBe("false")
    expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus()
  })

  it("the controlled group reports each change and shows the value it is given", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = React.useState<string[]>(["left"])
      return (
        <ToggleGroup aria-label="Text alignment" value={value} onValueChange={setValue}>
          <ToggleGroupItem value="left" aria-label="Align left">L</ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="Align right">R</ToggleGroupItem>
        </ToggleGroup>
      )
    }
    render(<Controlled />)
    await user.click(screen.getByRole("button", { name: "Align right" }))
    expect(pressed("Align right")).toBe("true")
    expect(pressed("Align left")).toBe("false")
  })

  it("an item keeps its own variant, size and fill where the group sets none", () => {
    render(
      <ToggleGroup aria-label="Saved">
        <ToggleGroupItem value="a" aria-label="A" variant="outline" size="lg" fill>A</ToggleGroupItem>
      </ToggleGroup>,
    )
    const item = screen.getByRole("button", { name: "A" })
    expect(item).toHaveAttribute("data-variant", "outline")
    expect(item).toHaveAttribute("data-size", "lg")
    expect(item).toHaveAttribute("data-fill")
  })

  it("the examples' sizes and shape reach every item", () => {
    render(<ToggleGroupSizesExample />)
    for (const size of ["xs", "sm", "default", "lg"]) {
      for (const item of screen.getByRole("group", { name: `View, ${size}` }).querySelectorAll("button")) {
        expect(item).toHaveAttribute("data-size", size)
        expect(item).toHaveAttribute("data-shape", "pill")
      }
    }
  })

  it("fill on the group marks every item, and pressing one keeps its name", async () => {
    const user = userEvent.setup()
    render(<ToggleGroupItemStateExample />)
    for (const item of screen.getAllByRole("button")) expect(item).toHaveAttribute("data-fill")
    await user.click(screen.getByRole("button", { name: "Bookmark" }))
    expect(pressed("Bookmark")).toBe("true")
    expect(pressed("Star")).toBe("true")
  })

  it("the disabled example's item is described by its tooltip and never changes", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<ToggleGroupDisabledExample />)
    await user.tab()
    await user.keyboard("{ArrowRight}{ArrowRight}")
    const justify = screen.getByRole("button", { name: "Justify" })
    expect(justify).toHaveFocus()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Justify needs a column wider than 40 characters")
    expect(justify).toHaveAccessibleDescription("Justify needs a column wider than 40 characters")
    await user.keyboard(" ")
    expect(pressed("Justify")).toBe("false")
    expect(pressed("Align left")).toBe("true")
  })

  it("does not warn inside a Toolbar, which names the row", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Toolbar aria-label="Formatting">
        <ToggleGroup>
          <ToggleGroupItem value="a" aria-label="A">A</ToggleGroupItem>
        </ToggleGroup>
      </Toolbar>,
    )
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("YolkUI ToggleGroup"), expect.anything())
    warn.mockRestore()
  })

  it("has no axe violations at rest, with items switched, and with the disabled item's tooltip open", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <>
        <ToggleGroupDemoExample />
        <ToggleGroupSingleExample />
        <ToggleGroupOutlineExample />
        <ToggleGroupSizesExample />
        <ToggleGroupItemStateExample />
        <ToggleGroupDisabledExample />
      </>,
    )
    await expectNoA11yViolations(container)
    for (const item of screen.getAllByRole("button")) if (item.getAttribute("aria-disabled") !== "true") await user.click(item)
    await expectNoA11yViolations(container)
    screen.getByRole("button", { name: "Justify" }).focus()
    const tip = await screen.findByRole("tooltip")
    await expectNoA11yViolations(container)
    await expectNoA11yViolations(tip)
  })
})
