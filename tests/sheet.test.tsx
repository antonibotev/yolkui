// Sheet's behaviour, one test per line of its list. Sources: the WAI-ARIA APG modal
// dialog pattern, our Dialog (which Sheet is built from) and shadcn's Sheet. What
// needs a real browser (the slide, sizes at each edge, the sticky header) is owed
// to e2e/sheet.spec.ts.
import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import SheetDemo from "@/components/examples/sheet-demo"
import SheetNoCloseButton from "@/components/examples/sheet-no-close-button"
import SheetRtl from "@/components/examples/sheet-rtl"
import SheetScroll from "@/components/examples/sheet-scroll"
import SheetSide from "@/components/examples/sheet-side"
import { Button } from "@/components/ui/button"
import {
  createSheetHandle,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

function Profile({
  description = true,
  contentProps = {},
  ...props
}: React.ComponentProps<typeof Sheet> & { description?: boolean; contentProps?: Partial<React.ComponentProps<typeof SheetContent>> }) {
  return (
    <>
      <button type="button">Before</button>
      <Sheet {...props}>
        <SheetTrigger>Edit profile</SheetTrigger>
        <SheetContent {...contentProps}>
          <SheetHeader>
            <SheetTitle>Edit profile</SheetTitle>
            {description ? <SheetDescription>Change the name people see.</SheetDescription> : null}
          </SheetHeader>
          <input aria-label="Name" defaultValue="Maya Chen" />
          <SheetFooter>
            <SheetClose>Save</SheetClose>
            <SheetClose>Cancel</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <button type="button">After</button>
    </>
  )
}

const trigger = () => screen.getByRole("button", { name: "Edit profile" })
const sheet = () => screen.getByRole("dialog")
const overlay = () => document.querySelector<HTMLElement>("[data-slot=sheet-overlay]")
const open = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(trigger())
  await act(settle)
}
const expectClosed = () => expect(screen.queryByRole("dialog")).toBeNull()

