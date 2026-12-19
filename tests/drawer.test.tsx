// Drawer's behaviour, one test per line of its list. Sources: the WAI-ARIA APG modal
// dialog pattern, Base UI's Drawer (1.8) and our own additions. What needs a real
// browser (the swipe, snap points, the slide, sizes at each edge) is owed to
// e2e/drawer.spec.ts.
import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import DrawerDemo from "@/components/examples/drawer-demo"
import DrawerDialog from "@/components/examples/drawer-dialog"
import DrawerNested from "@/components/examples/drawer-nested"
import DrawerNonModal from "@/components/examples/drawer-non-modal"
import DrawerRtl from "@/components/examples/drawer-rtl"
import DrawerScroll from "@/components/examples/drawer-scroll"
import DrawerSides from "@/components/examples/drawer-sides"
import DrawerSnapPoints from "@/components/examples/drawer-snap-points"
import DrawerSwipeHandleExample from "@/components/examples/drawer-swipe-handle"
import { Button } from "@/components/ui/button"
import {
  createDrawerHandle,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

type RootProps = React.ComponentProps<typeof Drawer>

function Goal({
  description = true,
  contentProps = {},
  ...props
}: RootProps & { description?: boolean; contentProps?: Partial<React.ComponentProps<typeof DrawerContent>> }) {
  return (
    <>
      <button type="button">Before</button>
      <Drawer {...props}>
        <DrawerTrigger>Set a goal</DrawerTrigger>
        <DrawerContent {...contentProps}>
          <DrawerHeader>
            <DrawerTitle>Move goal</DrawerTitle>
            {description ? <DrawerDescription>Set your daily activity goal.</DrawerDescription> : null}
          </DrawerHeader>
          <input aria-label="Calories" defaultValue="350" />
          <DrawerFooter>
            <DrawerClose>Save</DrawerClose>
            <DrawerClose>Cancel</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <button type="button">After</button>
    </>
  )
}

const trigger = () => screen.getByRole("button", { name: "Set a goal" })
const drawer = () => screen.getByRole("dialog")
const popup = () => document.querySelector<HTMLElement>("[data-slot=drawer-popup]")!
const overlay = () => document.querySelector<HTMLElement>("[data-slot=drawer-overlay]")
const open = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(trigger())
  await act(settle)
}
const expectClosed = () => expect(screen.queryByRole("dialog")).toBeNull()

