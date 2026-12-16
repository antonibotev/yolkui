import * as React from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import PopoverDemoExample from "@/components/examples/popover-demo"
import PopoverActionsExample from "@/components/examples/popover-actions"
import PopoverAlignExample from "@/components/examples/popover-align"
import PopoverRtlExample from "@/components/examples/popover-rtl"
import PopoverSideExample from "@/components/examples/popover-side"
import SelectDemo from "@/components/examples/select-demo"
import DropdownMenuDemo from "@/components/examples/dropdown-menu-demo"
import ComboboxDemo from "@/components/examples/combobox-demo"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import CalendarDatePickerExample from "@/components/examples/calendar-date-picker"
import { expectNoA11yViolations } from "./a11y"

function Basic(props: { className?: string }) {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Dimensions</PopoverTrigger>
      <PopoverContent className={props.className}>
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>Set the size of the layer.</PopoverDescription>
        </PopoverHeader>
        <input aria-label="Width" defaultValue="100%" />
        <PopoverClose render={<Button size="sm" />}>Done</PopoverClose>
      </PopoverContent>
    </Popover>
  )
}

// A Popover trigger that a Tooltip renders: one button, both popups.
function PopoverTriggerWithin(props: React.ComponentProps<"button">) {
  return (
    <Popover>
      <PopoverTrigger {...props} render={<Button variant="outline" />}>
        Dimensions
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Dimensions</PopoverTitle>
      </PopoverContent>
    </Popover>
  )
}

