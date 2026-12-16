import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import SegmentedControlDemo from "@/components/examples/segmented-control-demo"
import SegmentedControlDisabled from "@/components/examples/segmented-control-disabled"
import SegmentedControlFullWidth from "@/components/examples/segmented-control-full-width"
import SegmentedControlIcons from "@/components/examples/segmented-control-icons"
import SegmentedControlRtl from "@/components/examples/segmented-control-rtl"
import SegmentedControlSizes from "@/components/examples/segmented-control-sizes"
import { FieldLegend, FieldSet } from "@/components/ui/field"
import { expectNoA11yViolations } from "./a11y"

function Range(props: React.ComponentProps<typeof SegmentedControl>) {
  return (
    <SegmentedControl aria-label="Range" {...props}>
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
  )
}

describe("SegmentedControl", () => {
  it("is a named radio group with one radio per item", () => {
    render(<Range defaultValue="week" />)
    expect(screen.getByRole("radiogroup", { name: "Range" })).toBeInTheDocument()
    expect(screen.getAllByRole("radio")).toHaveLength(3)
    expect(screen.getByRole("radio", { name: "Week" })).toBeChecked()
  })

  it("selects the first item when given no value", () => {
    render(<Range />)
    expect(screen.getByRole("radio", { name: "Day" })).toBeChecked()
  })

  it("skips a disabled first item when given no value", () => {
    render(
      <SegmentedControl aria-label="Delivery">
        <SegmentedControlItem value="same-day" disabled>
          Same day
        </SegmentedControlItem>
        <SegmentedControlItem value="standard">Standard</SegmentedControlItem>
      </SegmentedControl>,
    )
    expect(screen.getByRole("radio", { name: "Standard" })).toBeChecked()
  })

  it("finds the first item inside a wrapper", () => {
    render(
      <SegmentedControl aria-label="Range">
        <span>
          <SegmentedControlItem value="day">Day</SegmentedControlItem>
        </span>
        <SegmentedControlItem value="week">Week</SegmentedControlItem>
      </SegmentedControl>,
    )
    expect(screen.getByRole("radio", { name: "Day" })).toBeChecked()
  })

  it("warns in development when no item has the value", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Range value="year" />)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("no item is selected"))
    warn.mockRestore()
  })

  it("arrow keys follow DirectionProvider in right to left", async () => {
    const user = userEvent.setup()
    render(
      <DirectionProvider direction="rtl">
        <div dir="rtl">
          <Range defaultValue="day" />
        </div>
      </DirectionProvider>,
    )
    await user.tab()
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("radio", { name: "Week" })).toBeChecked()
  })

  it("is never empty: clicking the selected item keeps it selected", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Range defaultValue="day" onValueChange={onValueChange} />)
    await user.click(screen.getByRole("radio", { name: "Day" }))
    expect(screen.getByRole("radio", { name: "Day" })).toBeChecked()
    await user.click(screen.getByRole("radio", { name: "Month" }))
    expect(screen.getByRole("radio", { name: "Month" })).toBeChecked()
    expect(screen.getByRole("radio", { name: "Day" })).not.toBeChecked()
    expect(onValueChange).toHaveBeenLastCalledWith("month", expect.anything())
  })

  it("arrow keys move and select", async () => {
    const user = userEvent.setup()
    render(<Range defaultValue="day" />)
    await user.tab()
    expect(screen.getByRole("radio", { name: "Day" })).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("radio", { name: "Week" })).toHaveFocus()
    expect(screen.getByRole("radio", { name: "Week" })).toBeChecked()
  })

  it("a disabled item stays focusable: arrows land on it, never select it, and move on", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <SegmentedControl aria-label="Delivery" defaultValue="standard" onValueChange={onValueChange}>
        <SegmentedControlItem value="standard">Standard</SegmentedControlItem>
        <SegmentedControlItem value="same-day" disabled>
          Same day
        </SegmentedControlItem>
        <SegmentedControlItem value="express">Express</SegmentedControlItem>
      </SegmentedControl>,
    )
    const sameDay = screen.getByRole("radio", { name: "Same day" })
    expect(sameDay).toHaveAttribute("aria-disabled", "true")
    await user.click(screen.getByRole("radio", { name: "Standard" }))
    await user.keyboard("{ArrowRight}")
    expect(sameDay).toHaveFocus()
    expect(screen.getByRole("radio", { name: "Standard" })).toBeChecked()
    await user.keyboard(" ")
    expect(sameDay).not.toBeChecked()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("radio", { name: "Express" })).toHaveFocus()
    expect(screen.getByRole("radio", { name: "Express" })).toBeChecked()
    await user.click(sameDay)
    expect(sameDay).not.toBeChecked()
    expect(onValueChange).not.toHaveBeenCalledWith("same-day", expect.anything())
  })

  it("a disabled item in a Tooltip is described by it", async () => {
    render(
      <SegmentedControl aria-label="Delivery" defaultValue="standard">
        <SegmentedControlItem value="standard">Standard</SegmentedControlItem>
        <Tooltip>
          <TooltipTrigger render={<SegmentedControlItem value="same-day" disabled />}>Same day</TooltipTrigger>
          <TooltipContent>Only for orders placed before 14:00</TooltipContent>
        </Tooltip>
      </SegmentedControl>,
    )
    expect(await screen.findByRole("radio", { name: "Same day" })).toHaveAccessibleDescription("Only for orders placed before 14:00")
  })

  it("a disabled item is left out of the form, even when selected", () => {
    const { container } = render(
      <form>
        <SegmentedControl aria-label="Delivery" name="d" defaultValue="same">
          <SegmentedControlItem value="standard">Standard</SegmentedControlItem>
          <SegmentedControlItem value="same" disabled>
            Same day
          </SegmentedControlItem>
        </SegmentedControl>
      </form>,
    )
    expect(new FormData(container.querySelector("form")!).get("d")).toBeNull()
  })

  it("a disabled control marks every item disabled", () => {
    render(
      <SegmentedControl aria-label="View" disabled>
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="board">Board</SegmentedControlItem>
      </SegmentedControl>,
    )
    for (const item of screen.getAllByRole("radio")) expect(item).toHaveAttribute("data-disabled")
  })

  it("follows a controlled value", () => {
    const { rerender } = render(<Range value="day" />)
    expect(screen.getByRole("radio", { name: "Day" })).toBeChecked()
    rerender(<Range value="month" />)
    expect(screen.getByRole("radio", { name: "Month" })).toBeChecked()
  })

  it("exposes size and shape", () => {
    render(<Range size="sm" shape="pill" />)
    const group = screen.getByRole("radiogroup", { name: "Range" })
    expect(group).toHaveAttribute("data-size", "sm")
    expect(group).toHaveAttribute("data-shape", "pill")
    expect(group).toHaveClass("rounded-full", "[--segment-h:--spacing(8)]")
  })

  it("readOnly keeps the value on a click and on the arrows, and focus still moves", async () => {
    const user = userEvent.setup()
    render(<Range defaultValue="week" readOnly />)
    await user.click(screen.getByRole("radio", { name: "Day" }))
    expect(screen.getByRole("radio", { name: "Week" })).toBeChecked()
    screen.getByRole("radio", { name: "Week" }).focus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("radio", { name: "Month" })).toHaveFocus()
    expect(screen.getByRole("radio", { name: "Week" })).toBeChecked()
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-readonly", "true")
  })

  it("Tab enters on the selected item and Shift+Tab leaves the group", async () => {
    const user = userEvent.setup()
    render(
      <>
        <button type="button">Before</button>
        <SegmentedControlDemo />
        <button type="button">After</button>
      </>,
    )
    await user.tab()
    await user.tab()
    expect(screen.getByRole("radio", { name: "Week" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole("radio", { name: "Week" })).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole("button", { name: "Before" })).toHaveFocus()
  })

  it("with a value no item has, Tab enters on the first item", async () => {
    const user = userEvent.setup()
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Range value="year" />)
    await user.tab()
    expect(screen.getByRole("radio", { name: "Day" })).toHaveFocus()
    warn.mockRestore()
  })

  it("Space selects the focused item when it is not selected", async () => {
    const user = userEvent.setup()
    render(<SegmentedControlDemo />)
    screen.getByRole("radio", { name: "Month" }).focus()
    await user.keyboard(" ")
    expect(screen.getByRole("radio", { name: "Month" })).toBeChecked()
    expect(screen.getByRole("radio", { name: "Week" })).not.toBeChecked()
  })

  it("Down and Up move and select as Right and Left do, looping", async () => {
    const user = userEvent.setup()
    render(<SegmentedControlDemo />)
    await user.tab()
    await user.keyboard("{ArrowDown}")
    expect(screen.getByRole("radio", { name: "Month" })).toHaveFocus()
    expect(screen.getByRole("radio", { name: "Month" })).toBeChecked()
    await user.keyboard("{ArrowDown}")
    expect(screen.getByRole("radio", { name: "Day" })).toBeChecked()
    await user.keyboard("{ArrowUp}")
    expect(screen.getByRole("radio", { name: "Month" })).toBeChecked()
  })

  it("each item is named by its text or its aria-label", () => {
    render(<SegmentedControlIcons />)
    for (const name of ["Light", "Dark", "System", "List", "Grid"]) expect(screen.getByRole("radio", { name })).toBeInTheDocument()
  })

  it("every docs example names its group", () => {
    render(
      <>
        <SegmentedControlDemo />
        <SegmentedControlDisabled />
        <SegmentedControlFullWidth />
        <SegmentedControlIcons />
        <SegmentedControlRtl />
        <SegmentedControlSizes />
      </>,
    )
    for (const group of screen.getAllByRole("radiogroup")) expect(group).toHaveAccessibleName()
  })

  it("warns in development when the group has no name", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <SegmentedControl>
        <SegmentedControlItem value="a">A</SegmentedControlItem>
      </SegmentedControl>,
    )
    await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI SegmentedControl: the group has no name"), expect.anything()))
    warn.mockRestore()
  })

  it("stays quiet when named, or inside a FieldSet with a legend", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <>
        <SegmentedControlDemo />
        <FieldSet>
          <FieldLegend>Range</FieldLegend>
          <SegmentedControl>
            <SegmentedControlItem value="a">A</SegmentedControlItem>
          </SegmentedControl>
        </FieldSet>
      </>,
    )
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("YolkUI SegmentedControl"), expect.anything())
    warn.mockRestore()
  })

  it("has no axe violations in every example, after a change, and with the disabled item's tooltip open", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <>
        <SegmentedControlDemo />
        <SegmentedControlDisabled />
        <SegmentedControlFullWidth />
        <SegmentedControlIcons />
        <SegmentedControlRtl />
        <SegmentedControlSizes />
      </>,
    )
    await expectNoA11yViolations(container)
    await user.click(within(screen.getByRole("radiogroup", { name: "Range" })).getByRole("radio", { name: "Month" }))
    await expectNoA11yViolations(container)
    screen.getByRole("radio", { name: "Same day" }).focus()
    const tip = await screen.findByRole("tooltip")
    await expectNoA11yViolations(container)
    await expectNoA11yViolations(tip)
  })
})