describe("Sheet", () => {
  describe("opening and closing", () => {
    it("opens from its trigger, named and described by its title and description", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      const button = trigger()
      expect(button).toHaveAttribute("aria-expanded", "false")
      await open(user)
      expect(sheet()).toHaveAccessibleName("Edit profile")
      expect(sheet()).toHaveAccessibleDescription("Change the name people see.")
      expect(button).toHaveAttribute("aria-expanded", "true")
    })

    it("closes from a SheetClose inside and returns focus to the trigger", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      await user.click(within(sheet()).getByRole("button", { name: "Cancel" }))
      await act(settle)
      expectClosed()
      expect(trigger()).toHaveFocus()
    })

    it("closes on Escape and returns focus to the button that opened it", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      await user.keyboard("{Escape}")
      await act(settle)
      expectClosed()
      expect(trigger()).toHaveFocus()
    })

    it("closes when the backdrop is pressed", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      await user.click(overlay()!)
      await act(settle)
      expectClosed()
    })

    it("follows open when controlled and reports each change", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      function Controlled() {
        const [isOpen, setOpen] = React.useState(false)
        return (
          <Profile
            open={isOpen}
            onOpenChange={(next) => {
              onOpenChange(next)
              setOpen(next)
            }}
          />
        )
      }
      render(<Controlled />)
      await open(user)
      expect(onOpenChange).toHaveBeenLastCalledWith(true)
      await user.keyboard("{Escape}")
      await act(settle)
      expect(onOpenChange).toHaveBeenLastCalledWith(false)
      expectClosed()
    })

    it("opens from a trigger outside it through a handle", async () => {
      const user = userEvent.setup()
      const handle = createSheetHandle()
      render(
        <>
          <SheetTrigger handle={handle}>Open from afar</SheetTrigger>
          <Sheet handle={handle}>
            <SheetContent>
              <SheetTitle>Far sheet</SheetTitle>
            </SheetContent>
          </Sheet>
        </>,
      )
      await user.click(screen.getByRole("button", { name: "Open from afar" }))
      await act(settle)
      expect(sheet()).toHaveAccessibleName("Far sheet")
    })

    it("waits for an async SheetClose, then closes", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      let finish: (value?: unknown) => void = () => {}
      render(
        <Sheet>
          <SheetTrigger>Edit profile</SheetTrigger>
          <SheetContent>
            <SheetTitle>Edit profile</SheetTitle>
            <SheetClose render={<Button />} onClick={() => new Promise((resolve) => (finish = resolve))}>
              Save
            </SheetClose>
          </SheetContent>
        </Sheet>,
      )
      await open(user)
      await user.click(within(sheet()).getByRole("button", { name: "Save" }))
      expect(sheet()).toBeInTheDocument()
      expect(within(sheet()).getByRole("button", { name: "Save" })).toHaveAttribute("aria-busy", "true")
      await act(async () => {
        finish()
        await settle()
      })
      await act(settle)
      expectClosed()
    })
  })

  describe("focus and keyboard", () => {
    it("moves focus to the first control when it opens, never to the ×", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      await waitFor(() => expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus())
    })

    it("moves Tab through every control inside and from the last back to the first", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      await waitFor(() => expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus())
      await user.tab()
      expect(within(sheet()).getByRole("button", { name: "Save" })).toHaveFocus()
      await user.tab()
      expect(within(sheet()).getByRole("button", { name: "Cancel" })).toHaveFocus()
      await user.tab()
      expect(within(sheet()).getByRole("button", { name: "Close" })).toHaveFocus()
      await user.tab()
      // Base UI's focus guard at the end hands focus back to the start.
      await waitFor(() => expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus())
    })

    it("moves Shift+Tab back through the controls and from the first to the last", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      await waitFor(() => expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus())
      await user.tab({ shift: true })
      await waitFor(() => expect(within(sheet()).getByRole("button", { name: "Close" })).toHaveFocus())
      await user.tab({ shift: true })
      expect(within(sheet()).getByRole("button", { name: "Cancel" })).toHaveFocus()
    })

    it("keeps Tab inside: the page behind is never reached", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      for (let press = 0; press < 8; press += 1) {
        await user.tab()
        await waitFor(() => expect(sheet().contains(document.activeElement)).toBe(true))
      }
    })

    it("sends focus where initialFocus and finalFocus say", async () => {
      const user = userEvent.setup()
      function Focus() {
        const cancel = React.useRef<HTMLButtonElement>(null)
        const after = React.useRef<HTMLButtonElement>(null)
        return (
          <>
            <Sheet>
              <SheetTrigger>Edit profile</SheetTrigger>
              <SheetContent initialFocus={cancel} finalFocus={after}>
                <SheetTitle>Edit profile</SheetTitle>
                <SheetClose>Save</SheetClose>
                <SheetClose ref={cancel}>Cancel</SheetClose>
              </SheetContent>
            </Sheet>
            <button type="button" ref={after}>
              Next step
            </button>
          </>
        )
      }
      render(<Focus />)
      await open(user)
      await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus())
      await user.keyboard("{Escape}")
      await act(settle)
      expect(screen.getByRole("button", { name: "Next step" })).toHaveFocus()
    })
  })

  describe("structure", () => {
    it("keeps every part inside the dialog, the × included, under shadcn's data-slots", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      expect(sheet()).toHaveAttribute("data-slot", "sheet-content")
      for (const slot of ["sheet-header", "sheet-title", "sheet-description", "sheet-footer", "sheet-close", "sheet-close-button"]) {
        expect(sheet().querySelector(`[data-slot=${slot}]`), slot).toBeInTheDocument()
      }
      expect(overlay()).toBeInTheDocument()
    })

    it("draws an × last in the sheet, a ghost icon button named Close, that closes it", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      const close = within(sheet()).getByRole("button", { name: "Close" })
      expect(close).toHaveAttribute("data-variant", "ghost")
      expect(close).toHaveAttribute("data-size", "icon-sm")
      expect(close).toHaveClass("absolute", "end-3", "top-3")
      expect([...sheet().querySelectorAll("button")].at(-1)).toBe(close)
      await user.click(close)
      await act(settle)
      expectClosed()
    })

    it("drops the × with showCloseButton={false} and renames it with closeLabel", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Profile contentProps={{ showCloseButton: false }} />)
      await open(user)
      expect(within(sheet()).queryByRole("button", { name: "Close" })).toBeNull()
      expect(sheet()).not.toHaveAttribute("data-close-button")
      unmount()
      render(<Profile contentProps={{ closeLabel: "Close the profile" }} />)
      await open(user)
      expect(within(sheet()).getByRole("button", { name: "Close the profile" })).toBeInTheDocument()
      expect(sheet()).toHaveAttribute("data-close-button")
    })

    it("leaves the header room for the ×", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      expect(sheet().querySelector("[data-slot=sheet-header]")).toHaveClass("p-4", "group-data-close-button/sheet:pe-12")
    })

    it("is named by aria-label when the title should not show", async () => {
      const user = userEvent.setup()
      render(
        <Sheet>
          <SheetTrigger>Edit profile</SheetTrigger>
          <SheetContent aria-label="Filters" />
        </Sheet>,
      )
      await open(user)
      expect(sheet()).toHaveAccessibleName("Filters")
    })

    it("leaves aria-describedby off when it has no description", async () => {
      const user = userEvent.setup()
      render(<Profile description={false} />)
      await open(user)
      expect(sheet()).not.toHaveAttribute("aria-describedby")
    })

    it("warns in development when it has no title", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { unmount } = render(
        <Sheet>
          <SheetTrigger>Edit profile</SheetTrigger>
          <SheetContent>Nothing names this</SheetContent>
        </Sheet>,
      )
      await open(user)
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /SheetContent: give it a SheetTitle/.test(text))).toHaveLength(1)
      unmount()
      warn.mockClear()
      render(<Profile defaultOpen />)
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /SheetContent/.test(text))).toHaveLength(0)
      warn.mockRestore()
    })

    it("hides the page behind from assistive technology while it is open, never the sheet itself", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      expect(screen.queryByRole("button", { name: "Before" })).toBeNull()
      expect(screen.queryByRole("button", { name: "After" })).toBeNull()
      expect(sheet().closest("[aria-hidden=true]")).toBeNull()
    })

    it("covers the page with Dialog's backdrop when modal, and with none when not", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Profile />)
      await open(user)
      expect(overlay()).toHaveClass("fixed", "inset-0", "bg-black/20", "dark:bg-black/70")
      unmount()
      for (const modal of [false, "trap-focus"] as const) {
        const view = render(<Profile modal={modal} />)
        await open(user)
        expect(overlay(), String(modal)).toBeNull()
        view.unmount()
      }
    })

    it("gives the trigger and the close button a slot only when they render themselves", async () => {
      const user = userEvent.setup()
      render(
        <Sheet>
          <SheetTrigger render={<Button variant="outline" />}>Edit profile</SheetTrigger>
          <SheetContent>
            <SheetTitle>Edit profile</SheetTitle>
            <SheetClose render={<Button />}>Save</SheetClose>
          </SheetContent>
        </Sheet>,
      )
      expect(trigger()).toHaveAttribute("data-slot", "button")
      await open(user)
      expect(within(sheet()).getByRole("button", { name: "Save" })).toHaveAttribute("data-slot", "button")
    })
  })

  describe("side and size", () => {
    it("sits on the right by default: as tall as the screen, three quarters of a phone, 384 from sm up", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      expect(sheet()).toHaveAttribute("data-side", "right")
      expect(sheet()).toHaveClass(
        "data-[side=right]:inset-y-0",
        "data-[side=right]:right-0",
        "data-[side=right]:w-3/4",
        "data-[side=right]:sm:max-w-sm",
        "data-[side=right]:rounded-l-2xl",
      )
    })

    it.each([
      ["left", ["data-[side=left]:left-0", "data-[side=left]:inset-y-0", "data-[side=left]:rounded-r-2xl", "data-[side=left]:data-starting-style:-translate-x-10"]],
      ["top", ["data-[side=top]:top-0", "data-[side=top]:inset-x-0", "data-[side=top]:rounded-b-2xl", "data-[side=top]:max-h-[calc(100dvh-6rem)]"]],
      ["bottom", ["data-[side=bottom]:bottom-0", "data-[side=bottom]:inset-x-0", "data-[side=bottom]:rounded-t-2xl", "data-[side=bottom]:data-starting-style:translate-y-10"]],
    ] as const)("side %s puts it on that edge", async (side, classes) => {
      const user = userEvent.setup()
      render(<Profile contentProps={{ side }} />)
      await open(user)
      expect(sheet()).toHaveAttribute("data-side", side)
      expect(sheet()).toHaveClass(...classes)
    })

    it("wears Dialog's surface and scrolls inside", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      expect(sheet()).toHaveClass("bg-popover", "text-popover-foreground", "ring-1", "ring-hairline", "shadow-(--dialog-shadow)", "overflow-y-auto", "overscroll-contain", "forced-colors:border")
    })

    it("fades and moves 40px in 200ms, and only fades under reduced motion", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await open(user)
      expect(sheet()).toHaveClass(
        "transition-[opacity,translate]",
        "duration-200",
        "data-starting-style:opacity-0",
        "data-[side=right]:data-starting-style:translate-x-10",
        "motion-reduce:transition-[opacity]",
        "motion-reduce:data-starting-style:translate-none",
      )
    })

    it("takes a className, string or function, beside its own", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Profile contentProps={{ className: "sm:max-w-md" }} />)
      await open(user)
      expect(sheet()).toHaveClass("sm:max-w-md", "bg-popover")
      unmount()
      render(<Profile contentProps={{ className: (state) => (state.open ? "is-open" : "is-closed") }} />)
      await open(user)
      expect(sheet()).toHaveClass("is-open", "bg-popover")
    })
  })

  describe("examples", () => {
    it("the demo opens a form with two fields and closes on Save changes", async () => {
      const user = userEvent.setup()
      render(<SheetDemo />)
      await open(user)
      expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Maya Chen")
      expect(screen.getByRole("textbox", { name: "Username" })).toHaveValue("maya.chen")
      await user.click(screen.getByRole("button", { name: "Save changes" }))
      await act(settle)
      expectClosed()
    })

    it("the side example opens a sheet on each edge", async () => {
      const user = userEvent.setup()
      render(<SheetSide />)
      for (const [label, side] of [["Top", "top"], ["Right", "right"], ["Bottom", "bottom"], ["Left", "left"]]) {
        await user.click(screen.getByRole("button", { name: label }))
        await act(settle)
        expect(sheet()).toHaveAttribute("data-side", side)
        await user.keyboard("{Escape}")
        await act(settle)
        expectClosed()
      }
    })

    it("the example with no close button keeps two ways out in its footer", async () => {
      const user = userEvent.setup()
      render(<SheetNoCloseButton />)
      await user.click(screen.getByRole("button", { name: "Review terms" }))
      await act(settle)
      expect(within(sheet()).queryByRole("button", { name: "Close" })).toBeNull()
      expect(within(sheet()).getByRole("button", { name: "Accept" })).toBeInTheDocument()
      expect(within(sheet()).getByRole("button", { name: "Decline" })).toBeInTheDocument()
    })

    it("the scrolling example pins its header and footer over the list", async () => {
      const user = userEvent.setup()
      render(<SheetScroll />)
      await user.click(screen.getByRole("button", { name: "Activity" }))
      await act(settle)
      expect(sheet().querySelector("[data-slot=sheet-header]")).toHaveClass("sticky", "top-0", "bg-popover")
      expect(sheet().querySelector("[data-slot=sheet-footer]")).toHaveClass("sticky", "bottom-0", "bg-popover")
      expect(within(sheet()).getAllByRole("listitem")).toHaveLength(14)
    })

    it("the right-to-left example opens on the left with Arabic text and an Arabic name for the ×", async () => {
      const user = userEvent.setup()
      render(<SheetRtl />)
      await user.click(screen.getByRole("button", { name: "تعديل الملف الشخصي" }))
      await act(settle)
      expect(sheet()).toHaveAttribute("data-side", "left")
      expect(sheet()).toHaveAttribute("dir", "rtl")
      expect(sheet()).toHaveAttribute("lang", "ar")
      expect(within(sheet()).getByRole("button", { name: "إغلاق" })).toBeInTheDocument()
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example, closed and open", async () => {
      const cases: [React.ComponentType, string][] = [
        [SheetDemo, "Edit profile"],
        [SheetSide, "Left"],
        [SheetNoCloseButton, "Review terms"],
        [SheetScroll, "Activity"],
        [SheetRtl, "تعديل الملف الشخصي"],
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
