// Collapsible's behaviour, one test per line of its list. Sources: the WAI-ARIA APG
// disclosure pattern, Base UI's Collapsible (every part and prop, 1.8), and our own
// additions. What needs a real browser (find in page, the height animation, measured
// sizes) is owed to e2e/collapsible.spec.ts.
import * as React from "react"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import CollapsibleBasic from "@/components/examples/collapsible-basic"
import CollapsibleControlled from "@/components/examples/collapsible-controlled"
import CollapsibleDemo from "@/components/examples/collapsible-demo"
import CollapsibleDisabled from "@/components/examples/collapsible-disabled"
import CollapsibleFileTree from "@/components/examples/collapsible-file-tree"
import CollapsibleFind from "@/components/examples/collapsible-find"
import CollapsibleRtl from "@/components/examples/collapsible-rtl"
import CollapsibleSettings from "@/components/examples/collapsible-settings"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

function Details({
  contentProps = {},
  triggerProps = {},
  ...props
}: React.ComponentProps<typeof Collapsible> & {
  contentProps?: Partial<React.ComponentProps<typeof CollapsibleContent>>
  triggerProps?: Partial<React.ComponentProps<typeof CollapsibleTrigger>>
}) {
  return (
    <Collapsible {...props}>
      <CollapsibleTrigger {...triggerProps}>Details</CollapsibleTrigger>
      <CollapsibleContent {...contentProps}>
        The details <a href="#top">a link inside</a>
      </CollapsibleContent>
    </Collapsible>
  )
}

const trigger = (name: string | RegExp = "Details") => screen.getByRole("button", { name })
const content = () => document.querySelector<HTMLElement>("[data-slot=collapsible-content]")
const expectOpen = () => {
  expect(trigger()).toHaveAttribute("aria-expanded", "true")
  expect(screen.getByText(/The details/)).toBeVisible()
}
const expectClosed = () => {
  expect(trigger()).toHaveAttribute("aria-expanded", "false")
  expect(screen.queryByText(/The details/)).toBeNull()
}

