// Hover Card's behaviour, one test per line of its list. Sources: Base UI's Preview
// Card (1.8), shadcn's Hover Card and our popup rules. What needs a real browser
// (the pointer's delays, placement and flipping, the fade) is owed to
// e2e/hover-card.spec.ts.
import * as React from "react"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { describe, expect, it, vi } from "vitest"

import HoverCardDelay from "@/components/examples/hover-card-delay"
import HoverCardDemo from "@/components/examples/hover-card-demo"
import HoverCardRtl from "@/components/examples/hover-card-rtl"
import HoverCardSides from "@/components/examples/hover-card-sides"
import HoverCardText from "@/components/examples/hover-card-text"
import { ButtonLink } from "@/components/ui/button"
import { createHoverCardHandle, HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

function Profile({ contentProps = {}, triggerProps = {}, ...props }: React.ComponentProps<typeof HoverCard> & {
  contentProps?: Partial<React.ComponentProps<typeof HoverCardContent>>
  triggerProps?: Partial<React.ComponentProps<typeof HoverCardTrigger>>
}) {
  return (
    <HoverCard {...props}>
      <HoverCardTrigger href="/people/ada" delay={0} closeDelay={0} {...triggerProps}>
        @ada
      </HoverCardTrigger>
      <HoverCardContent {...contentProps}>Ada Lovelace, joined in March.</HoverCardContent>
    </HoverCard>
  )
}

const link = () => screen.getByRole("link", { name: "@ada" })
const card = () => document.querySelector<HTMLElement>("[data-slot=hover-card-content]")
const shown = () => waitFor(() => expect(card()).toBeInTheDocument())
const gone = () => waitFor(() => expect(card()).toBeNull())

describe("HoverCard", () => {
  describe("opening and closing", () => {
    it("starts with the link alone", () => {
      render(<Profile />)
      expect(link()).toHaveAttribute("href", "/people/ada")
      expect(card()).toBeNull()
    })

    it("shows the card when the pointer rests on the link and hides it when it leaves", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await user.hover(link())
      await shown()
      expect(card()).toHaveTextContent("Ada Lovelace, joined in March.")
      await user.unhover(link())
      await gone()
    })

    it("waits for delay before it opens", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      render(<Profile triggerProps={{ delay: 600 }} />)
      await user.hover(link())
      await act(() => vi.advanceTimersByTimeAsync(300))
      expect(card()).toBeNull()
      await act(() => vi.advanceTimersByTimeAsync(400))
      expect(card()).toBeInTheDocument()
      vi.useRealTimers()
    })

    it("shows the card while the keyboard has the link, and hides it on Escape", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await user.tab()
      expect(link()).toHaveFocus()
      await shown()
      await user.keyboard("{Escape}")
      await gone()
      expect(link()).toHaveFocus()
    })

    it("never moves focus into the card", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Profile />
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      await shown()
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("starts open with defaultOpen and follows open when controlled", async () => {
      const { unmount } = render(<Profile defaultOpen />)
      await shown()
      unmount()
      const onOpenChange = vi.fn()
      const user = userEvent.setup()
      render(<Profile open={false} onOpenChange={(next) => onOpenChange(next)} />)
      await user.hover(link())
      await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(true))
      expect(card()).toBeNull()
    })

    it("opens from a trigger outside it through a handle", async () => {
      const user = userEvent.setup()
      const handle = createHoverCardHandle()
      render(
        <>
          <HoverCardTrigger handle={handle} href="/far" delay={0}>
            Far link
          </HoverCardTrigger>
          <HoverCard handle={handle}>
            <HoverCardContent>From afar</HoverCardContent>
          </HoverCard>
        </>,
      )
      await user.hover(screen.getByRole("link", { name: "Far link" }))
      await shown()
      expect(card()).toHaveTextContent("From afar")
    })
  })

  describe("structure", () => {
    it("makes the trigger a real link that a click still follows", () => {
      render(<Profile />)
      expect(link().tagName).toBe("A")
      expect(link()).toHaveAttribute("data-slot", "hover-card-trigger")
      expect(link()).not.toHaveAttribute("aria-haspopup")
      expect(link()).not.toHaveAttribute("aria-expanded")
    })

    it("takes the look of another link through render and keeps that link's slot", () => {
      render(<Profile triggerProps={{ render: <ButtonLink variant="link" href="/people/ada" /> }} />)
      expect(link()).toHaveAttribute("data-slot", "button")
      expect(link()).toHaveAttribute("data-variant", "link")
    })

    it("puts the card in a portal with no role, so nothing announces it", async () => {
      const user = userEvent.setup()
      const { container } = render(<Profile />)
      await user.hover(link())
      await shown()
      expect(container.contains(card())).toBe(false)
      expect(card()).not.toHaveAttribute("role")
      expect(link()).not.toHaveAttribute("aria-describedby")
    })

    it("places the card 6 below the link, centred, and passes side and align on", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Profile />)
      await user.hover(link())
      await shown()
      expect(card()).toHaveAttribute("data-side", "bottom")
      expect(card()).toHaveAttribute("data-align", "center")
      unmount()
      render(<Profile contentProps={{ side: "top", align: "start" }} />)
      await user.hover(link())
      await shown()
      expect(card()).toHaveAttribute("data-side", "top")
      expect(card()).toHaveAttribute("data-align", "start")
    })

    it("puts the page's direction on its positioner only in a right-to-left part", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Profile />)
      await user.hover(link())
      await shown()
      expect(card()!.parentElement).not.toHaveAttribute("dir")
      unmount()
      render(
        <DirectionProvider direction="rtl">
          <div dir="rtl">
            <Profile />
          </div>
        </DirectionProvider>,
      )
      await user.hover(link())
      await shown()
      expect(card()!.parentElement).toHaveAttribute("dir", "rtl")
    })
  })

  describe("look", () => {
    it("wears the popup surface: 256 wide, 16 inside, the popover fill, a hairline and the popover shadow", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await user.hover(link())
      await shown()
      expect(card()).toHaveClass("w-64", "max-w-(--available-width)", "rounded-lg", "bg-popover", "p-4", "text-popover-foreground", "ring-1", "ring-hairline", "shadow-(--popover-shadow)")
      expect(card()).toHaveClass("dark:[--accent:var(--muted)]", "[--avatar-cutout:var(--color-popover)]", "forced-colors:border")
    })

    it("opens with a 150ms fade and scale from the link, with no scale under reduced motion", async () => {
      const user = userEvent.setup()
      render(<Profile />)
      await user.hover(link())
      await shown()
      expect(card()).toHaveClass(
        "origin-(--transform-origin)",
        "transition-[opacity,scale]",
        "duration-150",
        "data-starting-style:scale-95",
        "data-starting-style:opacity-0",
        "motion-reduce:data-starting-style:scale-100",
      )
    })

    it("takes a className, string or function, beside its own", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Profile contentProps={{ className: "w-80" }} />)
      await user.hover(link())
      await shown()
      expect(card()).toHaveClass("w-80", "bg-popover")
      expect(card()).not.toHaveClass("w-64")
      unmount()
      render(<Profile contentProps={{ className: (state) => (state.open ? "is-open" : "is-closed") }} />)
      await user.hover(link())
      await shown()
      expect(card()).toHaveClass("is-open", "bg-popover")
    })
  })

  describe("examples", () => {
    it("the demo shows a profile behind a name, the avatar hidden from a screen reader", async () => {
      const user = userEvent.setup()
      render(<HoverCardDemo />)
      await user.tab()
      await shown()
      expect(card()).toHaveTextContent("Ada Lovelace")
      expect(card()).toHaveTextContent("Joined in December 2021")
      expect(card()!.querySelector("[data-slot=avatar]")).toHaveAttribute("aria-hidden", "true")
    })

    it("the sentence example keeps an underlined link inside its text", () => {
      render(<HoverCardText />)
      const base = screen.getByRole("link", { name: "Base UI" })
      expect(base).toHaveAttribute("href", "https://base-ui.com")
      expect(base).toHaveClass("underline", "focus-visible:outline-2")
    })

    it("the sides example opens a card on the side each link names", async () => {
      const user = userEvent.setup()
      render(<HoverCardSides />)
      for (const side of ["top", "right", "bottom", "left"]) {
        await user.hover(screen.getByRole("link", { name: side }))
        await waitFor(() => expect(card()).toHaveAttribute("data-side", side))
        await user.unhover(screen.getByRole("link", { name: side }))
        await gone()
      }
    })

    it("the delay example opens at once", async () => {
      const user = userEvent.setup()
      render(<HoverCardDelay />)
      await user.hover(screen.getByRole("link", { name: "Release notes" }))
      await shown()
      expect(card()).toHaveAttribute("data-align", "start")
    })

    it("the right-to-left example gives the card Arabic text and an RTL positioner", async () => {
      const user = userEvent.setup()
      render(<HoverCardRtl />)
      await user.tab()
      await shown()
      expect(card()).toHaveAttribute("dir", "rtl")
      expect(card()).toHaveAttribute("lang", "ar")
      expect(card()!.parentElement).toHaveAttribute("dir", "rtl")
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example, closed and open", async () => {
      for (const Example of [HoverCardDemo, HoverCardText, HoverCardSides, HoverCardDelay, HoverCardRtl]) {
        const user = userEvent.setup()
        const { container, unmount } = render(<Example />)
        await expectNoA11yViolations(container)
        await user.tab()
        await act(settle)
        await waitFor(() => expect(card()).toBeInTheDocument(), { timeout: 2000 })
        // The card itself, as Tooltip's test does: it sits in a portal outside the page's
        // landmarks, which axe's page-level "region" rule would report for any popup.
        await expectNoA11yViolations(card()!)
        unmount()
      }
    })
  })
})
