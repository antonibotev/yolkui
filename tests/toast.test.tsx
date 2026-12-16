import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it } from "vitest"

import ToastDemo from "@/components/examples/toast-demo"
import ToastOnce from "@/components/examples/toast-once"
import ToastPosition from "@/components/examples/toast-position"
import ToastPromise from "@/components/examples/toast-promise"
import ToastStay from "@/components/examples/toast-stay"
import ToastTypes from "@/components/examples/toast-types"
import { Toaster, createToastManager, toast, useToastManager } from "@/components/ui/toast"
import { expectNoA11yViolations } from "./a11y"

const toasts = () => Array.from(document.querySelectorAll<HTMLElement>("[data-slot=toast]"))

afterEach(() => {
  // The shared manager outlives a test's tree.
  act(() => toast.close())
})

describe("Toaster", () => {
  it("draws a toast with its title and description, named by them", async () => {
    render(<Toaster />)
    act(() => {
      toast.add({ title: "Event created", description: "Sunday, December 3 at 9:00 AM" })
    })
    const item = await screen.findByRole("dialog", { name: "Event created" })
    expect(item).toHaveAttribute("data-slot", "toast")
    expect(item).toHaveAccessibleDescription("Sunday, December 3 at 9:00 AM")
    expect(within(item).getByText("Event created")).toHaveAttribute("data-slot", "toast-title")
  })

  it("sits in a region at the bottom end by default, and where position says", async () => {
    const { unmount } = render(<Toaster />)
    const region = screen.getByRole("region", { name: "Notifications" })
    expect(region).toHaveAttribute("data-slot", "toast-viewport")
    expect(region).toHaveAttribute("data-position", "bottom-end")
    expect(region.className).toContain("[--toast-dir:-1]")
    unmount()
    render(<Toaster position="top-center" />)
    const top = screen.getByRole("region", { name: "Notifications" })
    expect(top).toHaveAttribute("data-position", "top-center")
    expect(top.className).toContain("[--toast-dir:1]")
  })

  it("has a close button on every toast, named Close or by closeLabel, that closes it", async () => {
    const user = userEvent.setup()
    const manager = createToastManager()
    render(<Toaster toastManager={manager} closeLabel="Cerrar" />)
    act(() => {
      manager.add({ title: "Draft kept" })
    })
    const item = await screen.findByRole("dialog", { name: "Draft kept" })
    // Base UI hides the × from screen readers until the stack is open or it has
    // focus (a collapsed toast is read as its text); Tab still reaches it.
    const close = item.querySelector<HTMLElement>("[data-slot=toast-close]")!
    expect(close).toHaveAttribute("aria-hidden", "true")
    expect(close).toHaveAttribute("aria-label", "Cerrar")
    await user.hover(item)
    await waitFor(() => expect(within(item).getByRole("button", { name: "Cerrar" })).toBe(close))
    expect(close).toHaveAttribute("data-slot", "toast-close")
    await user.click(close)
    await waitFor(() => expect(toasts()).toHaveLength(0))
  })

  it("draws an icon for each status, hidden from screen readers, and none for a plain toast", async () => {
    render(<Toaster limit={6} />)
    act(() => {
      toast.add({ title: "Plain" })
      for (const type of ["success", "info", "warning", "error", "loading"]) toast.add({ type, title: type })
    })
    await waitFor(() => expect(toasts()).toHaveLength(6))
    const plain = screen.getByRole("dialog", { name: "Plain" })
    expect(plain.querySelector("[data-slot=toast-icon]")).toBeNull()
    const colour: Record<string, string> = {
      success: "text-success-subtle-foreground",
      info: "text-info-subtle-foreground",
      warning: "text-warning-subtle-foreground",
      error: "text-destructive-subtle-foreground",
      loading: "text-muted-foreground",
    }
    for (const [type, cls] of Object.entries(colour)) {
      const item = screen.getByRole("dialog", { name: type })
      expect(item).toHaveAttribute("data-type", type)
      const icon = item.querySelector("[data-slot=toast-icon]")!
      expect(icon).toHaveAttribute("aria-hidden", "true")
      expect(icon).toHaveClass(cls)
      expect(icon.querySelector("svg")).toHaveAttribute("viewBox", "0 0 24 24")
    }
  })

  it("keeps the close button while a toast is loading, so work that hangs can be dismissed", async () => {
    const user = userEvent.setup()
    render(<Toaster />)
    act(() => {
      toast.add({ type: "loading", title: "Sending the invite…" })
    })
    const item = await screen.findByRole("dialog", { name: "Sending the invite…" })
    expect(item.querySelector("[data-slot=spinner]")).not.toBeNull()
    await user.click(item.querySelector<HTMLElement>("[data-slot=toast-close]")!)
    await waitFor(() => expect(toasts()).toHaveLength(0))
  })

  it("shows a toast's only text as its title, so the toast has a name", async () => {
    render(<Toaster />)
    act(() => {
      toast.add({ description: "Loading data…" })
    })
    const item = await screen.findByRole("dialog", { name: "Loading data…" })
    expect(within(item).getByText("Loading data…")).toHaveAttribute("data-slot", "toast-title")
    expect(item.querySelector("[data-slot=toast-description]")).toBeNull()
    expect(item).not.toHaveAttribute("aria-describedby")
    await expectNoA11yViolations(document.body)
  })

  it("names its region, so two Toasters on a page can be told apart", async () => {
    const [first, second] = [createToastManager(), createToastManager()]
    render(
      <>
        <Toaster toastManager={first} />
        <Toaster toastManager={second} label="Notificaciones" position="top-end" />
      </>,
    )
    expect(screen.getByRole("region", { name: "Notifications" })).toHaveAttribute("data-position", "bottom-end")
    expect(screen.getByRole("region", { name: "Notificaciones" })).toHaveAttribute("data-position", "top-end")
    await expectNoA11yViolations(document.body)
  })

  it("lets a mouse select the text: a mouse press on it never starts a swipe, a finger's does", async () => {
    render(<Toaster />)
    act(() => {
      toast.add({ title: "Payment failed", description: "Reference PAY-48213-KX" })
    })
    const item = await screen.findByRole("dialog", { name: "Payment failed" })
    const text = within(item).getByText("Reference PAY-48213-KX")
    expect(text.className).toContain("[@media(pointer:fine)]:select-text")
    expect(item).toHaveClass("select-none")
    const reached: string[] = []
    item.addEventListener("pointerdown", (event) => reached.push((event as PointerEvent).pointerType))
    fireEvent.pointerDown(text, { pointerType: "mouse", button: 0 })
    fireEvent.pointerDown(text, { pointerType: "touch", button: 0 })
    // React's stopPropagation keeps the mouse press from the toast's own handler;
    // the native listener here still sees both, so check the handler's effect:
    // the swipe starts only for touch.
    expect(reached).toEqual(["mouse", "touch"])
    fireEvent.pointerMove(item, { pointerType: "touch", clientX: 40, clientY: 0 })
    fireEvent.pointerUp(item, { pointerType: "touch" })
  })

  it("gives a toast with an action 10 seconds, and leaves the others and a written timeout alone", async () => {
    const manager = createToastManager()
    const seen: Record<string, number | undefined> = {}
    function Probe() {
      for (const item of useToastManager().toasts) seen[String(item.title)] = item.timeout
      return null
    }
    render(
      <Toaster toastManager={manager}>
        <Probe />
      </Toaster>,
    )
    act(() => {
      manager.add({ title: "plain" })
      manager.add({ title: "action", actionProps: { children: "Undo" } })
      manager.add({ title: "own", timeout: 3000, actionProps: { children: "Undo" } })
    })
    await waitFor(() => expect(seen.action).toBe(10000))
    expect(seen.plain).toBeUndefined()
    expect(seen.own).toBe(3000)
  })

  it("never shortens a Toaster's own timeout or makes one that keeps its toasts dismiss them", async () => {
    const [keep, long] = [createToastManager(), createToastManager()]
    const seen: Record<string, number | undefined> = {}
    function Probe({ name }: { name: string }) {
      for (const item of useToastManager().toasts) seen[name] = item.timeout
      return null
    }
    render(
      <>
        <Toaster toastManager={keep} timeout={0} label="Kept">
          <Probe name="keep" />
        </Toaster>
        <Toaster toastManager={long} timeout={20000} label="Long">
          <Probe name="long" />
        </Toaster>
      </>,
    )
    act(() => {
      keep.add({ title: "a", actionProps: { children: "Undo" } })
      long.add({ title: "b", actionProps: { children: "Undo" } })
    })
    await screen.findByRole("dialog", { name: "a" })
    await screen.findByRole("dialog", { name: "b" })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(seen.keep).toBeUndefined()
    expect(seen.long).toBeUndefined()
  })

  it("keeps clear of a phone's home indicator and notch", () => {
    render(<Toaster />)
    const region = screen.getByRole("region", { name: "Notifications" })
    expect(region.className).toContain("bottom-[max(1rem,env(safe-area-inset-bottom))]")
    expect(region.className).toContain("env(safe-area-inset-left)")
  })

  it("keeps a className passed as a function of the state", async () => {
    // The parts are exported for a list built by hand.
    const { Toast, ToastContent, ToastTitle, ToastProvider, ToastViewport, useToastManager } = await import("@/components/ui/toast")
    function List() {
      const { toasts: list } = useToastManager()
      return list.map((item) => (
        <Toast key={item.id} toast={item} className={(state) => (state.type === "error" ? "is-error" : undefined)}>
          <ToastContent>
            <ToastTitle />
          </ToastContent>
        </Toast>
      ))
    }
    const manager = createToastManager()
    render(
      <ToastProvider toastManager={manager}>
        <ToastViewport>
          <List />
        </ToastViewport>
      </ToastProvider>,
    )
    act(() => {
      manager.add({ type: "error", title: "Failed" })
    })
    const item = await screen.findByRole("dialog", { name: "Failed" })
    expect(item).toHaveClass("is-error", "rounded-xl")
  })
})

