import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from "@/components/ui/code-block"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const slots = (container: Element, name: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot=${name}]`)]

function Whole(props: React.ComponentProps<typeof CodeBlock>) {
  return (
    <CodeBlock {...props}>
      <CodeBlockHeader>
        <CodeBlockTitle>Terminal</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value="npm test" />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent aria-label="Terminal output">npm test</CodeBlockContent>
      <CodeBlockFooter>2 lines</CodeBlockFooter>
    </CodeBlock>
  )
}

describe("Code Block", () => {
  describe("structure", () => {
    it("renders every part with shadcn's data-slot", () => {
      const { container } = render(<Whole />)
      for (const name of ["code-block", "code-block-header", "code-block-title", "code-block-actions", "code-block-copy-button", "code-block-content", "code-block-code", "code-block-footer"]) {
        expect(slot(container, name), name).toBeInTheDocument()
      }
      expect(slot(container, "code-block-content").tagName).toBe("PRE")
      expect(slot(container, "code-block-code").tagName).toBe("CODE")
      expect(slot(container, "code-block-copy-button").tagName).toBe("BUTTON")
    })

    it("says its variant and size in data attributes, default and sm, default and destructive", () => {
      const { container, rerender } = render(<Whole />)
      expect(slot(container, "code-block")).toHaveAttribute("data-variant", "default")
      expect(slot(container, "code-block")).toHaveAttribute("data-size", "default")
      rerender(<Whole variant="destructive" size="sm" />)
      expect(slot(container, "code-block")).toHaveAttribute("data-variant", "destructive")
      expect(slot(container, "code-block")).toHaveAttribute("data-size", "sm")
      expect(slot(container, "code-block")).toHaveClass("text-destructive")
    })

    it("merges a className on every part and passes other props on", () => {
      const { container } = render(
        <CodeBlock className="a" id="block">
          <CodeBlockHeader className="b">
            <CodeBlockTitle className="c">x</CodeBlockTitle>
            <CodeBlockActions className="d">
              <CodeBlockCopyButton value="x" className="e" />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent className="f">
            <CodeBlockLine className="g">x</CodeBlockLine>
          </CodeBlockContent>
          <CodeBlockFooter className="h" />
        </CodeBlock>,
      )
      const pairs = { "code-block": "a", "code-block-header": "b", "code-block-title": "c", "code-block-actions": "d", "code-block-copy-button": "e", "code-block-content": "f", "code-block-line": "g", "code-block-footer": "h" }
      for (const [name, className] of Object.entries(pairs)) expect(slot(container, name), name).toHaveClass(className)
      expect(slot(container, "code-block")).toHaveAttribute("id", "block")
    })
  })

  describe("content", () => {
    it("keeps a string as one text node, so streamed output is cheap to draw", () => {
      const { container } = render(<CodeBlockContent>{"one\ntwo"}</CodeBlockContent>)
      const code = slot(container, "code-block-code")
      expect(code.childNodes).toHaveLength(1)
      expect(code.firstChild?.nodeType).toBe(Node.TEXT_NODE)
      expect(code.textContent).toBe("one\ntwo")
    })

    it("reads left to right on any page and takes focus from the keyboard so it can scroll", () => {
      const { container } = render(
        <div dir="rtl">
          <CodeBlockContent>x</CodeBlockContent>
        </div>,
      )
      expect(slot(container, "code-block-content")).toHaveAttribute("dir", "ltr")
      expect(slot(container, "code-block-content")).toHaveAttribute("tabindex", "0")
      expect(slot(container, "code-block-content")).toHaveClass("overflow-auto", "font-mono", "outline-none")
    })

    it("is a named group when it has a name, and a plain pre without one", () => {
      const { container, rerender } = render(<CodeBlockContent>x</CodeBlockContent>)
      expect(slot(container, "code-block-content")).not.toHaveAttribute("role")
      rerender(<CodeBlockContent aria-label="Terminal output">x</CodeBlockContent>)
      expect(screen.getByRole("group", { name: "Terminal output" })).toBe(slot(container, "code-block-content"))
      rerender(
        <CodeBlockContent aria-label="Terminal output" role="region">
          x
        </CodeBlockContent>,
      )
      expect(slot(container, "code-block-content")).toHaveAttribute("role", "region")
    })

    it("shows focus on the whole block, as an outline", () => {
      const { container } = render(<Whole />)
      expect(slot(container, "code-block")).toHaveClass(
        "outline-none",
        "has-[>[data-slot=code-block-content]:focus-visible]:outline-2",
        "has-[>[data-slot=code-block-content]:focus-visible]:outline-solid",
        "outline-ring",
      )
    })

    it("wraps long lines with wrap, and scrolls them without", () => {
      const { container, rerender } = render(<CodeBlockContent>x</CodeBlockContent>)
      expect(slot(container, "code-block-content")).not.toHaveAttribute("data-wrap")
      rerender(<CodeBlockContent wrap>x</CodeBlockContent>)
      expect(slot(container, "code-block-content")).toHaveAttribute("data-wrap", "")
      expect(slot(container, "code-block-content")).toHaveClass("data-wrap:whitespace-pre-wrap")
    })

    it("splits a string into lines when it numbers them, dropping the newline at the end", () => {
      const { container } = render(<CodeBlockContent lineNumbers>{"one\n\nthree\n"}</CodeBlockContent>)
      expect(slot(container, "code-block-content")).toHaveAttribute("data-numbered", "")
      const lines = slots(container, "code-block-line")
      expect(lines.map((line) => line.textContent)).toEqual(["one", "\n", "three"])
    })

    it("counts from startLine", () => {
      const { container, rerender } = render(<CodeBlockContent lineNumbers>x</CodeBlockContent>)
      expect(slot(container, "code-block-content").style.counterReset).toBe("line 0")
      rerender(
        <CodeBlockContent lineNumbers startLine={128}>
          x
        </CodeBlockContent>,
      )
      expect(slot(container, "code-block-content").style.counterReset).toBe("line 127")
    })

    it("draws the numbers in CSS with an empty text alternative, so a selection and a screen reader skip them", () => {
      const { container } = render(<CodeBlockContent lineNumbers>x</CodeBlockContent>)
      expect(slot(container, "code-block-line")).toHaveClass(
        "in-data-numbered:before:content-[counter(line)]",
        "in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
        "before:select-none",
      )
    })

    it("points Shiki's CSS variables at the theme's tokens", () => {
      const { container } = render(<CodeBlockContent>x</CodeBlockContent>)
      expect(slot(container, "code-block-content")).toHaveClass("[--shiki-token-keyword:var(--destructive)]", "[--shiki-token-string:var(--success)]", "[--shiki-token-comment:var(--muted-foreground)]")
    })
  })

  describe("lines", () => {
    it("fills a highlighted line, and marks an added and a removed one with + and − as well as a fill", () => {
      const { container } = render(
        <CodeBlockContent>
          <CodeBlockLine>plain</CodeBlockLine>
          <CodeBlockLine variant="highlighted">lit</CodeBlockLine>
          <CodeBlockLine variant="added">new</CodeBlockLine>
          <CodeBlockLine variant="removed">old</CodeBlockLine>
        </CodeBlockContent>,
      )
      const [plain, lit, added, removed] = slots(container, "code-block-line")
      expect(plain).toHaveAttribute("data-variant", "default")
      expect(lit).toHaveClass("bg-muted")
      expect(added).toHaveClass("bg-success-subtle", "after:content-['+']")
      expect(removed).toHaveClass("bg-destructive-subtle", "after:content-['−']")
      for (const line of [lit, added, removed]) expect(line).toHaveClass("forced-colors:border-s-2")
    })

    it("keeps a blank line as a newline, so a copied selection keeps it", () => {
      const { container } = render(
        <CodeBlockContent>
          <CodeBlockLine />
          <CodeBlockLine>{""}</CodeBlockLine>
          <CodeBlockLine>{[]}</CodeBlockLine>
        </CodeBlockContent>,
      )
      expect(slots(container, "code-block-line-content").map((line) => line.textContent)).toEqual(["\n", "\n", "\n"])
    })
  })

  describe("actions", () => {
    it("floats straight inside the block, hidden until hover or focus and always shown on a touch screen", () => {
      const { container } = render(
        <CodeBlock>
          <CodeBlockActions>
            <CodeBlockCopyButton value="x" />
          </CodeBlockActions>
          <CodeBlockContent>x</CodeBlockContent>
        </CodeBlock>,
      )
      expect(slot(container, "code-block-actions")).toHaveClass(
        "[[data-slot=code-block]>&]:absolute",
        "[[data-slot=code-block]>&]:opacity-0",
        "[[data-slot=code-block]>&]:group-hover/code-block:opacity-100",
        "[[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100",
        "[[data-slot=code-block]>&]:pointer-coarse:opacity-100",
      )
      // Faded, never removed: Tab still reaches the button.
      expect(screen.getByRole("button", { name: "Copy" })).toBeVisible()
    })
  })

  describe("copy button", () => {
    const writeText = vi.fn<(text: string) => Promise<void>>()
    beforeEach(() => {
      vi.useFakeTimers()
      writeText.mockReset().mockResolvedValue(undefined)
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } })
    })
    afterEach(() => {
      vi.useRealTimers()
      Reflect.deleteProperty(navigator, "clipboard")
    })
    const settle = () => act(async () => void (await vi.advanceTimersByTimeAsync(0)))

    it("is a ghost icon-xs Button named Copy", () => {
      const { container } = render(<CodeBlockCopyButton value="x" />)
      const button = screen.getByRole("button", { name: "Copy" })
      expect(button).toHaveAttribute("data-variant", "ghost")
      expect(button).toHaveAttribute("data-size", "icon-xs")
      expect(slot(container, "code-block-copy-status")).toHaveAttribute("role", "status")
      expect(slot(container, "code-block-copy-status")).toHaveTextContent("")
    })

    it("copies its value, says Copied and shows a check for two seconds, keeping its name", async () => {
      const { container } = render(<CodeBlockCopyButton value="npm test" />)
      const button = screen.getByRole("button", { name: "Copy" })
      const before = button.querySelector("svg")!.innerHTML
      fireEvent.click(button)
      await settle()
      expect(writeText).toHaveBeenCalledWith("npm test")
      expect(slot(container, "code-block-copy-status")).toHaveTextContent("Copied")
      expect(button).toHaveAttribute("data-copied", "")
      expect(button).toHaveAccessibleName("Copy")
      expect(button.querySelector("svg")!.innerHTML).not.toBe(before)
      await act(async () => void (await vi.advanceTimersByTimeAsync(2000)))
      expect(slot(container, "code-block-copy-status")).toHaveTextContent("")
      expect(button).not.toHaveAttribute("data-copied")
      expect(button.querySelector("svg")!.innerHTML).toBe(before)
    })

    it("says so when the browser refuses, and when there is no clipboard at all", async () => {
      writeText.mockRejectedValue(new Error("denied"))
      const first = render(<CodeBlockCopyButton value="x" />)
      fireEvent.click(screen.getByRole("button", { name: "Copy" }))
      await settle()
      expect(slot(first.container, "code-block-copy-status")).toHaveTextContent("Could not copy. Select the text and copy it instead.")
      first.unmount()
      Reflect.deleteProperty(navigator, "clipboard")
      const second = render(<CodeBlockCopyButton value="x" />)
      fireEvent.click(screen.getByRole("button", { name: "Copy" }))
      await settle()
      expect(slot(second.container, "code-block-copy-status")).toHaveTextContent("Could not copy.")
    })

    it("runs your onClick first and copies nothing when it calls preventDefault", async () => {
      const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault())
      render(<CodeBlockCopyButton value="x" onClick={onClick} />)
      fireEvent.click(screen.getByRole("button", { name: "Copy" }))
      await settle()
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(writeText).not.toHaveBeenCalled()
    })

    it("takes a name in another language, another look and children of yours", () => {
      render(
        <CodeBlockCopyButton value="x" aria-label="Copier" variant="outline" size="sm">
          Copier
        </CodeBlockCopyButton>,
      )
      const button = screen.getByRole("button", { name: "Copier" })
      expect(button).toHaveAttribute("data-variant", "outline")
      expect(button).toHaveTextContent("Copier")
      expect(button.querySelector("svg")).toBeNull()
    })
  })

  describe("examples", () => {
    const own = Object.entries(examples).filter(([name]) => name.startsWith("code-block-"))

    it("has an example for every case on its docs page", () => {
      expect(own.map(([name]) => name).sort()).toEqual(
        ["actions", "basic", "demo", "destructive", "diff", "floating-actions", "header", "height", "highlighted-lines", "highlighting", "line-numbers", "rtl", "show-more", "size", "start-line", "tabs", "wrap"].map((name) => `code-block-${name}`),
      )
    })

    it.each(own)("%s renders a named block with no axe violations", async (_name, Example) => {
      const { container } = render(<Example />)
      const content = slot(container, "code-block-content")
      expect(content).toBeInTheDocument()
      expect(content).toHaveAccessibleName()
      await expectNoA11yViolations(container)
    })

    it("turns wrapping on and off from a pressed button", () => {
      const Example = examples["code-block-actions"]
      const { container } = render(<Example />)
      const toggle = screen.getByRole("button", { name: "Wrap lines" })
      expect(toggle).toHaveAttribute("aria-pressed", "false")
      fireEvent.click(toggle)
      expect(toggle).toHaveAttribute("aria-pressed", "true")
      expect(slot(container, "code-block-content")).toHaveAttribute("data-wrap", "")
    })

    it("opens and closes Show more, pointing the button at the content", () => {
      const Example = examples["code-block-show-more"]
      const { container } = render(<Example />)
      const button = screen.getByRole("button", { name: "Show more" })
      expect(button).toHaveAttribute("aria-expanded", "false")
      expect(button).toHaveAttribute("aria-controls", slot(container, "code-block-content").id)
      expect(slot(container, "code-block-content")).toHaveClass("max-h-40")
      fireEvent.click(button)
      expect(screen.getByRole("button", { name: "Show less" })).toHaveAttribute("aria-expanded", "true")
      expect(slot(container, "code-block-content")).not.toHaveClass("max-h-40")
    })
  })
})