describe("Popover", () => {
  describe("opening and closing", () => {
    it("opens on a click, a dialog named and described by its title and description", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const trigger = screen.getByRole("button", { name: "Dimensions" })
      expect(trigger).toHaveAttribute("aria-expanded", "false")
      expect(trigger).toHaveAttribute("aria-haspopup", "dialog")
      await user.click(trigger)
      const popup = await screen.findByRole("dialog", { name: "Dimensions" })
      expect(popup).toHaveAccessibleDescription("Set the size of the layer.")
      expect(trigger).toHaveAttribute("aria-expanded", "true")
      expect(popup).toHaveAttribute("data-slot", "popover-content")
    })

    it("opens with Enter and with Space from the keyboard", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const trigger = screen.getByRole("button", { name: "Dimensions" })
      for (const key of ["{Enter}", " "]) {
        trigger.focus()
        await user.keyboard(key)
        await screen.findByRole("dialog")
        await user.keyboard("{Escape}")
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      }
    })

    it("closes on Escape and returns focus to the trigger", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const trigger = screen.getByRole("button", { name: "Dimensions" })
      await user.click(trigger)
      await screen.findByRole("dialog")
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(trigger).toHaveFocus()
    })

    it("closes on a second click on its trigger", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const trigger = screen.getByRole("button", { name: "Dimensions" })
      await user.click(trigger)
      await screen.findByRole("dialog")
      await user.click(trigger)
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(trigger).toHaveAttribute("aria-expanded", "false")
    })

    it("closes from a PopoverClose inside", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      await user.click(screen.getByRole("button", { name: "Dimensions" }))
      const popup = await screen.findByRole("dialog")
      await user.click(within(popup).getByRole("button", { name: "Done" }))
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    })

    it("closes on a click outside", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Basic />
          <button type="button">Elsewhere</button>
        </>,
      )
      await user.click(screen.getByRole("button", { name: "Dimensions" }))
      await screen.findByRole("dialog")
      await user.click(screen.getByRole("button", { name: "Elsewhere" }))
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    })

    it("follows open when controlled and reports each change with onOpenChange, saying why", async () => {
      const user = userEvent.setup()
      const reasons: string[] = []
      function Controlled() {
        const [open, setOpen] = React.useState(false)
        return (
          <Popover
            open={open}
            onOpenChange={(next, details) => {
              reasons.push(`${next} ${details.reason}`)
              setOpen(next)
            }}
          >
            <PopoverTrigger>Open</PopoverTrigger>
            <PopoverContent aria-label="Probe">
              <PopoverClose>Done</PopoverClose>
            </PopoverContent>
          </Popover>
        )
      }
      render(<Controlled />)
      await user.click(screen.getByRole("button", { name: "Open" }))
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(reasons).toEqual(["true trigger-press", "false escape-key"])
    })

    it("stays closed when controlled and the change is not taken", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      render(
        <Popover open={false} onOpenChange={onOpenChange}>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent aria-label="Probe" />
        </Popover>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything())
      expect(screen.queryByRole("dialog")).toBeNull()
    })
  })

  describe("focus and keyboard", () => {
    it("moves focus to the first control inside when it opens", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      await user.click(screen.getByRole("button", { name: "Dimensions" }))
      await waitFor(() => expect(screen.getByRole("textbox", { name: "Width" })).toHaveFocus())
    })

    it("lets Tab leave it: past the last control it closes and focus goes on after the trigger", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Basic />
          <button>After</button>
        </>,
      )
      await user.click(screen.getByRole("button", { name: "Dimensions" }))
      await waitFor(() => expect(screen.getByRole("textbox", { name: "Width" })).toHaveFocus())
      await user.tab()
      expect(screen.getByRole("button", { name: "Done" })).toHaveFocus()
      await user.tab()
      await waitFor(() => expect(screen.getByRole("button", { name: "After" })).toHaveFocus())
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    })

    it("focuses the popover itself when opened by touch, so no keyboard pops up", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      await user.pointer({
        keys: "[TouchA]",
        target: screen.getByRole("button", { name: "Dimensions" }),
      })
      const popup = await screen.findByRole("dialog")
      await waitFor(() => expect(popup).toHaveFocus())
    })
  })

  describe("disabled", () => {
    it("a disabled trigger stays focusable and never opens", async () => {
      const user = userEvent.setup()
      render(
        <Popover>
          <PopoverTrigger render={<Button disabled />}>Share</PopoverTrigger>
          <PopoverContent aria-label="Share">…</PopoverContent>
        </Popover>,
      )
      const trigger = screen.getByRole("button", { name: "Share" })
      expect(trigger).toHaveAttribute("aria-disabled", "true")
      expect(trigger).not.toHaveAttribute("disabled")
      await user.tab()
      expect(trigger).toHaveFocus()
      await user.click(trigger)
      await user.keyboard("{Enter}")
      expect(screen.queryByRole("dialog")).toBeNull()
    })
  })

  describe("modal", () => {
    it("leaves the page usable while open: nothing behind is hidden from readers", async () => {
      const user = userEvent.setup()
      render(
        <>
          <main>
            <button>Page</button>
          </main>
          <Basic />
        </>,
      )
      await user.click(screen.getByRole("button", { name: "Dimensions" }))
      await screen.findByRole("dialog")
      expect(screen.getByRole("button", { name: "Page" }).closest("[aria-hidden=true], [inert]")).toBeNull()
    })

    it("with modal, hides the page behind from readers and keeps Tab inside", async () => {
      const user = userEvent.setup()
      render(
        <>
          <main>
            <button>Page</button>
          </main>
          <Popover modal>
            <PopoverTrigger>Open</PopoverTrigger>
            <PopoverContent aria-label="Modal probe">
              <input aria-label="Name" />
              <PopoverClose>Close</PopoverClose>
            </PopoverContent>
          </Popover>
        </>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      const popup = await screen.findByRole("dialog")
      expect(screen.getByRole("button", { name: "Page", hidden: true }).closest("[aria-hidden=true], [inert]")).not.toBeNull()
      for (let i = 0; i < 4; i++) {
        await user.tab()
        await waitFor(() => expect(popup.contains(document.activeElement)).toBe(true))
      }
    })
  })

  describe("structure", () => {
    it("keeps the trigger's own slot when rendered as a Button, and sets its own otherwise", () => {
      render(
        <>
          <Popover>
            <PopoverTrigger render={<Button />}>Rendered</PopoverTrigger>
          </Popover>
          <Popover>
            <PopoverTrigger>Plain</PopoverTrigger>
          </Popover>
        </>,
      )
      expect(screen.getByRole("button", { name: "Rendered" })).toHaveAttribute("data-slot", "button")
      expect(screen.getByRole("button", { name: "Plain" })).toHaveAttribute("data-slot", "popover-trigger")
    })

    it("keeps data-popover-close on a PopoverClose rendered as a Button", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      await user.click(screen.getByRole("button", { name: "Dimensions" }))
      const done = await screen.findByRole("button", { name: "Done" })
      expect(done).toHaveAttribute("data-popover-close")
      expect(done).toHaveAttribute("data-slot", "button")
    })

    it("takes className as a function of the state", async () => {
      const user = userEvent.setup()
      render(
        <Popover>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent className={(state) => (state.open ? "is-open" : undefined)} aria-label="Probe" />
        </Popover>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      expect((await screen.findByRole("dialog")).className).toContain("is-open")
    })
  })

  describe("our parts", () => {
    it("has the surface every popup has: 8 round, 16 inside, the popover fill, hairline and shadow token", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      await user.click(screen.getByRole("button", { name: "Dimensions" }))
      const popup = await screen.findByRole("dialog")
      for (const name of ["rounded-lg", "p-4", "w-72", "gap-4", "bg-popover", "ring-hairline", "shadow-(--popover-shadow)"]) {
        expect(popup.className).toContain(name)
      }
    })

    it("lets a className replace the width and padding (a Calendar in it)", async () => {
      const user = userEvent.setup()
      render(<Basic className="w-auto p-0" />)
      await user.click(screen.getByRole("button", { name: "Dimensions" }))
      const popup = await screen.findByRole("dialog")
      expect(popup.className).toContain("w-auto")
      expect(popup.className).toContain("p-0")
      expect(popup.className).not.toMatch(/(^|\s)p-4(\s|$)/)
      expect(popup.className).not.toMatch(/(^|\s)w-72(\s|$)/)
    })
  })

  describe("popups inside and around it", () => {
    it("inside a Dialog: the first Escape closes only the popover, the second the dialog", async () => {
      const user = userEvent.setup()
      render(
        <Dialog>
          <DialogTrigger>Settings</DialogTrigger>
          <DialogContent>
            <DialogTitle>Settings</DialogTitle>
            <Basic />
          </DialogContent>
        </Dialog>,
      )
      await user.click(screen.getByRole("button", { name: "Settings" }))
      await screen.findByRole("dialog", { name: "Settings" })
      const trigger = screen.getByRole("button", { name: "Dimensions" })
      await user.click(trigger)
      await screen.findByRole("dialog", { name: "Dimensions" })
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("dialog", { name: "Dimensions" })).toBeNull())
      expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument()
      expect(trigger).toHaveFocus()
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    })

    it("never closes on a pick in a Select, Dropdown Menu or Combobox inside, and Escape on their list closes only the list", async () => {
      const user = userEvent.setup()
      render(
        <Popover>
          <PopoverTrigger>Settings</PopoverTrigger>
          <PopoverContent aria-label="Settings">
            <SelectDemo />
            <DropdownMenuDemo />
            <ComboboxDemo />
          </PopoverContent>
        </Popover>,
      )
      await user.click(screen.getByRole("button", { name: "Settings" }))
      const popup = await screen.findByRole("dialog", { name: "Settings" })
      const select = within(popup).getByRole("combobox", { name: "Fruit" })
      await user.click(select)
      await user.click(await screen.findByRole("option", { name: "Apple" }))
      await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
      expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument()

      await user.click(select)
      await screen.findByRole("listbox")
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
      expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument()

      const menuButton = within(popup)
        .getAllByRole("button")
        .find((b) => b.getAttribute("aria-haspopup") === "menu")!
      await user.click(menuButton)
      const item = (await screen.findAllByRole("menuitem"))[0]
      await user.click(item)
      await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
      expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument()

      const field = within(popup)
        .getAllByRole("combobox")
        .find((c) => c.tagName === "INPUT")!
      await user.click(field)
      await user.keyboard("{ArrowDown}")
      await screen.findByRole("listbox")
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
      expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument()
    })

    it("shares one button with a Tooltip: described by it, and opens on a click", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <Tooltip>
          <TooltipTrigger render={<PopoverTriggerWithin />} />
          <TooltipContent>Change the size of the layer</TooltipContent>
        </Tooltip>,
      )
      const trigger = screen.getByRole("button", { name: "Dimensions" })
      expect(trigger).toHaveAttribute("aria-haspopup", "dialog")
      await user.hover(trigger)
      await waitFor(() => expect(trigger).toHaveAccessibleDescription("Change the size of the layer"))
      await user.click(trigger)
      expect(await screen.findByRole("dialog", { name: "Dimensions" })).toBeInTheDocument()
    })
  })

  describe("name warning", () => {
    let warn: ReturnType<typeof vi.spyOn>
    beforeEach(() => {
      warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    })
    afterEach(() => warn.mockRestore())

    it("warns in development when it has no title and no aria-label", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <Popover>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent>Nothing names this.</PopoverContent>
        </Popover>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("PopoverContent: give it a PopoverTitle")))
    })

    it(
      "warns when a modal popover has no PopoverClose (Base UI then keeps no focus in it)",
      { tags: ["@enhancement"] },
      async () => {
        const user = userEvent.setup()
        render(
          <Popover modal>
            <PopoverTrigger>Open</PopoverTrigger>
            <PopoverContent aria-label="Modal probe">…</PopoverContent>
          </Popover>,
        )
        await user.click(screen.getByRole("button", { name: "Open" }))
        await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("a modal popover needs a PopoverClose")))
      },
    )

    it("is quiet for a modal popover with a hidden PopoverClose, which keeps focus inside", async () => {
      const user = userEvent.setup()
      render(
        <Popover modal>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent aria-label="Modal probe">
            <input aria-label="Name" />
            <PopoverClose className="sr-only">Close</PopoverClose>
          </PopoverContent>
        </Popover>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      const field = await screen.findByRole("textbox", { name: "Name" })
      await waitFor(() => expect(field).toHaveFocus())
      await user.tab()
      expect(screen.getByRole("button", { name: "Close" })).toHaveFocus()
      // Past the last control Base UI's focus guard sends focus back to the first.
      await user.tab()
      await waitFor(() => expect(field).toHaveFocus())
      await new Promise((resolve) => setTimeout(resolve, 30))
      expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("modal popover"))
    })

    it("stays quiet with a title or an aria-label", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Basic />
          <Popover>
            <PopoverTrigger>Labelled</PopoverTrigger>
            <PopoverContent aria-label="Choose a date">…</PopoverContent>
          </Popover>
        </>,
      )
      await user.click(screen.getByRole("button", { name: "Dimensions" }))
      await screen.findByRole("dialog", { name: "Dimensions" })
      await user.keyboard("{Escape}")
      await user.click(screen.getByRole("button", { name: "Labelled" }))
      await screen.findByRole("dialog", { name: "Choose a date" })
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("PopoverContent"))
    })
  })
})

