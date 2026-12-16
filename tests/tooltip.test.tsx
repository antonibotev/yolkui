import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import TooltipDemo from "@/components/examples/tooltip-demo"
import TooltipDisabled from "@/components/examples/tooltip-disabled"
import TooltipSides from "@/components/examples/tooltip-sides"
import { expectNoA11yViolations } from "./a11y"

function Example({ disabled }: { disabled?: boolean }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" disabled={disabled} />}>Publish</TooltipTrigger>
        <TooltipContent>Only owners can publish</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

describe("Tooltip", () => {
  describe("opening and closing", () => {
    it("is hidden until focus, then shows", async () => {
      const user = userEvent.setup()
      render(<Example />)
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
      await user.tab()
      expect(await screen.findByRole("tooltip")).toHaveTextContent("Only owners can publish")
    })

    it("opens on hover and closes when the pointer leaves", async () => {
      const user = userEvent.setup()
      render(<Example />)
      const button = screen.getByRole("button", { name: "Publish" })
      await user.hover(button)
      expect(await screen.findByRole("tooltip")).toHaveTextContent("Only owners can publish")
      await user.unhover(button)
      await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument())
    })

    it("closes when focus leaves the trigger", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Example />
          <button>Next</button>
        </>,
      )
      await user.tab()
      await screen.findByRole("tooltip")
      await user.tab()
      expect(screen.getByRole("button", { name: "Next" })).toHaveFocus()
      await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument())
    })

    it("closes on Escape", async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.tab()
      await screen.findByRole("tooltip")
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument())
    })

    it("never opens on a tap", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.pointer({
        keys: "[TouchA]",
        target: screen.getByRole("button", { name: "Publish" }),
      })
      await new Promise((resolve) => setTimeout(resolve, 100))
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
    })

    it("follows open when controlled and reports each change with onOpenChange, saying why", async () => {
      const user = userEvent.setup()
      const reasons: string[] = []
      function Controlled() {
        const [open, setOpen] = React.useState(false)
        return (
          <Tooltip
            open={open}
            onOpenChange={(next, details) => {
              reasons.push(`${next} ${details.reason}`)
              setOpen(next)
            }}
          >
            <TooltipTrigger render={<Button />}>Share</TooltipTrigger>
            <TooltipContent>Copy a link</TooltipContent>
          </Tooltip>
        )
      }
      render(<Controlled />)
      await user.tab()
      await screen.findByRole("tooltip")
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument())
      expect(reasons).toEqual(["true trigger-focus", "false escape-key"])
    })
  })

  describe("focus", () => {
    it("keeps focus on the trigger while it shows, and after Escape", async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.tab()
      const button = screen.getByRole("button", { name: "Publish" })
      await screen.findByRole("tooltip")
      expect(button).toHaveFocus()
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument())
      expect(button).toHaveFocus()
    })
  })

  describe("disabled", () => {
    it("opens on an inactive button, which stays focusable", async () => {
      const user = userEvent.setup()
      render(<Example disabled />)
      await user.tab()
      const button = screen.getByRole("button", { name: "Publish" })
      expect(button).toHaveFocus()
      expect(button).toHaveAttribute("aria-disabled", "true")
      expect(await screen.findByRole("tooltip")).toBeVisible()
    })
  })

  describe("structure", () => {
    it("is a tooltip the trigger points at with aria-describedby", async () => {
      const user = userEvent.setup()
      render(<Example />)
      const button = screen.getByRole("button", { name: "Publish" })
      await user.tab()
      const tip = await screen.findByRole("tooltip")
      const ids = button.getAttribute("aria-describedby")!.split(" ")
      expect(ids.some((id) => tip.contains(document.getElementById(id)))).toBe(true)
    })

    it("describes the trigger before it opens", async () => {
      render(<Example />)
      const button = screen.getByRole("button", { name: "Publish" })
      await waitFor(() => expect(button).toHaveAccessibleDescription("Only owners can publish"))
    })

    it("keeps the trigger's name and its own description", async () => {
      render(
        <Tooltip>
          <TooltipTrigger render={<Button aria-describedby="hint" aria-label="Copy" size="icon" />} />
          <TooltipContent>Copy to clipboard</TooltipContent>
          <p id="hint">Copies the link</p>
        </Tooltip>,
      )
      const button = screen.getByRole("button", { name: "Copy" })
      await waitFor(() => expect(button).toHaveAccessibleDescription("Copies the link Copy to clipboard"))
    })

    it("keeps the link to the trigger when the popup gets its own id", async () => {
      render(
        <Tooltip>
          <TooltipTrigger render={<Button />}>Share</TooltipTrigger>
          <TooltipContent id="mine">Copy a link to this page</TooltipContent>
        </Tooltip>,
      )
      const button = screen.getByRole("button", { name: "Share" })
      await waitFor(() => expect(button).toHaveAccessibleDescription("Copy a link to this page"))
    })

    it("type=label names the trigger instead of describing it", async () => {
      render(
        <Tooltip type="label">
          <TooltipTrigger render={<Button size="icon" aria-labelledby="group-name" />}>
            <svg />
          </TooltipTrigger>
          <TooltipContent shortcut="⌘B">Bold</TooltipContent>
          <span id="group-name">Format</span>
        </Tooltip>,
      )
      const button = await screen.findByRole("button", { name: "Format Bold" })
      expect(button).not.toHaveAttribute("aria-describedby")
    })

    it("an icon button named by its tooltip raises no missing-label warning", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <Tooltip type="label">
          <TooltipTrigger render={<Button size="icon" />}>
            <svg />
          </TooltipTrigger>
          <TooltipContent>Bold</TooltipContent>
        </Tooltip>,
      )
      await screen.findByRole("button", { name: "Bold" })
      expect(warn).not.toHaveBeenCalled()
      warn.mockRestore()
    })

    it("a rendered component keeps its own data-slot", () => {
      render(
        <Tooltip>
          <TooltipTrigger render={<Button />}>Share</TooltipTrigger>
          <TooltipContent>Copy a link</TooltipContent>
        </Tooltip>,
      )
      expect(screen.getByRole("button", { name: "Share" })).toHaveAttribute("data-slot", "button")
    })
  })

  describe("our parts", () => {
    it("opens at once with no provider above, and waits for a provider's delay", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const { unmount } = render(
        <Tooltip>
          <TooltipTrigger render={<Button />}>Now</TooltipTrigger>
          <TooltipContent>At once</TooltipContent>
        </Tooltip>,
      )
      await user.hover(screen.getByRole("button", { name: "Now" }))
      await waitFor(() => expect(screen.getByRole("tooltip")).toBeInTheDocument(), { timeout: 50 })
      unmount()
      render(
        <TooltipProvider delay={400}>
          <Tooltip>
            <TooltipTrigger render={<Button />}>Later</TooltipTrigger>
            <TooltipContent>After a moment</TooltipContent>
          </Tooltip>
        </TooltipProvider>,
      )
      await user.hover(screen.getByRole("button", { name: "Later" }))
      await new Promise((resolve) => setTimeout(resolve, 150))
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
      expect(await screen.findByRole("tooltip", {}, { timeout: 1000 })).toHaveTextContent("After a moment")
    })

    it("in a provider, shows one at a time: the next replaces the last", async () => {
      const user = userEvent.setup()
      render(
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger render={<Button />}>Bold</TooltipTrigger>
            <TooltipContent>Bold text</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger render={<Button />}>Italic</TooltipTrigger>
            <TooltipContent>Italic text</TooltipContent>
          </Tooltip>
        </TooltipProvider>,
      )
      await user.hover(screen.getByRole("button", { name: "Bold" }))
      await screen.findByRole("tooltip")
      await user.hover(screen.getByRole("button", { name: "Italic" }))
      await waitFor(() => expect(screen.getAllByRole("tooltip").map((tip) => tip.textContent)).toEqual(["Italic text"]))
    })

    it("opens on the side it is given", async () => {
      const user = userEvent.setup()
      render(
        <Tooltip>
          <TooltipTrigger render={<Button />}>Below</TooltipTrigger>
          <TooltipContent side="bottom">Shown below</TooltipContent>
        </Tooltip>,
      )
      await user.hover(screen.getByRole("button", { name: "Below" }))
      await waitFor(() => expect(screen.getByRole("tooltip")).toHaveAttribute("data-side", "bottom"))
    })

    it("shows a shortcut beside the text and keeps it out of the trigger's description", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <Tooltip>
          <TooltipTrigger render={<Button aria-keyshortcuts="Meta+S" />}>Save</TooltipTrigger>
          <TooltipContent shortcut="⌘S">Save the draft</TooltipContent>
        </Tooltip>,
      )
      const button = screen.getByRole("button", { name: "Save" })
      await waitFor(() => expect(button).toHaveAccessibleDescription("Save the draft"))
      await user.hover(button)
      const tip = await screen.findByRole("tooltip")
      expect(tip.querySelector("kbd")).toHaveTextContent("⌘S")
      expect(button).toHaveAttribute("aria-keyshortcuts", "Meta+S")
    })
  })

  describe("accessibility", () => {
    it("has no axe violations, closed and open", async () => {
      const user = userEvent.setup()
      const { container } = render(<Example />)
      await expectNoA11yViolations(container)
      await user.tab()
      // The open popup is portalled to body; axe checks it, its own landmark aside.
      await expectNoA11yViolations(screen.getByRole("tooltip"))
    })

    it("has no axe violations in the docs examples, closed and open", async () => {
      const user = userEvent.setup()
      for (const Ex of [TooltipDemo, TooltipSides, TooltipDisabled]) {
        const { container, unmount } = render(<Ex />)
        await expectNoA11yViolations(container)
        await user.tab()
        // Portalled to body, outside any landmark of this bare test page: checked on its own.
        await expectNoA11yViolations(await screen.findByRole("tooltip"))
        unmount()
      }
    })
  })
})