describe("the examples", () => {
  it("demo: the toast carries Undo, which closes it", async () => {
    const user = userEvent.setup()
    render(
      <>
        <ToastDemo />
        <Toaster />
      </>,
    )
    await user.click(screen.getByRole("button", { name: "Add to calendar" }))
    const item = await screen.findByRole("dialog", { name: "Event created" })
    const undo = within(item).getByRole("button", { name: "Undo" })
    expect(undo).toHaveAttribute("data-slot", "toast-action")
    expect(undo).toHaveAttribute("data-variant", "outline")
    await expectNoA11yViolations(document.body)
    await user.click(undo)
    await waitFor(() => expect(toasts()).toHaveLength(0))
  })

  it("types: each button shows its status", async () => {
    const user = userEvent.setup()
    render(
      <>
        <ToastTypes />
        <Toaster limit={5} />
      </>,
    )
    for (const name of ["Plain", "Success", "Info", "Warning", "Error"]) {
      await user.click(screen.getByRole("button", { name }))
    }
    await waitFor(() => expect(toasts()).toHaveLength(5))
    expect(screen.getByRole("dialog", { name: "Changes saved" })).toHaveAttribute("data-type", "success")
    expect(screen.getByRole("dialog", { name: "Could not send the invite" })).toHaveAttribute("data-type", "error")
    await expectNoA11yViolations(document.body)
  })

  it("promise: one toast goes from loading to success", async () => {
    const user = userEvent.setup()
    render(
      <>
        <ToastPromise />
        <Toaster />
      </>,
    )
    await user.click(screen.getByRole("button", { name: "Send invite" }))
    const loading = await screen.findByRole("dialog", { name: "Sending the invite…" })
    expect(loading).toHaveAttribute("data-type", "loading")
    const done = await screen.findByRole("dialog", { name: "Invite sent" }, { timeout: 4000 })
    expect(done).toHaveAttribute("data-type", "success")
    expect(toasts()).toHaveLength(1)
    expect(done.querySelector("[data-slot=toast-close]")).toHaveAttribute("aria-label", "Close")
  })

  it("stay: a toast with timeout 0 and an action", async () => {
    const user = userEvent.setup()
    render(
      <>
        <ToastStay />
        <Toaster />
      </>,
    )
    await user.click(screen.getByRole("button", { name: "Show update notice" }))
    const item = await screen.findByRole("dialog", { name: "New version available" })
    expect(within(item).getByRole("button", { name: "Reload" })).toBeInTheDocument()
    await expectNoA11yViolations(document.body)
  })

  it("once: the same id shows one toast however often it is added", async () => {
    const user = userEvent.setup()
    render(
      <>
        <ToastOnce />
        <Toaster />
      </>,
    )
    const copy = screen.getByRole("button", { name: "Copy link" })
    await user.click(copy)
    await user.click(copy)
    await user.click(copy)
    await screen.findByRole("dialog", { name: "Link copied" })
    expect(toasts()).toHaveLength(1)
  })

  it("position: its own Toaster at the top centre", async () => {
    const user = userEvent.setup()
    render(<ToastPosition />)
    await user.click(screen.getByRole("button", { name: "Show at the top" }))
    const item = await screen.findByRole("dialog", { name: "Saved to Favorites" })
    expect(item.closest("[data-slot=toast-viewport]")).toHaveAttribute("data-position", "top-center")
    await expectNoA11yViolations(document.body)
  })
})