describe("Collapsible", () => {
  describe("showing and hiding", () => {
    it("starts closed, with the content out of the page", () => {
      render(<Details />)
      expectClosed()
      expect(content()).toBeNull()
    })

    it("starts open with defaultOpen", () => {
      render(<Details defaultOpen />)
      expectOpen()
    })

    it("shows the content on click and hides it on the next", async () => {
      const user = userEvent.setup()
      render(<Details />)
      await user.click(trigger())
      expectOpen()
      await user.click(trigger())
      await act(settle)
      expectClosed()
    })

    it("follows open when controlled and reports each change with onOpenChange", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      function Controlled() {
        const [open, setOpen] = React.useState(false)
        return (
          <Details
            open={open}
            onOpenChange={(next, details) => {
              onOpenChange(next, details.reason)
              setOpen(next)
            }}
          />
        )
      }
      render(<Controlled />)
      await user.click(trigger())
      expect(onOpenChange).toHaveBeenLastCalledWith(true, "trigger-press")
      expectOpen()
      await user.click(trigger())
      await act(settle)
      expect(onOpenChange).toHaveBeenLastCalledWith(false, "trigger-press")
      expectClosed()
    })

    it("stays as it is when controlled and the change is not taken", async () => {
      const user = userEvent.setup()
      render(<Details open={false} onOpenChange={() => {}} />)
      await user.click(trigger())
      expectClosed()
    })

    it("lets a change be canceled", async () => {
      const user = userEvent.setup()
      render(<Details onOpenChange={(_open, details) => details.cancel()} />)
      await user.click(trigger())
      expectClosed()
    })

    it("opens and closes when open is set from outside", async () => {
      const { rerender } = render(<Details open={false} />)
      expectClosed()
      rerender(<Details open />)
      expectOpen()
      rerender(<Details open={false} />)
      await act(settle)
      expectClosed()
    })
  })

  describe("keyboard", () => {
    it("shows and hides the content with Enter, focus staying on the trigger", async () => {
      const user = userEvent.setup()
      render(<Details />)
      await user.tab()
      expect(trigger()).toHaveFocus()
      await user.keyboard("{Enter}")
      expectOpen()
      expect(trigger()).toHaveFocus()
      await user.keyboard("{Enter}")
      await act(settle)
      expectClosed()
      expect(trigger()).toHaveFocus()
    })

    it("shows and hides the content with Space, focus staying on the trigger", async () => {
      const user = userEvent.setup()
      render(<Details />)
      await user.tab()
      await user.keyboard(" ")
      expectOpen()
      expect(trigger()).toHaveFocus()
      await user.keyboard(" ")
      await act(settle)
      expectClosed()
      expect(trigger()).toHaveFocus()
    })

    it("moves Tab from the trigger into the open content, and past the closed one", async () => {
      const user = userEvent.setup()
      const { unmount } = render(
        <>
          <Details defaultOpen />
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      await user.tab()
      expect(screen.getByRole("link", { name: "a link inside" })).toHaveFocus()
      unmount()

      render(
        <>
          <Details />
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("moves focus to the trigger when the content closes with focus inside, mounted or kept", { tags: ["@enhancement"] }, async () => {
      for (const keepMounted of [false, true]) {
        const user = userEvent.setup()
        function SelfClosing() {
          const [open, setOpen] = React.useState(true)
          return (
            <Collapsible open={open} onOpenChange={setOpen}>
              <CollapsibleTrigger>Settings</CollapsibleTrigger>
              <CollapsibleContent keepMounted={keepMounted}>
                <button type="button" onClick={() => setOpen(false)}>
                  Done
                </button>
              </CollapsibleContent>
            </Collapsible>
          )
        }
        const { unmount } = render(<SelfClosing />)
        await user.click(screen.getByRole("button", { name: "Done" }))
        await act(settle)
        expect(trigger("Settings"), `keepMounted ${keepMounted}`).toHaveAttribute("aria-expanded", "false")
        expect(trigger("Settings"), `keepMounted ${keepMounted}`).toHaveFocus()
        unmount()
      }
    })

    it("moves focus to its own trigger, not to one of a collapsible nested inside", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      function Nested() {
        const [open, setOpen] = React.useState(true)
        return (
          <Collapsible open={open} onOpenChange={setOpen}>
            <CollapsibleContent>
              <Collapsible>
                <CollapsibleTrigger>Inner</CollapsibleTrigger>
                <CollapsibleContent>Inner text</CollapsibleContent>
              </Collapsible>
              <button type="button" onClick={() => setOpen(false)}>
                Done
              </button>
            </CollapsibleContent>
            <CollapsibleTrigger>Outer</CollapsibleTrigger>
          </Collapsible>
        )
      }
      render(<Nested />)
      await user.click(screen.getByRole("button", { name: "Done" }))
      await act(settle)
      expect(trigger("Outer")).toHaveFocus()
    })

    it("leaves focus alone when the content closes with focus elsewhere", async () => {
      const user = userEvent.setup()
      function Outside() {
        const [open, setOpen] = React.useState(true)
        return (
          <>
            <Details open={open} onOpenChange={setOpen} />
            <button type="button" onClick={() => setOpen(false)}>
              Close from outside
            </button>
          </>
        )
      }
      render(<Outside />)
      await user.click(screen.getByRole("button", { name: "Close from outside" }))
      await act(settle)
      expectClosed()
      expect(screen.getByRole("button", { name: "Close from outside" })).toHaveFocus()
    })
  })

  describe("disabled", () => {
    it("marks a disabled trigger aria-disabled, keeps it focusable and closed", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Details disabled />)
      expect(trigger()).toHaveAttribute("aria-disabled", "true")
      expect(trigger()).not.toBeDisabled()
      await user.tab()
      expect(trigger()).toHaveFocus()
      await user.click(trigger())
      await user.keyboard("{Enter}")
      await user.keyboard(" ")
      expectClosed()
    })

    it("keeps an open disabled collapsible open", async () => {
      const user = userEvent.setup()
      render(<Details disabled defaultOpen />)
      await user.click(trigger())
      expectOpen()
    })

    it("keeps a disabled trigger's reason in its Tooltip, as its description", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<CollapsibleDisabled />)
      const button = trigger("Audit log")
      expect(button).toHaveAttribute("aria-disabled", "true")
      await user.tab()
      expect(button).toHaveFocus()
      expect(await screen.findByRole("tooltip")).toHaveTextContent("Available on the Business plan")
      expect(button).toHaveAccessibleDescription("Available on the Business plan")
      await user.keyboard("{Enter}")
      expect(button).toHaveAttribute("aria-expanded", "false")
    })
  })

  describe("structure", () => {
    it("makes the trigger a native button that says whether the content shows", async () => {
      const user = userEvent.setup()
      render(<Details />)
      expect(trigger().tagName).toBe("BUTTON")
      expect(trigger()).toHaveAttribute("type", "button")
      expect(trigger()).toHaveAttribute("aria-expanded", "false")
      await user.click(trigger())
      expect(trigger()).toHaveAttribute("aria-expanded", "true")
    })

    it("points the trigger at the content with aria-controls while it shows", async () => {
      const user = userEvent.setup()
      render(<Details />)
      expect(trigger()).not.toHaveAttribute("aria-controls")
      await user.click(trigger())
      expect(content()!.id).toBeTruthy()
      expect(trigger()).toHaveAttribute("aria-controls", content()!.id)
    })

    it("keeps the same name open and closed", async () => {
      const user = userEvent.setup()
      render(<Details />)
      await user.click(trigger())
      expect(trigger()).toHaveAccessibleName("Details")
    })

    it("keeps the data-slots shadcn's code looks for", () => {
      const { container } = render(<Details defaultOpen />)
      for (const slot of ["collapsible", "collapsible-trigger", "collapsible-content"]) expect(container.querySelector(`[data-slot=${slot}]`), slot).toBeInTheDocument()
    })

    it("marks the root, the trigger and the content with the open state", async () => {
      const user = userEvent.setup()
      const { container } = render(<Details contentProps={{ keepMounted: true }} />)
      const root = container.querySelector("[data-slot=collapsible]")!
      expect(root).toHaveAttribute("data-closed")
      expect(content()).toHaveAttribute("data-closed")
      expect(trigger()).not.toHaveAttribute("data-panel-open")
      await user.click(trigger())
      expect(root).toHaveAttribute("data-open")
      expect(content()).toHaveAttribute("data-open")
      expect(trigger()).toHaveAttribute("data-panel-open")
    })
  })

  describe("mounting", () => {
    it("keeps the closed content in the page, hidden, with keepMounted", () => {
      render(<Details contentProps={{ keepMounted: true }} />)
      expect(content()).toBeInTheDocument()
      expect(content()).toHaveAttribute("hidden")
      expect(screen.getByText(/The details/)).not.toBeVisible()
    })

    it("keeps the closed content findable with hiddenUntilFound", { tags: ["@enhancement"] }, () => {
      render(<Details contentProps={{ hiddenUntilFound: true }} />)
      expect(content()).toHaveAttribute("hidden", "until-found")
    })

    it("hides the closed content of the find example until found", { tags: ["@enhancement"] }, () => {
      render(<CollapsibleFind />)
      expect(content()).toHaveAttribute("hidden", "until-found")
      expect(content()).toHaveTextContent("carbon")
    })
  })

  describe("our parts", () => {
    it("slides the content to its measured height, at once under reduced motion", () => {
      render(<Details defaultOpen />)
      expect(content()).toHaveClass(
        "h-(--collapsible-panel-height)",
        "overflow-y-clip",
        "transition-[height]",
        "duration-150",
        "data-starting-style:h-0",
        "data-ending-style:h-0",
        "motion-reduce:transition-none",
      )
    })

    it("puts CollapsibleContent's className beside the animation classes, string or function", () => {
      const { unmount } = render(<Details defaultOpen contentProps={{ className: "w-full" }} />)
      expect(content()).toHaveClass("w-full", "transition-[height]")
      unmount()
      render(<Details defaultOpen contentProps={{ className: (state) => (state.open ? "is-open" : "is-closed") }} />)
      expect(content()).toHaveClass("is-open", "transition-[height]")
    })

    it("passes className through on the root and the trigger, string or function", () => {
      const { container } = render(<Details className={(state) => (state.open ? "root-open" : "root-closed")} triggerProps={{ className: "w-full" }} />)
      expect(container.querySelector("[data-slot=collapsible]")).toHaveClass("root-closed")
      expect(trigger()).toHaveClass("w-full")
    })

    it("takes the look of a Button through render and keeps its own state on it", async () => {
      const user = userEvent.setup()
      render(
        <Collapsible>
          <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>Details</CollapsibleTrigger>
          <CollapsibleContent>The details</CollapsibleContent>
        </Collapsible>,
      )
      expect(trigger()).toHaveAttribute("data-slot", "collapsible-trigger")
      expect(trigger()).toHaveAttribute("data-variant", "ghost")
      await user.click(trigger())
      expect(trigger()).toHaveAttribute("aria-expanded", "true")
    })

    it("hands the button to a ref", () => {
      const ref = React.createRef<HTMLButtonElement>()
      const contentRef = React.createRef<HTMLDivElement>()
      render(<Details defaultOpen triggerProps={{ ref }} contentProps={{ ref: contentRef }} />)
      expect(ref.current).toBe(trigger())
      expect(contentRef.current).toBe(content())
    })

    it("warns in development when a trigger has no name", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <>
          <Collapsible>
            <CollapsibleTrigger>
              <svg />
            </CollapsibleTrigger>
          </Collapsible>
          <Collapsible>
            <CollapsibleTrigger aria-label="Show all">
              <svg />
            </CollapsibleTrigger>
          </Collapsible>
        </>,
      )
      await act(settle)
      expect(warn).toHaveBeenCalledTimes(1)
      expect(String(warn.mock.calls[0][0])).toMatch(/CollapsibleTrigger: it has no name/)
      warn.mockRestore()
    })
  })

  describe("examples", () => {
    it("the demo shows one package and two more after its icon button is pressed", async () => {
      const user = userEvent.setup()
      render(<CollapsibleDemo />)
      expect(screen.getByText("@base-ui/react")).toBeVisible()
      expect(screen.queryByText("tailwindcss")).toBeNull()
      await user.click(trigger("Show all packages"))
      expect(screen.getByText("tailwindcss")).toBeVisible()
      expect(screen.getByText("class-variance-authority")).toBeVisible()
    })

    it("the controlled example changes the button's label with the state", async () => {
      const user = userEvent.setup()
      render(<CollapsibleControlled />)
      await user.click(trigger("Show 4 more teams"))
      expect(screen.getByText("Finance")).toBeVisible()
      expect(trigger("Show fewer teams")).toHaveAttribute("aria-expanded", "true")
    })

    it("the settings example does not submit its form from the trigger", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn((event: Event) => event.preventDefault())
      const { container } = render(<CollapsibleSettings />)
      container.querySelector("form")!.addEventListener("submit", onSubmit)
      await user.click(trigger("Advanced settings"))
      expect(onSubmit).not.toHaveBeenCalled()
      expect(screen.getByRole("textbox", { name: "Build command" })).toHaveValue("npm run build")
    })

    it("the file tree opens a folder inside an open folder", async () => {
      const user = userEvent.setup()
      render(<CollapsibleFileTree />)
      expect(trigger("components")).toHaveAttribute("aria-expanded", "true")
      expect(screen.queryByRole("button", { name: "button.tsx" })).toBeNull()
      await user.click(trigger("ui"))
      expect(screen.getByRole("button", { name: "button.tsx" })).toBeVisible()
      expect(trigger("lib")).toHaveAttribute("aria-expanded", "false")
    })

    it("the right-to-left example is Arabic in an RTL box", () => {
      const { container } = render(<CollapsibleRtl />)
      expect(container.firstElementChild).toHaveAttribute("dir", "rtl")
      expect(container.firstElementChild).toHaveAttribute("lang", "ar")
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example", async () => {
      for (const Example of [CollapsibleDemo, CollapsibleBasic, CollapsibleControlled, CollapsibleSettings, CollapsibleFileTree, CollapsibleDisabled, CollapsibleFind, CollapsibleRtl]) {
        const { container, unmount } = render(<Example />)
        await expectNoA11yViolations(container)
        unmount()
      }
    })

    it("has no axe violations closed, open and disabled", async () => {
      for (const props of [{}, { defaultOpen: true }, { disabled: true }, { disabled: true, defaultOpen: true }]) {
        const { container, unmount } = render(<Details {...props} />)
        await expectNoA11yViolations(container)
        unmount()
      }
    })
  })
})
