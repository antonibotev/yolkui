import * as React from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import DialogDemoExample from "@/components/examples/dialog-demo"
import DialogScrollableExample from "@/components/examples/dialog-scrollable"
import DialogNoCloseButtonExample from "@/components/examples/dialog-no-close-button"
import DialogDetachedTriggersExample from "@/components/examples/dialog-detached-triggers"
import DialogRtlExample from "@/components/examples/dialog-rtl"
import DialogOutsideScrollExample from "@/components/examples/dialog-outside-scroll"
import DialogOutsideCloseExample from "@/components/examples/dialog-outside-close"
import DialogFocusExample from "@/components/examples/dialog-focus"
import DialogNonModalExample from "@/components/examples/dialog-non-modal"
import DialogConfirmCloseExample from "@/components/examples/dialog-confirm-close"
import DialogLoadingExample from "@/components/examples/dialog-loading"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { expectNoA11yViolations } from "./a11y"

function Basic({
  showCloseButton,
  ...props
}: { showCloseButton?: boolean } & Omit<React.ComponentProps<typeof Dialog>, "children">) {
  return (
    <Dialog {...props}>
      <DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
      <DialogContent showCloseButton={showCloseButton}>
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>Your team sees this name.</DialogDescription>
        </DialogHeader>
        <input aria-label="Name" defaultValue="Yolk" />
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

async function open(user: ReturnType<typeof userEvent.setup>, name = "Open") {
  await user.click(screen.getByRole("button", { name }))
  return screen.findByRole("dialog")
}

const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())

describe("Dialog", () => {
  describe("opening and closing", () => {
    it("opens from its trigger, named and described by its title and description", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const trigger = screen.getByRole("button", { name: "Open" })
      expect(trigger).toHaveAttribute("aria-haspopup", "dialog")
      expect(trigger).toHaveAttribute("aria-expanded", "false")
      await user.click(trigger)
      const dialog = await screen.findByRole("dialog", { name: "Rename project" })
      expect(trigger).toHaveAttribute("aria-expanded", "true")
      expect(dialog).toHaveAccessibleDescription("Your team sees this name.")
      expect(dialog.getAttribute("data-slot")).toBe("dialog-content")
      expect(document.querySelector("[data-slot=dialog-overlay]")).toBeTruthy()
    })

    it("closes on Escape and returns focus to the button that opened it", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const trigger = screen.getByRole("button", { name: "Open" })
      await open(user)
      await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" })))
      await user.keyboard("{Escape}")
      await closed()
      await waitFor(() => expect(document.activeElement).toBe(trigger))
    })

    it("closes on a click on the backdrop", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      await open(user)
      await user.click(document.querySelector("[data-slot=dialog-overlay]")!)
      await closed()
    })

    it("stays open on a click on the backdrop with disablePointerDismissal, and Escape still closes it", async () => {
      const user = userEvent.setup()
      render(<Basic disablePointerDismissal />)
      await open(user)
      await user.click(document.querySelector("[data-slot=dialog-overlay]")!)
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      await user.keyboard("{Escape}")
      await closed()
    })

    it("closes from a DialogClose inside, as Cancel", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const dialog = await open(user)
      await user.click(within(dialog).getByRole("button", { name: "Cancel" }))
      await closed()
    })

    it("follows open when controlled and reports each change with onOpenChange, saying why", async () => {
      const user = userEvent.setup()
      const reasons: string[] = []
      function Controlled() {
        const [isOpen, setOpen] = React.useState(false)
        return (
          <Basic
            open={isOpen}
            onOpenChange={(next, details) => {
              reasons.push(`${next} ${details.reason}`)
              setOpen(next)
            }}
          />
        )
      }
      render(<Controlled />)
      await open(user)
      await user.keyboard("{Escape}")
      await closed()
      expect(reasons).toEqual(["true trigger-press", "false escape-key"])
    })

    it("stays closed when controlled and the change is not taken", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      render(<Basic open={false} onOpenChange={onOpenChange} />)
      await user.click(screen.getByRole("button", { name: "Open" }))
      expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything())
      expect(screen.queryByRole("dialog")).toBeNull()
    })

    it("opens as it mounts with defaultOpen", async () => {
      render(<Basic defaultOpen />)
      expect(await screen.findByRole("dialog", { name: "Rename project" })).toBeInTheDocument()
    })

    it("says when it has finished opening and closing with onOpenChangeComplete", async () => {
      const user = userEvent.setup()
      const onOpenChangeComplete = vi.fn()
      render(<Basic onOpenChangeComplete={onOpenChangeComplete} />)
      await open(user)
      await waitFor(() => expect(onOpenChangeComplete).toHaveBeenLastCalledWith(true))
      await user.keyboard("{Escape}")
      await waitFor(() => expect(onOpenChangeComplete).toHaveBeenLastCalledWith(false))
    })

    it("closes from code through actionsRef", async () => {
      const user = userEvent.setup()
      const actionsRef = React.createRef<DialogPrimitive.Root.Actions>()
      render(<Basic actionsRef={actionsRef} />)
      await open(user)
      actionsRef.current?.close()
      await closed()
    })

    it("opens one dialog from many triggers with a handle, showing each payload", async () => {
      const user = userEvent.setup()
      render(<DialogDetachedTriggersExample />)
      const grace = screen.getByRole("button", { name: "Edit Grace Hopper" })
      await user.click(grace)
      let dialog = await screen.findByRole("dialog", { name: "Edit Grace Hopper" })
      expect(within(dialog).getByRole("textbox", { name: "Email" })).toHaveValue("grace@yolkui.com")
      await expectNoA11yViolations(document.body)
      await user.keyboard("{Escape}")
      await closed()
      expect(document.activeElement).toBe(grace)

      await user.click(screen.getByRole("button", { name: "Edit Alan Turing" }))
      dialog = await screen.findByRole("dialog", { name: "Edit Alan Turing" })
      expect(within(dialog).getByRole("textbox", { name: "Email" })).toHaveValue("alan@yolkui.com")
      expect(screen.getAllByRole("dialog")).toHaveLength(1)
    })
  })

  describe("keyboard", () => {
    it("moves Tab through every control inside and from the last back to the first", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const dialog = await open(user)
      const name = within(dialog).getByRole("textbox", { name: "Name" })
      await waitFor(() => expect(document.activeElement).toBe(name))
      await user.tab()
      expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Cancel" }))
      await user.tab()
      expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Save" }))
      await user.tab()
      expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Close" }))
      await user.tab()
      // Base UI's focus guard at the end hands focus back to the start.
      await waitFor(() => expect(document.activeElement).toBe(name))
    })

    it("moves Shift+Tab back through the controls and from the first to the last", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const dialog = await open(user)
      await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole("textbox", { name: "Name" })))
      await user.tab({ shift: true })
      await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Close" })))
      await user.tab({ shift: true })
      expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Save" }))
    })

    it("keeps Tab inside: the page behind is never reached", async () => {
      const user = userEvent.setup()
      render(
        <>
          <button>Before</button>
          <Basic />
          <button>After</button>
        </>,
      )
      const dialog = await open(user)
      for (let i = 0; i < 8; i++) {
        await user.tab()
        await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
      }
    })
  })

  describe("focus", () => {
    it("moves focus to the first control when it opens, never to the ×", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      await open(user)
      await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" })))
    })

    it("focuses the dialog itself when opened by touch, so no keyboard pops up", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      await user.pointer({ keys: "[TouchA]", target: screen.getByRole("button", { name: "Open" }) })
      const dialog = await screen.findByRole("dialog")
      await waitFor(() => expect(document.activeElement).toBe(dialog))
    })

    it("focuses the dialog itself when opened by touch with scroll=\"outside\" too, never its field", async () => {
      const user = userEvent.setup()
      render(
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent scroll="outside">
            <DialogTitle>Rename project</DialogTitle>
            <input aria-label="Name" />
          </DialogContent>
        </Dialog>,
      )
      await user.pointer({ keys: "[TouchA]", target: screen.getByRole("button", { name: "Open" }) })
      const dialog = await screen.findByRole("dialog")
      await waitFor(() => expect(document.activeElement).toBe(dialog))
    })

    it("sends focus where initialFocus and finalFocus say", async () => {
      const user = userEvent.setup()
      render(<DialogFocusExample />)
      const dialog = await open(user, "Invite a member")
      // Past the link that comes first.
      await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole("textbox", { name: "Email" })))
      await expectNoA11yViolations(document.body)
      await user.keyboard("{Escape}")
      await closed()
      await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Members" })))
    })

    it("focuses a static element at the start with initialFocus, for content read in order", async () => {
      const user = userEvent.setup()
      function Terms() {
        const intro = React.useRef<HTMLParagraphElement>(null)
        return (
          <Dialog>
            <DialogTrigger>Open</DialogTrigger>
            <DialogContent initialFocus={intro}>
              <DialogTitle>Terms</DialogTitle>
              <p ref={intro} tabIndex={-1}>
                Read these before you sign.
              </p>
              <ul>
                <li>One</li>
                <li>Two</li>
              </ul>
              <DialogClose>Agree</DialogClose>
            </DialogContent>
          </Dialog>
        )
      }
      render(<Terms />)
      await open(user)
      await waitFor(() => expect(document.activeElement).toHaveTextContent("Read these before you sign."))
    })
  })

  describe("structure", () => {
    it("keeps every part inside the dialog, the × included", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const dialog = await open(user)
      expect(dialog.contains(screen.getByRole("textbox", { name: "Name" }))).toBe(true)
      for (const name of ["Cancel", "Save", "Close"]) expect(dialog.contains(screen.getByRole("button", { name }))).toBe(true)
    })

    it("hides the page behind from assistive technology while it is open, never the dialog itself", async () => {
      const user = userEvent.setup()
      render(
        <>
          <main>
            <button>Outside</button>
          </main>
          <Basic />
        </>,
      )
      const outside = screen.getByRole("button", { name: "Outside" })
      const dialog = await open(user)
      expect(outside.closest("[aria-hidden=true]")).not.toBeNull()
      expect(screen.queryByRole("button", { name: "Outside" })).toBeNull()
      expect(dialog.closest("[aria-hidden=true]")).toBeNull()
      await user.keyboard("{Escape}")
      await closed()
      expect(outside.closest("[aria-hidden=true]")).toBeNull()
    })

    it("is named by aria-label when the title should not show", async () => {
      const user = userEvent.setup()
      render(
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent aria-label="Image preview">
            <div className="h-40 rounded-lg bg-muted" />
          </DialogContent>
        </Dialog>,
      )
      expect(await open(user)).toHaveAccessibleName("Image preview")
    })

    it("leaves aria-describedby off when it has no description", async () => {
      const user = userEvent.setup()
      render(
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <DialogTitle>Terms</DialogTitle>
            <ul>
              <li>One</li>
            </ul>
          </DialogContent>
        </Dialog>,
      )
      expect(await open(user)).not.toHaveAttribute("aria-describedby")
    })

    it("keeps a trigger's own data-slot and sets its own on a bare one", () => {
      render(
        <>
          <Dialog>
            <DialogTrigger>Bare</DialogTrigger>
          </Dialog>
          <Basic />
        </>,
      )
      expect(screen.getByRole("button", { name: "Bare" })).toHaveAttribute("data-slot", "dialog-trigger")
      expect(screen.getByRole("button", { name: "Open" })).toHaveAttribute("data-slot", "button")
    })

    it("takes className as a function of the state", async () => {
      const user = userEvent.setup()
      render(
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent className={(state) => (state.open ? "is-open" : "is-closed")}>
            <DialogTitle>Title</DialogTitle>
          </DialogContent>
        </Dialog>,
      )
      const dialog = await open(user)
      expect(dialog.className).toContain("is-open")
      expect(dialog.className).toContain("rounded-2xl")
    })
  })

  describe("our parts", () => {
    it("draws an × last in the popup, a ghost icon button named Close, that closes it", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      render(<Basic onOpenChange={onOpenChange} />)
      const dialog = await open(user)
      const close = within(dialog).getByRole("button", { name: "Close" })
      // Last in the page, in a strip that holds it in its corner, so Tab reaches it last.
      expect(dialog.lastElementChild).toHaveAttribute("data-slot", "dialog-close-anchor")
      expect([...dialog.querySelectorAll("button")].at(-1)).toBe(close)
      expect(close.getAttribute("data-variant")).toBe("ghost")
      expect(close.className).toContain("absolute")
      expect(dialog.hasAttribute("data-close-button")).toBe(true)
      await user.click(close)
      expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything())
    })

    it("leaves the × out with showCloseButton={false}", async () => {
      const user = userEvent.setup()
      render(<Basic showCloseButton={false} />)
      const dialog = await open(user)
      expect(within(dialog).queryByRole("button", { name: "Close" })).toBeNull()
      expect(dialog.hasAttribute("data-close-button")).toBe(false)
    })

    it("translates the ×'s name with closeLabel", async () => {
      const user = userEvent.setup()
      render(
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent closeLabel="Cerrar">
            <DialogTitle>Title</DialogTitle>
          </DialogContent>
        </Dialog>,
      )
      await open(user)
      expect(await screen.findByRole("button", { name: "Cerrar" })).toBeTruthy()
    })

    it("adds a Close button to the footer with showCloseButton, in place of the ×", async () => {
      const user = userEvent.setup()
      render(<DialogNoCloseButtonExample />)
      const dialog = await open(user, "Share")
      expect(dialog).toHaveAccessibleName("Share link")
      expect(dialog.querySelector("[data-slot=dialog-close-button]")).toBeNull()
      const close = within(dialog).getByRole("button", { name: "Close" })
      expect(close.closest("[data-slot=dialog-footer]")).not.toBeNull()
      expect(close).toHaveAttribute("data-variant", "outline")
      await expectNoA11yViolations(document.body)
      await user.click(close)
      await closed()
    })

    it("stacks the footer on a phone, primary on top, and puts it in a row at the end from sm", () => {
      render(<DialogFooter data-testid="footer" />)
      const footer = screen.getByTestId("footer")
      expect(footer.className).toContain("flex-col-reverse")
      expect(footer.className).toContain("sm:flex-row")
      expect(footer.className).toContain("sm:justify-end")
    })

    it("scrolls long content in a body between the header and the footer", async () => {
      const user = userEvent.setup()
      render(<DialogScrollableExample />)
      const dialog = await open(user, "Read the terms")
      expect(dialog).toHaveAccessibleName("Terms of service")
      const body = within(dialog).getByRole("region", { name: "Terms" })
      expect(body).toHaveAttribute("tabindex", "0")
      expect(body.className).toContain("overflow-y-auto")
      expect(body.className).toContain("min-h-0")
      // Header before it, footer after it: both outside the scroller.
      expect(body.previousElementSibling).toHaveAttribute("data-slot", "dialog-header")
      expect(body.nextElementSibling).toHaveAttribute("data-slot", "dialog-footer")
    })

    it("scroll=\"outside\" puts the popup in a scrolling viewport and stops clipping it", async () => {
      const user = userEvent.setup()
      render(<DialogOutsideScrollExample />)
      const dialog = await open(user, "What's new")
      expect(dialog).toHaveAttribute("data-scroll", "outside")
      const viewport = dialog.closest("[data-slot=dialog-viewport]")!
      expect(viewport.className).toContain("overflow-y-auto")
      // The popup itself no longer scrolls, is no longer fixed, and does not clip.
      expect(dialog.className).toContain("relative")
      expect(dialog.className).toContain("overflow-visible")
      expect(dialog.className).toContain("max-h-none")
      expect(dialog.className).not.toMatch(/(^| )fixed( |$)/)
      expect(dialog.className).not.toContain("overflow-y-auto")
      expect(document.querySelectorAll("[data-slot=dialog-overlay]")).toHaveLength(1)
      await expectNoA11yViolations(document.body)
      await user.keyboard("{Escape}")
      await closed()
    })

    it("keeps a part outside the edge reachable and working", async () => {
      const user = userEvent.setup()
      render(<DialogOutsideCloseExample />)
      const dialog = await open(user, "Preview cover")
      expect(dialog).toHaveAccessibleName("Cover image")
      const close = within(dialog).getByRole("button", { name: "Close" })
      expect(close.className).toContain("-top-10")
      await waitFor(() => expect(document.activeElement).toBe(close))
      await expectNoA11yViolations(document.body)
      await user.click(close)
      await closed()
    })

    it("draws no backdrop and leaves the page usable when it is not modal", async () => {
      const user = userEvent.setup()
      const { unmount } = render(
        <>
          <button>Outside</button>
          <DialogNonModalExample />
        </>,
      )
      await open(user, "Keyboard shortcuts")
      expect(document.querySelector("[data-slot=dialog-overlay]")).toBeNull()
      // The page behind is neither hidden from assistive technology nor inert.
      const outside = screen.getByRole("button", { name: "Outside" })
      expect(outside.closest("[aria-hidden=true], [inert]")).toBeNull()
      outside.focus()
      expect(document.activeElement).toBe(outside)
      await expectNoA11yViolations(document.body)
      unmount()

      // "trap-focus" keeps focus inside but the page stays clickable: no backdrop either.
      render(
        <Dialog modal="trap-focus">
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <DialogTitle>Find</DialogTitle>
          </DialogContent>
        </Dialog>,
      )
      expect(await open(user)).toHaveAccessibleName("Find")
      expect(document.querySelector("[data-slot=dialog-overlay]")).toBeNull()
    })

    it("runs right to left with a translated ×", async () => {
      const user = userEvent.setup()
      render(<DialogRtlExample />)
      const dialog = await open(user, "فتح الحوار")
      expect(dialog).toHaveAccessibleName("مغادرة المشروع؟")
      expect(dialog).toHaveAttribute("dir", "rtl")
      expect(dialog).toHaveAttribute("lang", "ar")
      const close = within(dialog).getByRole("button", { name: "إغلاق" })
      // Logical: the × sits at the end, which is the left under rtl.
      expect(close.className).toContain("-end-1")
      await expectNoA11yViolations(document.body)
    })

    it("warns in development when it has no title", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <p>Nothing names this dialog.</p>
          </DialogContent>
        </Dialog>,
      )
      await open(user)
      await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("DialogContent: give it a DialogTitle")))
      warn.mockRestore()
    })

    it("stays quiet when the title names it", async () => {
      const user = userEvent.setup()
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<Basic />)
      await open(user)
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(warn).not.toHaveBeenCalled()
      warn.mockRestore()
    })
  })

  describe("waiting for work", () => {
    it("waits for an async Save: loading, Escape off, Cancel still leaves, then closes", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      let finish!: (value?: unknown) => void
      function Saving() {
        return (
          <Dialog>
            <DialogTrigger>Open</DialogTrigger>
            <DialogContent>
              <DialogTitle>Edit</DialogTitle>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                <DialogClose render={<Button />} onClick={() => new Promise((resolve) => (finish = resolve))}>
                  Save
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )
      }
      render(<Saving />)
      let dialog = await open(user)
      const save = within(dialog).getByRole("button", { name: "Save" })
      await user.click(save)
      await waitFor(() => expect(save).toHaveAttribute("aria-busy", "true"))
      await user.keyboard("{Escape}")
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      finish()
      await closed()

      // Resolving to false keeps it open; Cancel leaves while a save hangs.
      dialog = await open(user)
      await user.click(within(dialog).getByRole("button", { name: "Save" }))
      finish(false)
      await waitFor(() => expect(within(dialog).getByRole("button", { name: "Save" })).not.toHaveAttribute("aria-busy"))
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      await user.click(within(dialog).getByRole("button", { name: "Save" }))
      await user.click(within(dialog).getByRole("button", { name: "Cancel" }))
      await closed()
    })

    it("refuses a click on the backdrop while a save runs", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <DialogTitle>Edit</DialogTitle>
            <DialogClose render={<Button />} onClick={() => new Promise(() => {})}>
              Save
            </DialogClose>
          </DialogContent>
        </Dialog>,
      )
      const dialog = await open(user)
      await user.click(within(dialog).getByRole("button", { name: "Save" }))
      await user.click(document.querySelector("[data-slot=dialog-overlay]")!)
      expect(screen.getByRole("dialog")).toBeInTheDocument()
    })

    it("with loading from the app, Save loads, Escape waits and the app closes the dialog", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<DialogLoadingExample />)
      const dialog = await open(user, "Change email")
      const save = within(dialog).getByRole("button", { name: "Save" })
      await user.click(save)
      await waitFor(() => expect(save).toHaveAttribute("aria-busy", "true"))
      await user.keyboard("{Escape}")
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      await expectNoA11yViolations(document.body)
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 2000 })
    })
  })

  describe("nesting and popups inside", () => {
    it("asks before closing with unsaved changes, in an alert nested over the dialog", async () => {
      const user = userEvent.setup()
      render(<DialogConfirmCloseExample />)
      await open(user, "Rename project")
      // Unchanged: Escape closes at once.
      await user.keyboard("{Escape}")
      await closed()

      await open(user, "Rename project")
      await user.type(screen.getByRole("textbox", { name: "Name" }), " 2")
      await user.keyboard("{Escape}")
      const alert = await screen.findByRole("alertdialog", { name: "Discard changes?" })
      const parent = document.querySelector<HTMLElement>("[data-slot=dialog-content]")!
      expect(alert.hasAttribute("data-nested")).toBe(true)
      expect(parent.hasAttribute("data-nested-dialog-open")).toBe(true)
      expect(parent.style.getPropertyValue("--nested-dialogs")).toBe("1")
      // One backdrop: the nested alert draws none (Base UI).
      expect(document.querySelectorAll("[data-slot=dialog-overlay]")).toHaveLength(1)
      expect(document.querySelector("[data-slot=alert-dialog-overlay]")).toBeNull()
      await expectNoA11yViolations(document.body)

      await user.click(within(alert).getByRole("button", { name: "Keep editing" }))
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
      expect((screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement).value).toBe("Yolk website 2")
      await waitFor(() => expect(screen.getByRole("dialog").hasAttribute("data-nested-dialog-open")).toBe(false))

      await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Close" }))
      await user.click(await screen.findByRole("button", { name: "Discard" }))
      await closed()
      expect(screen.queryByRole("alertdialog")).toBeNull()
    })

    it("steps back while a dialog is nested over it: smaller, lower, dimmer", async () => {
      const user = userEvent.setup()
      render(<Basic />)
      const dialog = await open(user)
      expect(dialog.className).toContain("scale-[calc(1-0.1*var(--nested-dialogs,0))]")
      expect(dialog.className).toContain("-translate-y-[calc(50%-1.25rem*var(--nested-dialogs,0))]")
      expect(dialog.className).toContain("data-nested-dialog-open:brightness-95")
    })

    it("closes a tooltip inside on the first Escape and the dialog on the second", async () => {
      const user = userEvent.setup()
      render(
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <Tooltip>
              <TooltipTrigger render={<Button />}>Publish</TooltipTrigger>
              <TooltipContent>Only owners can publish</TooltipContent>
            </Tooltip>
          </DialogContent>
        </Dialog>,
      )
      await open(user)
      await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Publish" })))
      await user.hover(screen.getByRole("button", { name: "Publish" }))
      await waitFor(() =>
        expect(document.querySelector("[data-slot=tooltip-content]")!.hasAttribute("data-open")).toBe(true),
      )
      await user.keyboard("{Escape}")
      await waitFor(() =>
        expect(document.querySelector("[data-slot=tooltip-content]")!.hasAttribute("data-open")).toBe(false),
      )
      expect(screen.getByRole("dialog")).toBeTruthy()
      await user.keyboard("{Escape}")
      await closed()
    })

    it("closes an open Select inside on the first Escape and the dialog on the second", async () => {
      const user = userEvent.setup()
      render(<DialogDemoExample />)
      const dialog = await open(user, "Edit project")
      const select = within(dialog).getByRole("combobox", { name: "Visibility" })
      select.focus()
      await user.keyboard("{ArrowDown}")
      await screen.findByRole("listbox")
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
      expect(screen.getByRole("dialog")).toBeTruthy()
      await waitFor(() => expect(document.activeElement).toBe(select))
      await user.keyboard("{Escape}")
      await closed()
    })

    it("closes an open Dropdown Menu inside on the first Escape and the dialog on the second", async () => {
      const user = userEvent.setup()
      render(
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button />}>Actions</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Rename</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </DialogContent>
        </Dialog>,
      )
      await open(user)
      const actions = screen.getByRole("button", { name: "Actions" })
      await waitFor(() => expect(document.activeElement).toBe(actions))
      await user.keyboard("{ArrowDown}")
      await screen.findByRole("menu")
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
      expect(screen.getByRole("dialog")).toBeTruthy()
      await waitFor(() => expect(document.activeElement).toBe(actions))
      await user.keyboard("{Escape}")
      await closed()
    })

    it("closes an open Combobox list inside on the first Escape and the dialog on the second", async () => {
      const user = userEvent.setup()
      const items = ["Next.js", "Remix", "Astro"]
      render(
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <Combobox items={items}>
              <ComboboxInput aria-label="Framework" />
              <ComboboxContent>
                <ComboboxList>
                  {(item: string) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </DialogContent>
        </Dialog>,
      )
      await open(user)
      const input = screen.getByRole("combobox", { name: "Framework" })
      await waitFor(() => expect(document.activeElement).toBe(input))
      await user.keyboard("{ArrowDown}")
      await screen.findByRole("listbox")
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
      expect(screen.getByRole("dialog")).toBeTruthy()
      expect(document.activeElement).toBe(input)
      await user.keyboard("{Escape}")
      await closed()
    })
  })

  describe("accessibility", () => {
    it("has no axe violations, open, in the docs examples", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<DialogDemoExample />)
      await open(user, "Edit project")
      await expectNoA11yViolations(document.body)
      unmount()
      render(<DialogScrollableExample />)
      expect(await open(user, "Read the terms")).toHaveAccessibleName("Terms of service")
      await expectNoA11yViolations(document.body)
    })

    it("has no axe violations closed, and while a save loads", async () => {
      const user = userEvent.setup()
      render(<DialogDemoExample />)
      await expectNoA11yViolations(document.body)
      const dialog = await open(user, "Edit project")
      const save = within(dialog).getByRole("button", { name: "Save" })
      await user.click(save)
      await waitFor(() => expect(save).toHaveAttribute("aria-busy", "true"))
      await expectNoA11yViolations(document.body)
    })
  })
})