describe("Popover examples", () => {
  it("demo: a form whose fields are named by their labels, no axe violations open", async () => {
    const user = userEvent.setup()
    const { container } = render(<PopoverDemoExample />)
    await expectNoA11yViolations(container)
    await user.click(screen.getByRole("button", { name: "Dimensions" }))
    const popup = await screen.findByRole("dialog", { name: "Dimensions" })
    expect(within(popup).getByRole("textbox", { name: "Width" })).toHaveValue("100%")
    expect(within(popup).getByRole("textbox", { name: "Max. width" })).toBeInTheDocument()
    await expectNoA11yViolations(document.body)
  })

  it("actions: Cancel and Send close it", async () => {
    const user = userEvent.setup()
    render(<PopoverActionsExample />)
    await user.click(screen.getByRole("button", { name: "Feedback" }))
    const popup = await screen.findByRole("dialog", { name: "Send feedback" })
    await user.type(within(popup).getByRole("textbox", { name: "Your feedback" }), "More examples")
    await expectNoA11yViolations(document.body)
    await user.click(within(popup).getByRole("button", { name: "Send" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("align: each button opens its own popover", async () => {
    const user = userEvent.setup()
    const { container } = render(<PopoverAlignExample />)
    await expectNoA11yViolations(container)
    await user.click(screen.getByRole("button", { name: "End" }))
    expect(await screen.findByRole("dialog", { name: "Aligned to the end" })).toBeInTheDocument()
  })

  it("side: each button opens its popover on its own side", async () => {
    const user = userEvent.setup()
    const { container } = render(<PopoverSideExample />)
    await expectNoA11yViolations(container)
    await user.click(screen.getByRole("button", { name: "Inline start" }))
    const popup = await screen.findByRole("dialog", {
      name: "On the inline start side",
    })
    await waitFor(() => expect(popup).toHaveAttribute("data-side", "inline-start"))
    await expectNoA11yViolations(document.body)
  })

  it("rtl: start-aligned to the trigger's right edge through DirectionProvider, no axe violations", async () => {
    const user = userEvent.setup()
    const { container } = render(<PopoverRtlExample />)
    await expectNoA11yViolations(container)
    await user.click(screen.getByRole("button", { name: "الأبعاد" }))
    const popup = await screen.findByRole("dialog", { name: "الأبعاد" })
    expect(popup).toHaveAttribute("dir", "rtl")
    // Floating UI reads start and end from the positioner's direction; it is portaled
    // into an LTR body, so DirectionProvider's direction must be on it.
    expect(popup.parentElement).toHaveAttribute("dir", "rtl")
    await expectNoA11yViolations(document.body)
  })
})

describe("Calendar date picker", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 10, 19, 12), toFake: ["Date"] })
  })
  afterEach(() => vi.useRealTimers())

  it("opens a calendar named for screen readers, picks a day, closes and shows it on the button", async () => {
    const user = userEvent.setup()
    const { container } = render(<CalendarDatePickerExample />)
    await expectNoA11yViolations(container)
    const trigger = screen.getByRole("button", {
      name: "Delivery date Pick a date",
    })
    await user.click(trigger)
    const popup = await screen.findByRole("dialog", { name: "Choose a date" })
    expect(popup.className).toContain("p-0")
    // Focus starts on today (the APG date picker), not on the previous-month arrow.
    await waitFor(() => expect(document.activeElement).toHaveAccessibleName(/^Today, Thursday, November 19, 2026/))
    await expectNoA11yViolations(popup)
    await user.click(within(popup).getByRole("button", { name: /November 24, 2026/ }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(screen.getByRole("button", { name: "Delivery date November 24, 2026" })).toHaveFocus()
  })
})