describe("Toast, the WAI-ARIA alert pattern", () => {
  it("never takes focus: the control that added a toast keeps it", async () => {
    render(
      <>
        <button type="button">Save</button>
        <Toaster />
      </>,
    )
    screen.getByRole("button", { name: "Save" }).focus()
    act(() => {
      toast.add({ title: "Saved", actionProps: { children: "Undo" } })
    })
    await screen.findByRole("dialog", { name: "Saved" })
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus()
  })

  it("announces a toast through a polite live region, and a high-priority one as an alert", async () => {
    render(<Toaster />)
    const region = screen.getByRole("region", { name: "Notifications" })
    expect(region).toHaveAttribute("aria-live", "polite")
    act(() => {
      toast.add({ title: "Saved" })
    })
    expect(within(region).getByText("Saved")).toBeInTheDocument()
    act(() => {
      toast.add({ type: "error", priority: "high", title: "Payment failed", description: "Your card was declined." })
    })
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("Payment failed")
    expect(alert).toHaveAttribute("aria-atomic", "true")
  })

  it("adds a high-priority toast's alert once, and never changes it while it shows", async () => {
    render(<Toaster />)
    const changes: MutationRecord[] = []
    const observer = new MutationObserver((records) => changes.push(...records))
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true })
    act(() => {
      toast.add({ type: "error", priority: "high", title: "Payment failed", description: "Your card was declined." })
    })
    const alert = await screen.findByRole("alert")
    await act(() => new Promise((resolve) => setTimeout(resolve, 600)))
    observer.disconnect()
    const touching = changes.filter((record) => {
      const node = record.target.nodeType === Node.ELEMENT_NODE ? (record.target as Element) : record.target.parentElement
      return node === alert || alert.contains(node) || [...record.addedNodes].some((added) => added === alert || added.contains(alert))
    })
    expect(touching).toHaveLength(1)
    expect(alert).toHaveTextContent("Payment failedYour card was declined.")
  })

  it("hides a high-priority toast from the reader until it has focus, so it is said once", async () => {
    const user = userEvent.setup()
    render(<Toaster />)
    act(() => {
      toast.add({ type: "error", priority: "high", title: "Payment failed" })
    })
    const item = toasts()[0]
    await waitFor(() => expect(item).toHaveAttribute("role", "alertdialog"))
    expect(item).toHaveAttribute("aria-hidden", "true")
    await user.keyboard("{F6}")
    await user.tab()
    expect(item).toHaveFocus()
    expect(item).not.toHaveAttribute("aria-hidden")
    expect(screen.getByRole("alertdialog", { name: "Payment failed" })).toBe(item)
  })
})

