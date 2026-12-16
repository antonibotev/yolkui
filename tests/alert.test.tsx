import * as React from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import AlertActionExample from "@/components/examples/alert-action"
import AlertCloseExample from "@/components/examples/alert-close"
import AlertDemo from "@/components/examples/alert-demo"
import AlertIcon from "@/components/examples/alert-icon"
import AlertLink from "@/components/examples/alert-link"
import AlertList from "@/components/examples/alert-list"
import AlertNarrow from "@/components/examples/alert-narrow"
import AlertRtl from "@/components/examples/alert-rtl"
import AlertSubtle from "@/components/examples/alert-subtle"
import AlertSubtleAction from "@/components/examples/alert-subtle-action"
import AlertTones from "@/components/examples/alert-tones"
import { Alert, AlertAction, AlertClose, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { expectNoA11yViolations } from "./a11y"

// Button keeps one shared live region (role="status") on the body for its loading
// text, so "status" alone can match two elements once a Button has rendered.
const queryStatus = () => screen.queryAllByRole("status").find((element) => element.dataset.slot === "alert") ?? null
const getStatus = () => {
  const alert = queryStatus()
  if (!alert) throw new Error('No alert with role="status"')
  return alert
}

describe("Alert", () => {
  it("has shadcn's parts and data-slots", () => {
    const { container } = render(
      <Alert>
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>Something changed.</AlertDescription>
        <AlertAction>
          <button type="button">Undo</button>
        </AlertAction>
      </Alert>,
    )
    for (const slot of ["alert", "alert-title", "alert-description", "alert-action"]) {
      expect(container.querySelector(`[data-slot=${slot}]`)).not.toBeNull()
    }
  })

  it("is neutral, plain, auto and a status by default", () => {
    render(<Alert>Saved</Alert>)
    const alert = getStatus()
    expect(alert).toHaveAttribute("data-tone", "neutral")
    expect(alert).toHaveAttribute("data-emphasis", "plain")
    expect(alert).toHaveAttribute("data-layout", "auto")
    expect(alert.className).toContain("bg-card")
  })

  it("plain: a card whose icon and text take the tone, and no button is re-coloured", () => {
    render(<Alert tone="success">Saved</Alert>)
    const className = getStatus().className
    expect(className).toContain("bg-card")
    expect(className).toContain("ring-hairline")
    expect(className).toContain("[--alert-tint:var(--color-success-subtle-foreground)]")
    expect(className).toContain("text-(color:--alert-tint)")
    expect(className).not.toContain("bg-success-subtle")
    expect(className).not.toContain("[--secondary:")
    expect(className).not.toContain("[--accent:")
  })

  it("subtle neutral is the muted fill", () => {
    render(<Alert emphasis="subtle">Saved</Alert>)
    expect(getStatus().className).toContain("bg-muted")
  })

  it.each([
    ["info", "status"],
    ["success", "status"],
    ["warning", "alert"],
    ["destructive", "alert"],
  ] as const)("subtle %s takes its subtle pair and is a %s", (tone, role) => {
    render(
      <Alert tone={tone} emphasis="subtle">
        Message
      </Alert>,
    )
    const alert = role === "status" ? getStatus() : screen.getByRole(role)
    expect(alert).toHaveAttribute("data-tone", tone)
    expect(alert.className).toContain(`bg-${tone}-subtle`)
    expect(alert.className).toContain(`text-${tone}-subtle-foreground`)
  })

  describe("the tone for a screen reader", () => {
    it.each([
      ["info", "status", "Info:"],
      ["success", "status", "Success:"],
      ["warning", "alert", "Warning:"],
      ["destructive", "alert", "Error:"],
    ] as const)("%s is read as %s with %s first", (tone, role, word) => {
      render(
        <Alert tone={tone}>
          <AlertTitle>Something happened</AlertTitle>
        </Alert>,
      )
      const alert = role === "status" ? getStatus() : screen.getByRole(role)
      const label = alert.querySelector("[data-slot=alert-tone-label]")!
      expect(label.className).toContain("sr-only")
      expect(alert.textContent).toMatch(new RegExp(`^${word} Something happened`))
    })

    it("says nothing extra for neutral", () => {
      render(<Alert>Saved</Alert>)
      expect(getStatus().querySelector("[data-slot=alert-tone-label]")).toBeNull()
    })

    it("takes a translation, or none", () => {
      const { rerender } = render(
        <Alert tone="destructive" toneLabel="Fehler">
          Abgelehnt
        </Alert>,
      )
      expect(screen.getByRole("alert").textContent).toBe("Fehler: Abgelehnt")
      rerender(
        <Alert tone="destructive" toneLabel={false}>
          Abgelehnt
        </Alert>,
      )
      expect(screen.getByRole("alert").textContent).toBe("Abgelehnt")
    })

    it("stays with icon={false}", () => {
      render(
        <Alert tone="warning" icon={false}>
          Careful
        </Alert>,
      )
      expect(screen.getByRole("alert").textContent).toBe("Warning: Careful")
    })
  })

  it("stacks its buttons by its own width with layout auto", () => {
    render(<AlertNarrow />)
    const [narrow] = screen.getAllByRole("status").filter((element) => element.dataset.slot === "alert")
    expect(narrow.className).toContain("data-[layout=auto]:@container/alert")
    const action = narrow.querySelector("[data-slot=alert-action]")!
    expect(action.className).toContain("group-data-[layout=auto]/alert:mt-2.5")
    expect(action.className).toContain("group-data-[layout=auto]/alert:@sm/alert:col-start-3")
  })

  it("warning and destructive interrupt as role alert; neutral, info and success wait as role status", () => {
    const roles: Record<string, string | null> = {}
    for (const tone of ["neutral", "info", "success", "warning", "destructive"] as const) {
      const { unmount, container } = render(<Alert tone={tone}>Message</Alert>)
      roles[tone] = container.querySelector("[data-slot=alert]")!.getAttribute("role")
      unmount()
    }
    expect(roles).toEqual({ neutral: "status", info: "status", success: "status", warning: "alert", destructive: "alert" })
  })

  it("takes a role of its own", () => {
    render(
      <Alert tone="destructive" role="status">
        Message
      </Alert>,
    )
    expect(getStatus()).toBeInTheDocument()
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("maps shadcn's variant onto a tone, and tone wins", () => {
    const { rerender } = render(<Alert variant="destructive">Message</Alert>)
    expect(screen.getByRole("alert")).toHaveAttribute("data-tone", "destructive")
    rerender(
      <Alert variant="destructive" tone="success">
        Message
      </Alert>,
    )
    expect(getStatus()).toHaveAttribute("data-tone", "success")
  })

  it("draws the tone's icon, hidden from screen readers", () => {
    const { container } = render(<Alert tone="success">Saved</Alert>)
    const icon = container.querySelector("[data-slot=alert-icon]")!
    expect(icon).toHaveAttribute("aria-hidden", "true")
    expect(icon.querySelector("svg")).not.toBeNull()
  })

  it("takes another icon, or none", () => {
    const { container } = render(<AlertIcon />)
    const icons = container.querySelectorAll("[data-slot=alert-icon]")
    // The first alert has the custom icon, the second (icon={false}) none.
    expect(icons).toHaveLength(1)
    expect(icons[0].querySelector("svg.lucide")).not.toBeNull()
  })

  it("steps aside for an svg passed as a child", () => {
    const { container } = render(
      <Alert>
        <svg data-testid="own" />
        <AlertTitle>Heads up</AlertTitle>
      </Alert>,
    )
    // Both are in the DOM; the class hides ours when a direct svg child is there.
    expect(container.querySelector("[data-slot=alert]")!.className).toContain("has-[>svg]:[&>[data-slot=alert-icon]]:hidden")
  })

  it("renders the title as a heading when asked", () => {
    render(
      <Alert>
        <AlertTitle render={<h2 />}>Heads up</AlertTitle>
      </Alert>,
    )
    expect(screen.getByRole("heading", { level: 2, name: "Heads up" })).toHaveAttribute("data-slot", "alert-title")
  })

  it("puts the buttons under the text with layout stacked", () => {
    render(<AlertActionExample />)
    const stacked = screen.getByRole("alert")
    expect(stacked).toHaveAttribute("data-layout", "stacked")
    expect(within(stacked).getByRole("button", { name: "Update card" })).toBeInTheDocument()
    expect(within(stacked).getByRole("button", { name: "Not now" })).toBeInTheDocument()
  })

  it("thickens a link's underline under the pointer instead of changing its colour", () => {
    render(<AlertLink />)
    expect(screen.getByRole("link", { name: "Add a card" }).closest("[data-slot=alert-description]")!.className).toContain(
      "[&_a]:hover:decoration-2",
    )
  })

  it("keeps a list and a link inside the description", () => {
    render(<AlertList />)
    expect(within(screen.getByRole("alert")).getAllByRole("listitem")).toHaveLength(2)
    render(<AlertLink />)
    expect(screen.getByRole("link", { name: "Add a card" })).toBeInTheDocument()
  })

  describe("closing", () => {
    it("has a close button named Close that hides the alert", async () => {
      const onOpenChange = vi.fn()
      render(
        <Alert onOpenChange={onOpenChange}>
          <AlertTitle>Saved</AlertTitle>
          <AlertClose />
        </Alert>,
      )
      const close = screen.getByRole("button", { name: "Close" })
      expect(close).toHaveAttribute("data-slot", "alert-close")
      await userEvent.click(close)
      expect(onOpenChange).toHaveBeenCalledWith(false)
      expect(queryStatus()).toBeNull()
    })

    it("stays when the page keeps it open", async () => {
      render(
        <Alert open>
          <AlertTitle>Saved</AlertTitle>
          <AlertClose />
        </Alert>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Close" }))
      expect(getStatus()).toBeInTheDocument()
    })

    it("stays when the click is prevented", async () => {
      render(
        <Alert>
          <AlertTitle>Saved</AlertTitle>
          <AlertClose onClick={(event) => event.preventDefault()} />
        </Alert>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Close" }))
      expect(getStatus()).toBeInTheDocument()
    })

    it("starts closed with defaultOpen false", () => {
      render(<Alert defaultOpen={false}>Saved</Alert>)
      expect(queryStatus()).toBeNull()
    })

    it("centres beside an inline button whichever is written first", () => {
      render(
        <Alert>
          <AlertClose />
          <AlertTitle>Saved</AlertTitle>
          <AlertAction>
            <button type="button">Undo</button>
          </AlertAction>
        </Alert>,
      )
      expect(screen.getByRole("button", { name: "Close" }).className).toContain(
        "group-[[data-layout=inline]:has(>[data-slot=alert-action])]/alert:self-center",
      )
    })

    it("is named by its own text when it has some", () => {
      render(
        <Alert>
          <AlertTitle>Saved</AlertTitle>
          <AlertClose size="sm">Dismiss</AlertClose>
        </Alert>,
      )
      const close = screen.getByRole("button", { name: "Dismiss" })
      expect(close).not.toHaveAttribute("aria-label")
    })

    it("takes a translated name", () => {
      render(<AlertRtl />)
      expect(screen.getByRole("button", { name: "إغلاق" })).toBeInTheDocument()
    })

    it("can be brought back, and focus moves to what is left", async () => {
      render(<AlertCloseExample />)
      await userEvent.click(screen.getByRole("button", { name: "Close" }))
      expect(queryStatus()).toBeNull()
      const show = screen.getByRole("button", { name: "Show the alert" })
      await vi.waitFor(() => expect(show).toHaveFocus())
      await userEvent.click(show)
      expect(getStatus()).toBeInTheDocument()
    })

    describe("focus after closing", () => {
      it("goes to the next focusable element after the alert", async () => {
        render(
          <>
            <button type="button">Before</button>
            <Alert>
              <AlertTitle>Saved</AlertTitle>
              <AlertClose />
            </Alert>
            <a href="#next">After</a>
            <button type="button">Later</button>
          </>,
        )
        await userEvent.click(screen.getByRole("button", { name: "Close" }))
        expect(screen.getByRole("link", { name: "After" })).toHaveFocus()
      })

      it("goes to the one before it when the alert is last", async () => {
        render(
          <>
            <button type="button">Before</button>
            <Alert>
              <AlertTitle>Saved</AlertTitle>
              <AlertClose />
            </Alert>
          </>,
        )
        await userEvent.click(screen.getByRole("button", { name: "Close" }))
        expect(screen.getByRole("button", { name: "Before" })).toHaveFocus()
      })

      it("skips what cannot take focus", async () => {
        render(
          <>
            <Alert>
              <AlertTitle>Saved</AlertTitle>
              <AlertClose />
            </Alert>
            <button type="button" disabled>
              Disabled
            </button>
            <div hidden>
              <button type="button">Hidden</button>
            </div>
            <button type="button">Reachable</button>
          </>,
        )
        await userEvent.click(screen.getByRole("button", { name: "Close" }))
        expect(screen.getByRole("button", { name: "Reachable" })).toHaveFocus()
      })

      it("stays in the alert's own part of the page", async () => {
        render(
          <>
            <main>
              <button type="button">In main</button>
              <Alert>
                <AlertTitle>Saved</AlertTitle>
                <AlertClose />
              </Alert>
            </main>
            <aside>
              <button type="button">Toast action</button>
            </aside>
          </>,
        )
        await userEvent.click(screen.getByRole("button", { name: "Close" }))
        expect(screen.getByRole("button", { name: "In main" })).toHaveFocus()
      })

      it("skips what is hidden by a style", async () => {
        const original = HTMLElement.prototype.checkVisibility
        HTMLElement.prototype.checkVisibility = function (this: HTMLElement) {
          return this.textContent !== "Styled away"
        }
        try {
          render(
            <>
              <Alert>
                <AlertTitle>Saved</AlertTitle>
                <AlertClose />
              </Alert>
              <button type="button">Styled away</button>
              <button type="button">Seen</button>
            </>,
          )
          await userEvent.click(screen.getByRole("button", { name: "Close" }))
          expect(screen.getByRole("button", { name: "Seen" })).toHaveFocus()
        } finally {
          HTMLElement.prototype.checkVisibility = original
        }
      })

      it("skips the inactive items of a roving group", async () => {
        render(
          <>
            <Alert>
              <AlertTitle>Saved</AlertTitle>
              <AlertClose />
            </Alert>
            <div role="tablist">
              <button type="button" role="tab" tabIndex={-1}>
                Inactive tab
              </button>
              <button type="button" role="tab" tabIndex={0}>
                Active tab
              </button>
            </div>
          </>,
        )
        await userEvent.click(screen.getByRole("button", { name: "Close" }))
        expect(screen.getByRole("tab", { name: "Active tab" })).toHaveFocus()
      })

      it("goes to the next element in the dialog, past the end of a form", async () => {
        render(
          <div role="dialog" aria-label="Billing">
            <form aria-label="Card">
              <input aria-label="Card number" />
              <Alert>
                <AlertTitle>Saved</AlertTitle>
                <AlertClose />
              </Alert>
            </form>
            <button type="button">Save</button>
          </div>,
        )
        await userEvent.click(screen.getByRole("button", { name: "Close" }))
        expect(screen.getByRole("button", { name: "Save" })).toHaveFocus()
      })

      it("never leaves the main content for a toast at the end of the page", async () => {
        render(
          <>
            <main>
              <Alert>
                <AlertTitle>Saved</AlertTitle>
                <AlertClose />
              </Alert>
            </main>
            <button type="button">Toast action</button>
          </>,
        )
        await userEvent.click(screen.getByRole("button", { name: "Close" }))
        expect(screen.getByRole("button", { name: "Toast action" })).not.toHaveFocus()
      })

      it("still moves focus when the page closes the alert a render later", async () => {
        function Example() {
          const [open, setOpen] = React.useState(true)
          return (
            <>
              <Alert open={open} onOpenChange={(next) => setTimeout(() => setOpen(next), 0)}>
                <AlertTitle>Saved</AlertTitle>
                <AlertClose />
              </Alert>
              <button type="button">After</button>
            </>
          )
        }
        render(<Example />)
        await userEvent.click(screen.getByRole("button", { name: "Close" }))
        await waitFor(() => expect(screen.getByRole("button", { name: "After" })).toHaveFocus())
      })

      it("keeps a badge in the text out of the tint", () => {
        render(
          <Alert tone="info" emphasis="subtle">
            Message
          </Alert>,
        )
        const className = getStatus().className
        expect(className).not.toMatch(/(^|\s)\[--secondary:/)
        expect(className).not.toMatch(/(^|\s)\[--accent:/)
      })

      it("goes to finalFocus when given", async () => {
        function Example() {
          const heading = React.useRef<HTMLHeadingElement>(null)
          return (
            <>
              <h1 ref={heading} tabIndex={-1}>
                Billing
              </h1>
              <Alert finalFocus={heading}>
                <AlertTitle>Saved</AlertTitle>
                <AlertClose />
              </Alert>
              <button type="button">After</button>
            </>
          )
        }
        render(<Example />)
        await userEvent.click(screen.getByRole("button", { name: "Close" }))
        expect(screen.getByRole("heading", { name: "Billing" })).toHaveFocus()
      })

      it("stays in the alert when the page keeps it open", async () => {
        render(
          <>
            <Alert open>
              <AlertTitle>Saved</AlertTitle>
              <AlertClose />
            </Alert>
            <button type="button">After</button>
          </>,
        )
        const close = screen.getByRole("button", { name: "Close" })
        await userEvent.click(close)
        expect(close).toHaveFocus()
      })

      it("leaves focus alone when the page has already moved it", async () => {
        function Example() {
          const [open, setOpen] = React.useState(true)
          const own = React.useRef<HTMLButtonElement>(null)
          return (
            <>
              <button ref={own} type="button">
                Mine
              </button>
              <Alert
                open={open}
                onOpenChange={(next) => {
                  own.current?.focus()
                  setOpen(next)
                }}
              >
                <AlertTitle>Saved</AlertTitle>
                <AlertClose />
              </Alert>
              <button type="button">After</button>
            </>
          )
        }
        render(<Example />)
        await userEvent.click(screen.getByRole("button", { name: "Close" }))
        expect(screen.getByRole("button", { name: "Mine" })).toHaveFocus()
      })

      it("does nothing when the alert is closed from elsewhere", async () => {
        function Example() {
          const [open, setOpen] = React.useState(true)
          return (
            <>
              <button type="button" onClick={() => setOpen(false)}>
                Hide
              </button>
              <Alert open={open}>
                <AlertTitle>Saved</AlertTitle>
              </Alert>
              <button type="button">After</button>
            </>
          )
        }
        render(<Example />)
        const hide = screen.getByRole("button", { name: "Hide" })
        await userEvent.click(hide)
        expect(hide).toHaveFocus()
      })
    })

    it("closes from the keyboard", async () => {
      render(
        <Alert>
          <AlertTitle>Saved</AlertTitle>
          <AlertClose />
        </Alert>,
      )
      await userEvent.tab()
      expect(screen.getByRole("button", { name: "Close" })).toHaveFocus()
      await userEvent.keyboard("{Enter}")
      expect(queryStatus()).toBeNull()
    })
  })

  it("subtle re-points the ghost hover fill, so no gray sits on a tint", () => {
    render(
      <Alert tone="info" emphasis="subtle">
        Message
      </Alert>,
    )
    expect(getStatus().className).toContain("[&>[data-slot=alert-close]]:[--accent:color-mix(in_oklab,var(--alert-tint)_10%,transparent)]")
  })

  it("subtle re-points the secondary fill to a darker step of its own colour", () => {
    render(
      <Alert tone="info" emphasis="subtle">
        Message
      </Alert>,
    )
    const className = getStatus().className
    expect(className).toContain("[--alert-tint:var(--color-info-subtle-foreground)]")
    expect(className).toContain("[&>[data-slot=alert-action]]:[--secondary:color-mix(in_oklab,var(--alert-tint)_14%,transparent)]")
  })

  it("the close button takes the alert's colour only on a tint", () => {
    render(<AlertSubtleAction />)
    expect(screen.getByRole("button", { name: "Close" }).className).toContain("group-data-[emphasis=subtle]/alert:text-inherit!")
  })

  it("keeps an edge in forced colors", () => {
    render(<Alert>Message</Alert>)
    expect(getStatus().className).toContain("forced-colors:border-[CanvasText]")
  })

  it.each([
    ["demo", AlertDemo],
    ["tones", AlertTones],
    ["action", AlertActionExample],
    ["close", AlertCloseExample],
    ["list", AlertList],
    ["narrow", AlertNarrow],
    ["link", AlertLink],
    ["icon", AlertIcon],
    ["rtl", AlertRtl],
    ["subtle", AlertSubtle],
    ["subtle-action", AlertSubtleAction],
  ] as const)("the %s example has no accessibility violations", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
