import * as React from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import AlertDialogDemoExample from "@/components/examples/alert-dialog-demo"
import AlertDialogFromMenuExample from "@/components/examples/alert-dialog-from-menu"
import AlertDialogAsyncExample from "@/components/examples/alert-dialog-async"
import AlertDialogMediaExample from "@/components/examples/alert-dialog-media"
import AlertDialogSmallExample from "@/components/examples/alert-dialog-small"
import { expectNoA11yViolations } from "./a11y"

function Alert({ onDelete }: { onDelete?: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger>Delete</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onDelete}>
            Delete project
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

describe("Alert Dialog", () => {
  function Waiting({ onClick }: { onClick: () => unknown }) {
    return (
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onClick}>Delete project</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  }

  describe("opening and closing", () => {
    it("says its trigger opens a dialog, and whether it is open", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      const trigger = screen.getByRole("button", { name: "Delete" })
      expect(trigger).toHaveAttribute("aria-haspopup", "dialog")
      expect(trigger).toHaveAttribute("aria-expanded", "false")
      await user.click(trigger)
      await screen.findByRole("alertdialog")
      expect(trigger).toHaveAttribute("aria-expanded", "true")
    })

    it("runs the action and closes", async () => {
      const user = userEvent.setup()
      const onDelete = vi.fn()
      render(<Alert onDelete={onDelete} />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      await user.click(await screen.findByRole("button", { name: "Delete project" }))
      expect(onDelete).toHaveBeenCalledOnce()
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    })

    it("closes on Cancel without running the action", async () => {
      const user = userEvent.setup()
      const onDelete = vi.fn()
      render(<Alert onDelete={onDelete} />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      await user.click(await screen.findByRole("button", { name: "Cancel" }))
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
      expect(onDelete).not.toHaveBeenCalled()
    })

    it("closes on Escape and returns focus to the button that opened it", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      const trigger = screen.getByRole("button", { name: "Delete" })
      await user.click(trigger)
      await screen.findByRole("alertdialog")
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
      await waitFor(() => expect(document.activeElement).toBe(trigger))
    })

    it("never closes on a click on the backdrop; Escape closes it", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      await screen.findByRole("alertdialog")
      await user.click(document.querySelector("[data-slot=alert-dialog-overlay]")!)
      expect(screen.getByRole("alertdialog")).toBeTruthy()
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    })

    it("follows open when controlled and reports each change with onOpenChange, saying why", async () => {
      const user = userEvent.setup()
      const reasons: string[] = []
      function Controlled() {
        const [open, setOpen] = React.useState(false)
        return (
          <AlertDialog
            open={open}
            onOpenChange={(next, details) => {
              reasons.push(`${next} ${details.reason}`)
              setOpen(next)
            }}
          >
            <AlertDialogTrigger>Delete</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Delete project?</AlertDialogTitle>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )
      }
      render(<Controlled />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      await user.click(await screen.findByRole("button", { name: "Cancel" }))
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
      expect(reasons).toEqual(["true trigger-press", "false close-press"])
    })

    it("opens from a menu item, and returns focus to the menu's button when it closes", async () => {
      const user = userEvent.setup()
      render(<AlertDialogFromMenuExample />)
      const menuButton = screen.getByRole("button", {
        name: "Project actions",
      })
      await user.click(menuButton)
      await user.click(await screen.findByRole("menuitem", { name: "Delete…" }))
      const alert = await screen.findByRole("alertdialog", {
        name: "Delete “Yolk website”?",
      })
      expect(screen.queryByRole("menu")).toBeNull()
      await waitFor(() => expect(document.activeElement).toBe(within(alert).getByRole("button", { name: "Cancel" })))
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
      await waitFor(() => expect(document.activeElement).toBe(menuButton))
    })
  })

  describe("keyboard", () => {
    it("moves Tab through the buttons and from the last back to the first", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      const alert = await screen.findByRole("alertdialog")
      const cancel = within(alert).getByRole("button", { name: "Cancel" })
      await waitFor(() => expect(document.activeElement).toBe(cancel))
      await user.tab()
      expect(document.activeElement).toBe(within(alert).getByRole("button", { name: "Delete project" }))
      await user.tab()
      // Base UI's focus guard at the end hands focus back to the start.
      await waitFor(() => expect(document.activeElement).toBe(cancel))
    })

    it("moves Shift+Tab from the first button to the last", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      const alert = await screen.findByRole("alertdialog")
      await waitFor(() => expect(document.activeElement).toBe(within(alert).getByRole("button", { name: "Cancel" })))
      await user.tab({ shift: true })
      await waitFor(() => expect(document.activeElement).toBe(within(alert).getByRole("button", { name: "Delete project" })))
    })

    it("keeps Tab inside: the page behind is never reached", async () => {
      const user = userEvent.setup()
      render(
        <>
          <button>Before</button>
          <Alert />
          <button>After</button>
        </>,
      )
      await user.click(screen.getByRole("button", { name: "Delete" }))
      const alert = await screen.findByRole("alertdialog")
      for (let i = 0; i < 6; i++) {
        await user.tab()
        await waitFor(() => expect(alert.contains(document.activeElement)).toBe(true))
      }
    })
  })

  describe("focus", () => {
    it("is an alertdialog named and described, with no ×, focus on Cancel", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      const alert = await screen.findByRole("alertdialog", {
        name: "Delete project?",
      })
      expect(document.getElementById(alert.getAttribute("aria-describedby")!)!.textContent).toBe("This cannot be undone.")
      expect(within(alert).queryByRole("button", { name: "Close" })).toBeNull()
      await waitFor(() => expect(document.activeElement).toBe(within(alert).getByRole("button", { name: "Cancel" })))
    })

    it("starts on Cancel even when the action comes first in the footer", async () => {
      const user = userEvent.setup()
      render(
        <AlertDialog>
          <AlertDialogTrigger>Open</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogFooter>
              <AlertDialogAction variant="destructive">Delete project</AlertDialogAction>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      const alert = await screen.findByRole("alertdialog")
      await waitFor(() => expect(document.activeElement).toBe(within(alert).getByRole("button", { name: "Cancel" })))
    })

    it("focuses the alert itself when opened by touch, so no keyboard pops up", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      await user.pointer({
        keys: "[TouchA]",
        target: screen.getByRole("button", { name: "Delete" }),
      })
      const alert = await screen.findByRole("alertdialog")
      await waitFor(() => expect(document.activeElement).toBe(alert))
    })
  })

  describe("structure", () => {
    it("keeps the message and both answers inside the alertdialog", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      const alert = await screen.findByRole("alertdialog")
      expect(alert).toContainElement(screen.getByText("This cannot be undone."))
      expect(alert).toContainElement(screen.getByRole("button", { name: "Cancel" }))
      expect(alert).toContainElement(screen.getByRole("button", { name: "Delete project" }))
    })

    it("is named by its title and described by its message", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      const alert = await screen.findByRole("alertdialog")
      const title = screen.getByRole("heading", { name: "Delete project?" })
      expect(alert.getAttribute("aria-labelledby")).toBe(title.id)
      expect(alert).toHaveAccessibleName("Delete project?")
      expect(alert).toHaveAccessibleDescription("This cannot be undone.")
    })

    it("is named by aria-label when the title should not show", async () => {
      const user = userEvent.setup()
      render(
        <AlertDialog>
          <AlertDialogTrigger>Open</AlertDialogTrigger>
          <AlertDialogContent aria-label="Sign out">
            <AlertDialogDescription>Sign out of every device?</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction>Sign out</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      const alert = await screen.findByRole("alertdialog")
      expect(alert).toHaveAccessibleName("Sign out")
      expect(alert).toHaveAccessibleDescription("Sign out of every device?")
    })

    it("hides the page behind from assistive technology while it is open, never the alert itself", async () => {
      const user = userEvent.setup()
      render(
        <>
          <main>
            <button>Outside</button>
          </main>
          <Alert />
        </>,
      )
      const outside = screen.getByRole("button", { name: "Outside" })
      await user.click(screen.getByRole("button", { name: "Delete" }))
      const alert = await screen.findByRole("alertdialog")
      expect(outside.closest("[aria-hidden=true]")).not.toBeNull()
      expect(alert.closest("[aria-hidden=true]")).toBeNull()
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
      expect(outside.closest("[aria-hidden=true]")).toBeNull()
    })
  })

  describe("our parts", () => {
    it("draws Cancel as outline and the action as the variant it is given", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      const alert = await screen.findByRole("alertdialog")
      expect(within(alert).getByRole("button", { name: "Cancel" }).getAttribute("data-variant")).toBe("outline")
      expect(within(alert).getByRole("button", { name: "Delete project" }).getAttribute("data-variant")).toBe("destructive")
    })

    it("shares Dialog's surface, backdrop and footer", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Alert />
          <Dialog>
            <DialogTrigger>Open dialog</DialogTrigger>
            <DialogContent showCloseButton={false}>
              <DialogTitle>Dialog</DialogTitle>
            </DialogContent>
          </Dialog>
        </>,
      )
      await user.click(screen.getByRole("button", { name: "Delete" }))
      const alert = await screen.findByRole("alertdialog")
      const alertClasses = {
        popup: alert.className,
        overlay: document.querySelector("[data-slot=alert-dialog-overlay]")!.className,
        footer: document.querySelector("[data-slot=alert-dialog-footer]")!.className,
        title: document.querySelector("[data-slot=alert-dialog-title]")!.className,
      }
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
      await user.click(screen.getByRole("button", { name: "Open dialog" }))
      const dialog = await screen.findByRole("dialog")
      expect(alertClasses.popup).toBe(dialog.className)
      expect(alertClasses.overlay).toBe(document.querySelector("[data-slot=dialog-overlay]")!.className)
      expect(alertClasses.title).toBe(document.querySelector("[data-slot=dialog-title]")!.className)
      const { container } = render(<DialogFooter />)
      expect(alertClasses.footer).toBe((container.firstElementChild as HTMLElement).className)
    })

    it('layout="center" centres the tile and text at 384, the buttons sharing the row', async () => {
      const user = userEvent.setup()
      render(<AlertDialogMediaExample />)
      await user.click(screen.getByRole("button", { name: "Delete chat" }))
      const alert = await screen.findByRole("alertdialog", {
        name: "Delete this chat?",
      })
      expect(alert).toHaveAttribute("data-size", "default")
      expect(alert).toHaveAttribute("data-layout", "center")
      expect(alert.className).toContain("sm:max-w-sm")
      const header = alert.querySelector("[data-slot=alert-dialog-header]")!
      expect(header.className).toContain("items-center text-center text-balance")
      const media = header.firstElementChild!
      expect(media).toHaveAttribute("data-slot", "alert-dialog-media")
      expect(media).toHaveAttribute("aria-hidden", "true")
      // Badge's subtle destructive: the same tokens and ring; a 40 square, radius 8, a 16px glyph.
      expect(media).toHaveAttribute("data-tone", "destructive")
      expect(media.className).toContain("bg-destructive-subtle text-destructive-subtle-foreground")
      expect(media.className).toContain("size-10")
      expect(media.className).toContain("rounded-lg")
      expect(media.className).toContain("[&_svg:not([class*='size-'])]:size-4")
      expect(media.className).toContain("mb-3")
      const footer = alert.querySelector("[data-slot=alert-dialog-footer]")!
      // Equal shares while both labels fit, stacked (the action on top) when not.
      expect(footer.className).toContain("flex flex-wrap-reverse gap-x-4 gap-y-2")
      expect(footer.className).toContain("*:min-w-fit *:grow *:basis-12")
      // The tile is hidden; the name and description are the text alone.
      expect(alert).toHaveAccessibleDescription(/Its messages and files are removed/)
    })

    it("keeps layout and size apart; the icon sits above centred, beside at the start", async () => {
      const user = userEvent.setup()
      function Case({ label, ...props }: { label: string } & React.ComponentProps<typeof AlertDialogContent>) {
        return (
          <AlertDialog>
            <AlertDialogTrigger>{label}</AlertDialogTrigger>
            <AlertDialogContent {...props}>
              <AlertDialogHeader>
                <AlertDialogMedia />
                <AlertDialogTitle>{label}</AlertDialogTitle>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )
      }
      const cases = [
        {
          label: "start",
          props: {},
          layout: "start",
          width: "sm:max-w-md",
          centred: false,
        },
        {
          label: "start sm",
          props: { size: "sm" as const, layout: "start" as const },
          layout: "start",
          width: "max-w-xs",
          centred: false,
        },
        {
          label: "center",
          props: { layout: "center" as const },
          layout: "center",
          width: "sm:max-w-sm",
          centred: true,
        },
        {
          label: "sm",
          props: { size: "sm" as const },
          layout: "center",
          width: "max-w-xs",
          centred: true,
        },
      ]
      for (const c of cases) {
        const { unmount } = render(<Case label={c.label} {...c.props} />)
        await user.click(screen.getByRole("button", { name: c.label }))
        const alert = await screen.findByRole("alertdialog", { name: c.label })
        expect(alert).toHaveAttribute("data-layout", c.layout)
        expect(alert.className).toContain(c.width)
        const header = alert.querySelector("[data-slot=alert-dialog-header]")!
        const footer = alert.querySelector("[data-slot=alert-dialog-footer]")!
        expect(header.className.includes("text-center")).toBe(c.centred)
        expect(footer.className.includes("flex-wrap-reverse")).toBe(c.centred)
        // Centred: the tile above the title. At the start: beside it, in a grid (shadcn's).
        const media = alert.querySelector("[data-slot=alert-dialog-media]")!
        expect(media.className.includes("mb-3")).toBe(c.centred)
        expect(media.className.includes("row-span-2")).toBe(!c.centred)
        expect(header.className.includes("has-[>[data-slot=alert-dialog-media]]:grid")).toBe(!c.centred)
        unmount()
      }
    })

    it('size="sm" is 320 wide, centred, with the answers side by side', async () => {
      const user = userEvent.setup()
      render(<AlertDialogSmallExample />)
      await user.click(screen.getByRole("button", { name: "Notifications" }))
      const alert = await screen.findByRole("alertdialog", {
        name: "Turn on notifications?",
      })
      expect(alert).toHaveAttribute("data-size", "sm")
      expect(alert.className).toContain("max-w-xs")
      expect(alert.className).not.toContain("sm:max-w-md")
      expect(alert.className).not.toContain("max-w-sm")
      expect(alert.querySelector("[data-slot=alert-dialog-header]")!.className).toContain("items-center text-center")
      const media = alert.querySelector("[data-slot=alert-dialog-media]")!
      expect(media.className).not.toContain("row-span-2")
      expect(media).toHaveAttribute("data-tone", "neutral")
      expect(media.className).toContain("bg-secondary text-secondary-foreground")
      const footer = alert.querySelector("[data-slot=alert-dialog-footer]")!
      expect(alert).toHaveAttribute("data-layout", "center")
      expect(footer.className).toContain("flex-wrap-reverse")
      await waitFor(() => expect(document.activeElement).toBe(within(alert).getByRole("button", { name: "Not now" })))
    })

    it("warns in development when it has no title, and not when it has one", async () => {
      const user = userEvent.setup()
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { unmount } = render(
        <AlertDialog>
          <AlertDialogTrigger>Open</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      await waitFor(() =>
        expect(warn).toHaveBeenCalledWith(expect.stringContaining("AlertDialogContent: give it a AlertDialogTitle")),
      )
      unmount()
      warn.mockClear()
      render(<Alert />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      await screen.findByRole("alertdialog", { name: "Delete project?" })
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(warn.mock.calls.some(([m]) => String(m).includes("AlertDialogContent"))).toBe(false)
      warn.mockRestore()
    })

    it("underlines a link in the description, so colour is not its only sign", async () => {
      const user = userEvent.setup()
      render(<Alert />)
      await user.click(screen.getByRole("button", { name: "Delete" }))
      const description = (await screen.findByRole("alertdialog")).querySelector("[data-slot=alert-dialog-description]")!
      expect(description.className).toContain("[&_a]:underline")
    })
  })

  describe("waiting for work", () => {
    it("keeps a slow action open, loading, until the work is done", async () => {
      const user = userEvent.setup()
      render(<AlertDialogAsyncExample />)
      await user.click(screen.getByRole("button", { name: "Remove member" }))
      const alert = await screen.findByRole("alertdialog")
      const action = within(alert).getByRole("button", {
        name: "Remove member",
      })
      await user.click(action)
      expect(action.getAttribute("aria-busy")).toBe("true")
      await user.keyboard("{Escape}")
      expect(screen.getByRole("alertdialog")).toBeTruthy()
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull(), { timeout: 3000 })
    })

    it("waits for an async action: loading, Escape off, then closes", async () => {
      const user = userEvent.setup()
      let finish!: (value?: unknown) => void
      render(<Waiting onClick={() => new Promise((resolve) => (finish = resolve))} />)
      await user.click(screen.getByRole("button", { name: "Open" }))
      const alert = await screen.findByRole("alertdialog")
      const action = within(alert).getByRole("button", {
        name: "Delete project",
      })
      await user.click(action)
      await waitFor(() => expect(action).toHaveAttribute("aria-busy", "true"))
      await user.keyboard("{Escape}")
      expect(screen.getByRole("alertdialog")).toBeInTheDocument()
      // Announced by default, so a screen reader hears that the work started.
      await waitFor(() => expect(document.querySelector("[data-slot=button-announcer]")).toHaveTextContent("Working"))
      finish()
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    })

    it("lets Cancel leave while the work runs, so a request that hangs locks no one in", async () => {
      const user = userEvent.setup()
      let finish!: () => void
      render(<Waiting onClick={() => new Promise<void>((resolve) => (finish = resolve))} />)
      await user.click(screen.getByRole("button", { name: "Open" }))
      const alert = await screen.findByRole("alertdialog")
      await user.click(within(alert).getByRole("button", { name: "Delete project" }))
      const cancel = within(alert).getByRole("button", { name: "Cancel" })
      expect(cancel).not.toHaveAttribute("aria-disabled", "true")
      await user.click(cancel)
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
      // The work ends later: nothing reopens or breaks, and a new opening is clean.
      finish()
      await user.click(screen.getByRole("button", { name: "Open" }))
      const again = await screen.findByRole("alertdialog")
      expect(within(again).getByRole("button", { name: "Delete project" })).not.toHaveAttribute("aria-busy")
    })

    it("stays open when the work resolves to false, ready for another try", async () => {
      const user = userEvent.setup()
      render(<Waiting onClick={async () => false} />)
      await user.click(screen.getByRole("button", { name: "Open" }))
      const alert = await screen.findByRole("alertdialog")
      const action = within(alert).getByRole("button", {
        name: "Delete project",
      })
      await user.click(action)
      await waitFor(() => expect(action).not.toHaveAttribute("aria-busy"))
      expect(screen.getByRole("alertdialog")).toBeInTheDocument()
      expect(within(alert).getByRole("button", { name: "Cancel" })).not.toHaveAttribute("aria-disabled", "true")
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    })

    it("stays open when the work rejects, and does not swallow the error", async () => {
      const user = userEvent.setup()
      // The rejection is rethrown on purpose; catch it here instead of failing the run.
      const others = process.listeners("unhandledRejection")
      process.removeAllListeners("unhandledRejection")
      const unhandled = vi.fn()
      process.on("unhandledRejection", unhandled)
      try {
        render(<Waiting onClick={() => Promise.reject(new Error("offline"))} />)
        await user.click(screen.getByRole("button", { name: "Open" }))
        const alert = await screen.findByRole("alertdialog")
        const action = within(alert).getByRole("button", {
          name: "Delete project",
        })
        await user.click(action)
        await waitFor(() => expect(unhandled).toHaveBeenCalled())
        expect((unhandled.mock.calls[0][0] as Error).message).toBe("offline")
        expect(screen.getByRole("alertdialog")).toBeInTheDocument()
        expect(action).not.toHaveAttribute("aria-busy")
      } finally {
        process.removeAllListeners("unhandledRejection")
        for (const listener of others) process.on("unhandledRejection", listener)
      }
    })

    it("does not lock or close the next opening when its owner closed it mid-work", async () => {
      const user = userEvent.setup()
      let finish!: () => void
      function Owner() {
        const [open, setOpen] = React.useState(false)
        return (
          <>
            <button onClick={() => setOpen(false)}>Force close</button>
            <AlertDialog open={open} onOpenChange={setOpen}>
              <AlertDialogTrigger>Open</AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogTitle>Delete project?</AlertDialogTitle>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => new Promise<void>((resolve) => (finish = resolve))}>
                    Delete project
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )
      }
      render(<Owner />)
      await user.click(screen.getByRole("button", { name: "Open" }))
      await user.click(
        within(await screen.findByRole("alertdialog")).getByRole("button", {
          name: "Delete project",
        }),
      )
      // The owner closes it itself (say, a route change), the work still running.
      screen.getByText("Force close").click()
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
      await user.click(screen.getByRole("button", { name: "Open" }))
      const again = await screen.findByRole("alertdialog")
      await waitFor(() =>
        expect(within(again).getByRole("button", { name: "Cancel" })).not.toHaveAttribute("aria-disabled", "true"),
      )
      expect(within(again).getByRole("button", { name: "Delete project" })).not.toHaveAttribute("aria-disabled", "true")
      // The first work ends: the second alert stays.
      finish()
      await new Promise((resolve) => setTimeout(resolve, 100))
      expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    })

    it("with loading from the app (work with no promise): loads, stays open, the app closes it", async () => {
      const user = userEvent.setup()
      // What a data library gives: a function that returns nothing, and an isPending flag.
      function Managed() {
        const [open, setOpen] = React.useState(false)
        const [isPending, setPending] = React.useState(false)
        const mutate = () => {
          setPending(true)
          setTimeout(() => {
            setPending(false)
            setOpen(false)
          }, 600)
        }
        return (
          <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger>Open</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Delete project?</AlertDialogTitle>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction loading={isPending} onClick={() => mutate()}>
                  Delete project
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )
      }
      render(<Managed />)
      await user.click(screen.getByRole("button", { name: "Open" }))
      const alert = await screen.findByRole("alertdialog")
      const action = within(alert).getByRole("button", {
        name: "Delete project",
      })
      await user.click(action)
      // The click does not close it, and it shows the work.
      await waitFor(() => expect(action).toHaveAttribute("aria-busy", "true"))
      expect(screen.getByRole("alertdialog")).toBeInTheDocument()
      await user.keyboard("{Escape}")
      expect(screen.getByRole("alertdialog")).toBeInTheDocument()
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    })
  })

  describe("accessibility", () => {
    it("has no axe violations in the docs example", async () => {
      const user = userEvent.setup()
      render(<AlertDialogDemoExample />)
      await user.click(screen.getByRole("button", { name: "Delete project" }))
      await screen.findByRole("alertdialog")
      await expectNoA11yViolations(document.body)
    })

    it("has no axe violations in the menu and async examples", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<AlertDialogFromMenuExample />)
      await user.click(screen.getByRole("button", { name: "Project actions" }))
      await user.click(await screen.findByRole("menuitem", { name: "Delete…" }))
      await screen.findByRole("alertdialog")
      await expectNoA11yViolations(document.body)
      unmount()
      render(<AlertDialogAsyncExample />)
      await user.click(screen.getByRole("button", { name: "Remove member" }))
      await screen.findByRole("alertdialog")
      await expectNoA11yViolations(document.body)
    })

    it("has no axe violations with media and at size sm", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<AlertDialogMediaExample />)
      await user.click(screen.getByRole("button", { name: "Delete chat" }))
      await screen.findByRole("alertdialog")
      await expectNoA11yViolations(document.body)
      unmount()
      render(<AlertDialogSmallExample />)
      await user.click(screen.getByRole("button", { name: "Notifications" }))
      await screen.findByRole("alertdialog")
      await expectNoA11yViolations(document.body)
    })

    it("has no axe violations closed, and while the action loads", async () => {
      const user = userEvent.setup()
      render(<AlertDialogAsyncExample />)
      await expectNoA11yViolations(document.body)
      await user.click(screen.getByRole("button", { name: "Remove member" }))
      const alert = await screen.findByRole("alertdialog")
      const action = within(alert).getByRole("button", {
        name: "Remove member",
      })
      await user.click(action)
      expect(action).toHaveAttribute("aria-busy", "true")
      await expectNoA11yViolations(document.body)
    })
  })
})