describe("Drawer", () => {
  describe("opening and closing", () => {
    it("starts closed, with nothing in the page but its trigger", () => {
      render(<Goal />)
      expectClosed()
      expect(trigger()).toHaveAttribute("aria-expanded", "false")
      expect(trigger()).toHaveAttribute("aria-haspopup", "dialog")
    })

    it("opens from its trigger, named and described by its title and description", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      const button = trigger()
      await open(user)
      expect(drawer()).toHaveAccessibleName("Move goal")
      expect(drawer()).toHaveAccessibleDescription("Set your daily activity goal.")
      expect(button).toHaveAttribute("aria-expanded", "true")
    })

    it("starts open with defaultOpen", async () => {
      render(<Goal defaultOpen />)
      await act(settle)
      expect(drawer()).toBeInTheDocument()
    })

    it("closes from a DrawerClose inside, a button in the Tab order", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      await open(user)
      const cancel = within(drawer()).getByRole("button", { name: "Cancel" })
      expect(cancel).toHaveAttribute("data-slot", "drawer-close")
      await user.click(cancel)
      await act(settle)
      expectClosed()
      expect(trigger()).toHaveFocus()
    })

    it("closes on Escape and returns focus to the button that opened it", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      await open(user)
      await user.keyboard("{Escape}")
      await act(settle)
      expectClosed()
      expect(trigger()).toHaveFocus()
    })

    it("closes when the backdrop is pressed, and stays open with disablePointerDismissal", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Goal />)
      await open(user)
      await user.click(overlay()!)
      await act(settle)
      expectClosed()
      unmount()

      render(<Goal disablePointerDismissal />)
      await open(user)
      await user.click(overlay()!)
      await act(settle)
      expect(drawer()).toBeInTheDocument()
    })

    it("follows open when controlled and reports each change with its reason", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      function Controlled() {
        const [isOpen, setOpen] = React.useState(false)
        return (
          <Goal
            open={isOpen}
            onOpenChange={(next, details) => {
              onOpenChange(next, details.reason)
              setOpen(next)
            }}
          />
        )
      }
      render(<Controlled />)
      await open(user)
      expect(onOpenChange).toHaveBeenLastCalledWith(true, "trigger-press")
      await user.keyboard("{Escape}")
      await act(settle)
      expect(onOpenChange).toHaveBeenLastCalledWith(false, "escape-key")
      expectClosed()
    })

    it("stays open when a close is canceled", async () => {
      const user = userEvent.setup()
      render(<Goal defaultOpen onOpenChange={(next, details) => (next ? undefined : details.cancel())} />)
      await act(settle)
      await user.keyboard("{Escape}")
      await act(settle)
      expect(drawer()).toBeInTheDocument()
    })

    it("opens from a trigger outside it through a handle", async () => {
      const user = userEvent.setup()
      const handle = createDrawerHandle()
      render(
        <>
          <DrawerTrigger handle={handle}>Open from afar</DrawerTrigger>
          <Drawer handle={handle}>
            <DrawerContent>
              <DrawerTitle>Far drawer</DrawerTitle>
              <DrawerClose>Close</DrawerClose>
            </DrawerContent>
          </Drawer>
        </>,
      )
      await user.click(screen.getByRole("button", { name: "Open from afar" }))
      await act(settle)
      expect(drawer()).toHaveAccessibleName("Far drawer")
    })
  })

  describe("focus and keyboard", () => {
    // Base UI's choice for a drawer: a field focused on open would raise a phone's
    // keyboard over the sheet that has just slid in.
    it("moves focus to the drawer itself when it opens, and Tab from there to the first control", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      await open(user)
      expect(drawer()).toHaveFocus()
      await user.tab()
      expect(screen.getByRole("textbox", { name: "Calories" })).toHaveFocus()
    })

    it("moves Tab through every control inside and from the last back to the first", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      await open(user)
      await user.tab()
      expect(screen.getByRole("textbox", { name: "Calories" })).toHaveFocus()
      await user.tab()
      expect(within(drawer()).getByRole("button", { name: "Save" })).toHaveFocus()
      await user.tab()
      expect(within(drawer()).getByRole("button", { name: "Cancel" })).toHaveFocus()
      await user.tab()
      // Base UI's focus guard at the end hands focus back to the start.
      await waitFor(() => expect(screen.getByRole("textbox", { name: "Calories" })).toHaveFocus())
    })

    it("moves Shift+Tab back through the controls and from the first to the last", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      await open(user)
      await user.tab()
      expect(screen.getByRole("textbox", { name: "Calories" })).toHaveFocus()
      await user.tab({ shift: true })
      // The guard at the start hands focus to the last control.
      await waitFor(() => expect(within(drawer()).getByRole("button", { name: "Cancel" })).toHaveFocus())
      await user.tab({ shift: true })
      expect(within(drawer()).getByRole("button", { name: "Save" })).toHaveFocus()
      await user.tab({ shift: true })
      expect(screen.getByRole("textbox", { name: "Calories" })).toHaveFocus()
    })

    it("keeps Tab inside: the page behind is never reached", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      await open(user)
      for (let press = 0; press < 8; press += 1) {
        await user.tab()
        await waitFor(() => expect(drawer().contains(document.activeElement)).toBe(true))
      }
    })

    it("sends focus where initialFocus and finalFocus say", async () => {
      const user = userEvent.setup()
      function Focus() {
        const cancel = React.useRef<HTMLButtonElement>(null)
        const after = React.useRef<HTMLButtonElement>(null)
        return (
          <>
            <Drawer>
              <DrawerTrigger>Set a goal</DrawerTrigger>
              <DrawerContent initialFocus={cancel} finalFocus={after}>
                <DrawerTitle>Move goal</DrawerTitle>
                <DrawerClose>Save</DrawerClose>
                <DrawerClose ref={cancel}>Cancel</DrawerClose>
              </DrawerContent>
            </Drawer>
            <button type="button" ref={after}>
              Next step
            </button>
          </>
        )
      }
      render(<Focus />)
      await open(user)
      expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus()
      await user.keyboard("{Escape}")
      await act(settle)
      expect(screen.getByRole("button", { name: "Next step" })).toHaveFocus()
    })
  })

  describe("structure", () => {
    it("keeps every part inside the dialog", async () => {
      const user = userEvent.setup()
      render(<Goal showSwipeHandle />)
      await open(user)
      for (const slot of ["drawer-content", "drawer-header", "drawer-title", "drawer-description", "drawer-footer", "drawer-close", "drawer-swipe-handle"]) {
        expect(drawer().querySelector(`[data-slot=${slot}]`), slot).toBeInTheDocument()
      }
      expect(popup()).toBe(drawer())
    })

    it("is named by aria-label when the title should not show", async () => {
      const user = userEvent.setup()
      render(
        <Drawer>
          <DrawerTrigger>Set a goal</DrawerTrigger>
          <DrawerContent aria-label="Filters">
            <DrawerClose>Close</DrawerClose>
          </DrawerContent>
        </Drawer>,
      )
      await open(user)
      expect(drawer()).toHaveAccessibleName("Filters")
    })

    it("leaves aria-describedby off when it has no description", async () => {
      const user = userEvent.setup()
      render(<Goal description={false} />)
      await open(user)
      expect(drawer()).not.toHaveAttribute("aria-describedby")
    })

    it("warns in development when it has no title", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { unmount } = render(
        <Drawer>
          <DrawerTrigger>Set a goal</DrawerTrigger>
          <DrawerContent>
            <DrawerClose>Close</DrawerClose>
          </DrawerContent>
        </Drawer>,
      )
      await open(user)
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /DrawerContent: give it a DrawerTitle/.test(text))).toHaveLength(1)
      unmount()
      warn.mockClear()
      render(<Goal defaultOpen />)
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /DrawerContent/.test(text))).toHaveLength(0)
      warn.mockRestore()
    })

    it("hides the page behind from assistive technology while it is open, never the drawer itself", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      await open(user)
      expect(screen.queryByRole("button", { name: "Before" })).toBeNull()
      expect(screen.queryByRole("button", { name: "After" })).toBeNull()
      expect(drawer().closest("[aria-hidden=true]")).toBeNull()
    })

    it("covers the page with a backdrop when modal, and with none when not", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Goal />)
      await open(user)
      expect(overlay()).toHaveClass("fixed", "inset-0", "bg-black/20", "dark:bg-black/70")
      unmount()
      for (const modal of [false, "trap-focus"] as const) {
        const view = render(<Goal modal={modal} />)
        await open(user)
        expect(overlay(), String(modal)).toBeNull()
        view.unmount()
      }
    })

    it("leaves the page usable when not modal", async () => {
      const user = userEvent.setup()
      render(<Goal modal={false} disablePointerDismissal />)
      await open(user)
      expect(screen.getByRole("button", { name: "After" })).toBeInTheDocument()
      await user.click(screen.getByRole("button", { name: "After" }))
      expect(drawer()).toBeInTheDocument()
    })

    it("gives the trigger and the close button a slot only when they render themselves", async () => {
      const user = userEvent.setup()
      render(
        <Drawer>
          <DrawerTrigger render={<Button variant="outline" />}>Set a goal</DrawerTrigger>
          <DrawerContent>
            <DrawerTitle>Move goal</DrawerTitle>
            <DrawerClose render={<Button />}>Save</DrawerClose>
          </DrawerContent>
        </Drawer>,
      )
      expect(trigger()).toHaveAttribute("data-slot", "button")
      await open(user)
      expect(within(drawer()).getByRole("button", { name: "Save" })).toHaveAttribute("data-slot", "button")
    })
  })

  describe("position and size", () => {
    it("is a bottom sheet by default: across the bottom, its top corners rounded, as tall as its content", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      await open(user)
      expect(popup()).toHaveAttribute("data-swipe-direction", "down")
      expect(popup()).toHaveAttribute("data-swipe-axis", "y")
      expect(popup()).toHaveClass(
        "data-[swipe-direction=down]:bottom-0",
        "data-[swipe-direction=down]:rounded-t-2xl",
        "data-[swipe-axis=y]:inset-x-0",
        "data-[swipe-axis=y]:[--drawer-content-max-height:calc(100dvh-6rem)]",
      )
    })

    it.each([
      ["up", "y", "data-[swipe-direction=up]:top-0", "data-[swipe-direction=up]:rounded-b-2xl"],
      ["left", "x", "data-[swipe-direction=left]:left-0", "data-[swipe-direction=left]:rounded-r-2xl"],
      ["right", "x", "data-[swipe-direction=right]:right-0", "data-[swipe-direction=right]:rounded-l-2xl"],
    ] as const)("swipeDirection %s puts it on that edge", async (direction, axis, edge, corners) => {
      const user = userEvent.setup()
      render(<Goal swipeDirection={direction} />)
      await open(user)
      expect(popup()).toHaveAttribute("data-swipe-direction", direction)
      expect(popup()).toHaveAttribute("data-swipe-axis", axis)
      expect(popup()).toHaveClass(edge, corners)
    })

    it("makes a side drawer three quarters of a phone and 384 from sm up", async () => {
      const user = userEvent.setup()
      render(<Goal swipeDirection="right" />)
      await open(user)
      expect(popup()).toHaveClass("data-[swipe-axis=x]:[--drawer-content-width:75%]", "data-[swipe-axis=x]:sm:[--drawer-content-width:24rem]", "data-[swipe-axis=x]:inset-y-0")
    })

    it("wears Dialog's surface: the popover fill, a hairline and the dialog shadow", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      await open(user)
      expect(popup()).toHaveClass("bg-popover", "text-popover-foreground", "ring-1", "ring-hairline", "shadow-(--dialog-shadow)", "forced-colors:border")
    })

    it("slides in 450ms and not at all under reduced motion", async () => {
      const user = userEvent.setup()
      render(<Goal />)
      await open(user)
      expect(popup()).toHaveClass("duration-450", "motion-reduce:transition-none", "data-starting-style:transform-(--closed-transform)", "data-ending-style:transform-(--closed-transform)")
      expect(overlay()).toHaveClass("motion-reduce:transition-none")
    })

    it("takes a className, string or function, beside its own", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Goal contentProps={{ className: "h-[50vh]" }} />)
      await open(user)
      expect(popup()).toHaveClass("h-[50vh]", "bg-popover")
      unmount()
      render(<Goal contentProps={{ className: (state) => (state.open ? "is-open" : "is-closed") }} />)
      await open(user)
      expect(popup()).toHaveClass("is-open", "bg-popover")
    })
  })

  describe("swipe handle and snap points", () => {
    it("draws no handle by default and one with showSwipeHandle, hidden from a screen reader", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Goal />)
      await open(user)
      expect(document.querySelector("[data-slot=drawer-swipe-handle]")).toBeNull()
      unmount()
      render(<Goal showSwipeHandle />)
      await open(user)
      const handle = document.querySelector("[data-slot=drawer-swipe-handle]")!
      expect(handle).toHaveAttribute("aria-hidden", "true")
      expect(handle.nextElementSibling).toHaveAttribute("data-slot", "drawer-content")
    })

    it("shows the handle with snap points unless told not to", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Goal snapPoints={["12rem", 1]} />)
      await open(user)
      expect(document.querySelector("[data-slot=drawer-swipe-handle]")).toBeInTheDocument()
      expect(popup()).toHaveAttribute("data-snap-points")
      expect(overlay()).toHaveAttribute("data-snap-points")
      unmount()
      render(<Goal snapPoints={["12rem", 1]} showSwipeHandle={false} />)
      await open(user)
      expect(document.querySelector("[data-slot=drawer-swipe-handle]")).toBeNull()
    })

    it("reports a snap point set from a button", async () => {
      const user = userEvent.setup()
      render(<DrawerSnapPoints />)
      await user.click(screen.getByRole("button", { name: "Show the route" }))
      await act(settle)
      await user.click(screen.getByRole("button", { name: "Show every step" }))
      await act(settle)
      expect(screen.getByRole("button", { name: "Show less" })).toBeInTheDocument()
      expect(popup()).toHaveAttribute("data-expanded")
    })
  })

  describe("nested", () => {
    it("marks the first drawer as behind while a second is open over it", async () => {
      const user = userEvent.setup()
      render(<DrawerNested />)
      await user.click(screen.getByRole("button", { name: "Edit profile" }))
      await act(settle)
      const first = popup()
      expect(first).not.toHaveAttribute("data-nested-drawer-open")
      await user.click(within(first).getByRole("button", { name: "Delete account" }))
      await act(settle)
      expect(first).toHaveAttribute("data-nested-drawer-open")
      expect(first).toHaveClass("data-nested-drawer-open:brightness-95", "dark:data-nested-drawer-open:brightness-75")
      expect(screen.getByRole("dialog", { name: "Delete your account?" })).toBeInTheDocument()
    })

    it("closes only the front drawer on Escape", async () => {
      const user = userEvent.setup()
      render(<DrawerNested />)
      await user.click(screen.getByRole("button", { name: "Edit profile" }))
      await act(settle)
      await user.click(screen.getByRole("button", { name: "Delete account" }))
      await act(settle)
      await user.keyboard("{Escape}")
      await act(settle)
      expect(screen.queryByRole("dialog", { name: "Delete your account?" })).toBeNull()
      expect(screen.getByRole("dialog", { name: "Edit profile" })).toBeInTheDocument()
    })
  })

  describe("examples", () => {
    it("the demo changes the goal inside the drawer and closes on Save", async () => {
      const user = userEvent.setup()
      render(<DrawerDemo />)
      await user.click(screen.getByRole("button", { name: "Set a goal" }))
      await act(settle)
      await user.click(screen.getByRole("button", { name: "Raise the goal by 10" }))
      expect(within(drawer()).getByText("360")).toBeInTheDocument()
      await user.click(screen.getByRole("button", { name: "Save" }))
      await act(settle)
      expectClosed()
    })

    it("the sides example opens a drawer on each edge", async () => {
      const user = userEvent.setup()
      render(<DrawerSides />)
      for (const [label, direction] of [["Top", "up"], ["Right", "right"], ["Bottom", "down"], ["Left", "left"]]) {
        await user.click(screen.getByRole("button", { name: label }))
        await act(settle)
        expect(popup()).toHaveAttribute("data-swipe-direction", direction)
        await user.keyboard("{Escape}")
        await act(settle)
        expectClosed()
      }
    })

    it("the scrolling example has a named scroll box a keyboard can reach", async () => {
      const user = userEvent.setup()
      render(<DrawerScroll />)
      await user.click(screen.getByRole("button", { name: "What is new" }))
      await act(settle)
      const region = screen.getByRole("region", { name: "Changes" })
      expect(region).toHaveAttribute("tabindex", "0")
      expect(region).toHaveClass("flex-1", "overflow-y-auto")
    })

    it("the non-modal example is a side panel with no backdrop", async () => {
      const user = userEvent.setup()
      render(<DrawerNonModal />)
      await user.click(screen.getByRole("button", { name: "Open the inspector" }))
      await act(settle)
      expect(overlay()).toBeNull()
      expect(popup()).toHaveAttribute("data-swipe-direction", "right")
    })

    it("the dialog example is a drawer on a phone", async () => {
      const user = userEvent.setup()
      render(<DrawerDialog />)
      await user.click(screen.getByRole("button", { name: "Edit profile" }))
      await act(settle)
      expect(popup()).toBeInTheDocument()
      expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Maya Chen")
    })

    it("the right-to-left example opens on the left with Arabic text", async () => {
      const user = userEvent.setup()
      render(<DrawerRtl />)
      await user.click(screen.getByRole("button", { name: "فتح القائمة" }))
      await act(settle)
      expect(popup()).toHaveAttribute("data-swipe-direction", "left")
      expect(popup()).toHaveAttribute("dir", "rtl")
      expect(popup()).toHaveAttribute("lang", "ar")
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example, closed and open", async () => {
      const cases: [React.ComponentType, string][] = [
        [DrawerDemo, "Set a goal"],
        [DrawerSides, "Right"],
        [DrawerSwipeHandleExample, "Share"],
        [DrawerScroll, "What is new"],
        [DrawerNested, "Edit profile"],
        [DrawerNonModal, "Open the inspector"],
        [DrawerSnapPoints, "Show the route"],
        [DrawerDialog, "Edit profile"],
        [DrawerRtl, "فتح القائمة"],
      ]
      for (const [Example, name] of cases) {
        const user = userEvent.setup()
        const { unmount } = render(<Example />)
        await expectNoA11yViolations(document.body)
        await user.click(screen.getByRole("button", { name }))
        await act(settle)
        await expectNoA11yViolations(document.body)
        unmount()
      }
    })
  })
})