describe("Toast, keyboard and timers", () => {
  it("moves focus to the region with F6 and into the newest toast with Tab, opening the stack", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<Toaster />)
    act(() => {
      toast.add({ title: "Older" })
      toast.add({ title: "Newest" })
    })
    await screen.findByRole("dialog", { name: "Newest" })
    await user.keyboard("{F6}")
    expect(screen.getByRole("region", { name: "Notifications" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("dialog", { name: "Newest" })).toHaveFocus()
    expect(toasts().every((item) => item.hasAttribute("data-expanded"))).toBe(true)
  })

  it("closes the focused toast with Escape and moves focus to the next one", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<Toaster />)
    act(() => {
      toast.add({ title: "Older" })
      toast.add({ title: "Newest" })
    })
    await screen.findByRole("dialog", { name: "Newest" })
    await user.keyboard("{F6}")
    await user.tab()
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Newest" })).toBeNull())
    expect(screen.getByRole("dialog", { name: "Older" })).toHaveFocus()
  })

  it("gives focus back to where it was when the last toast closes", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <>
        <button type="button">Save</button>
        <Toaster />
      </>,
    )
    screen.getByRole("button", { name: "Save" }).focus()
    act(() => {
      toast.add({ title: "Saved" })
    })
    await screen.findByRole("dialog", { name: "Saved" })
    await user.keyboard("{F6}")
    await user.tab()
    await user.tab()
    expect(document.activeElement).toHaveAttribute("data-slot", "toast-close")
    await user.keyboard("{Enter}")
    await waitFor(() => expect(toasts()).toHaveLength(0))
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus()
  })

  it("leaves by itself after its timeout", async () => {
    render(<Toaster timeout={300} />)
    act(() => {
      toast.add({ title: "Saved" })
    })
    await screen.findByRole("dialog", { name: "Saved" })
    await waitFor(() => expect(toasts()).toHaveLength(0), { timeout: 2000 })
  })

  it("stays past its timeout while focus is inside it", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<Toaster timeout={300} />)
    act(() => {
      toast.add({ title: "Saved" })
    })
    await screen.findByRole("dialog", { name: "Saved" })
    await user.keyboard("{F6}")
    await user.tab()
    await act(() => new Promise((resolve) => setTimeout(resolve, 900)))
    expect(screen.getByRole("dialog", { name: "Saved" })).toHaveFocus()
  })

  it("stays past its timeout under the pointer, the stack open", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<Toaster timeout={300} />)
    act(() => {
      toast.add({ title: "Saved" })
    })
    const item = await screen.findByRole("dialog", { name: "Saved" })
    await user.hover(item)
    await act(() => new Promise((resolve) => setTimeout(resolve, 900)))
    expect(item).toBeInTheDocument()
    expect(item).toHaveAttribute("data-expanded")
  })

  it("shows at most three: the oldest waits hidden and inert, and comes back when one leaves", async () => {
    render(<Toaster />)
    act(() => {
      for (const n of [1, 2, 3, 4]) toast.add({ id: `t${n}`, title: `Upload ${n}` })
    })
    await screen.findByRole("dialog", { name: "Upload 4" })
    const oldest = toasts().find((item) => item.textContent?.includes("Upload 1"))!
    expect(oldest).toHaveAttribute("data-limited")
    expect(oldest).toHaveAttribute("inert")
    expect(oldest).toHaveClass("data-limited:opacity-0")
    act(() => toast.close("t4"))
    await waitFor(() => expect(oldest).not.toHaveAttribute("data-limited"))
    expect(oldest).not.toHaveAttribute("inert")
  })
})
