// Accordion's behaviour, one test per line of its list. Sources: the WAI-ARIA APG
// accordion pattern, Base UI's Accordion (every part and prop, 1.8), and our own
// design decisions. What needs a real browser (find in page, a link
// into a closed section, measured sizes, colours, motion) is in e2e/accordion.spec.ts.
import * as React from "react"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import AccordionBorders from "@/components/examples/accordion-borders"
import AccordionCard from "@/components/examples/accordion-card"
import AccordionDemo from "@/components/examples/accordion-demo"
import AccordionDisabled from "@/components/examples/accordion-disabled"
import AccordionFind from "@/components/examples/accordion-find"
import AccordionMultiple from "@/components/examples/accordion-multiple"
import AccordionRtl from "@/components/examples/accordion-rtl"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

type RootProps = React.ComponentProps<typeof Accordion>

/** Three sections, a, b and c; `itemProps` go to one item by its value. */
function Faq({
  itemProps = {},
  contentProps = {},
  ...props
}: RootProps & {
  itemProps?: Record<string, Partial<React.ComponentProps<typeof AccordionItem>>>
  contentProps?: Partial<React.ComponentProps<typeof AccordionContent>>
}) {
  return (
    <Accordion {...props}>
      {["a", "b", "c"].map((value) => (
        <AccordionItem key={value} value={value} {...itemProps[value]}>
          <AccordionTrigger>Section {value.toUpperCase()}</AccordionTrigger>
          <AccordionContent {...contentProps}>
            Text of {value.toUpperCase()} <a href="#top">a link in {value.toUpperCase()}</a>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

const heading = (name: string | RegExp) => screen.getByRole("button", { name })
const open = (name: string) => expect(heading(name)).toHaveAttribute("aria-expanded", "true")
const closed = (name: string) => expect(heading(name)).toHaveAttribute("aria-expanded", "false")

describe("Accordion", () => {
  describe("expanding and collapsing", () => {
    it("starts with every section closed when no value is given", () => {
      render(<Faq />)
      for (const name of ["Section A", "Section B", "Section C"]) closed(name)
      expect(screen.queryByRole("region")).toBeNull()
    })

    it("opens the default section and shows its panel", () => {
      render(<Faq defaultValue={["b"]} />)
      open("Section B")
      expect(screen.getByRole("region", { name: "Section B" })).toHaveTextContent("Text of B")
    })

    it("opens a closed section on click and closes the open one", async () => {
      const user = userEvent.setup()
      render(<Faq defaultValue={["a"]} />)
      await user.click(heading("Section B"))
      open("Section B")
      closed("Section A")
    })

    it("closes an open section on click, leaving none open", async () => {
      const user = userEvent.setup()
      render(<Faq defaultValue={["a"]} />)
      await user.click(heading("Section A"))
      closed("Section A")
      expect(screen.queryByRole("region")).toBeNull()
    })

    it("follows value when controlled and reports each change with onValueChange", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      function Controlled() {
        const [value, setValue] = React.useState<string[]>(["a"])
        return (
          <Faq
            value={value}
            onValueChange={(next, details) => {
              onValueChange(next, details.reason)
              setValue(next as string[])
            }}
          />
        )
      }
      render(<Controlled />)
      await user.click(heading("Section C"))
      expect(onValueChange).toHaveBeenLastCalledWith(["c"], "trigger-press")
      open("Section C")
      closed("Section A")
    })

    it("stays as it is when controlled and the change is not taken", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<Faq value={["a"]} onValueChange={onValueChange} />)
      await user.click(heading("Section B"))
      expect(onValueChange).toHaveBeenCalledTimes(1)
      open("Section A")
      closed("Section B")
    })

    it("lets a change be canceled", async () => {
      const user = userEvent.setup()
      render(<Faq defaultValue={["a"]} onValueChange={(_value, details) => details.cancel()} />)
      await user.click(heading("Section B"))
      open("Section A")
      closed("Section B")
    })

    it("tells an item when its own section opens and closes, with onOpenChange", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      render(<Faq itemProps={{ b: { onOpenChange: (isOpen) => onOpenChange(isOpen) } }} />)
      await user.click(heading("Section B"))
      await user.click(heading("Section B"))
      expect(onOpenChange.mock.calls).toEqual([[true], [false]])
    })
  })

  describe("multiple", () => {
    it("opens several sections from the default value", () => {
      render(<Faq multiple defaultValue={["a", "c"]} />)
      open("Section A")
      closed("Section B")
      open("Section C")
    })

    it("opens and closes each section on its own", async () => {
      const user = userEvent.setup()
      render(<Faq multiple defaultValue={["a"]} />)
      await user.click(heading("Section B"))
      open("Section A")
      open("Section B")
      await user.click(heading("Section A"))
      closed("Section A")
      open("Section B")
    })

    it("can have every section open at once", async () => {
      const user = userEvent.setup()
      render(<Faq multiple />)
      for (const name of ["Section A", "Section B", "Section C"]) await user.click(heading(name))
      for (const name of ["Section A", "Section B", "Section C"]) open(name)
      expect(screen.getAllByRole("region")).toHaveLength(3)
    })
  })

  describe("disabled", () => {
    it("marks a disabled item's heading aria-disabled, keeps it focusable and closed", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Faq itemProps={{ b: { disabled: true } }} />)
      const b = heading("Section B")
      expect(b).toHaveAttribute("aria-disabled", "true")
      expect(b).not.toBeDisabled()
      await user.click(b)
      closed("Section B")
    })

    it("disables every heading when the accordion is disabled", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Faq disabled />)
      for (const name of ["Section A", "Section B", "Section C"]) {
        expect(heading(name)).toHaveAttribute("aria-disabled", "true")
        await user.click(heading(name))
        closed(name)
      }
      expect(document.querySelector("[data-slot=accordion]")).toHaveAttribute("data-disabled")
    })

    it("keeps a disabled heading's reason in its Tooltip, as its description", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<AccordionDisabled />)
      const sso = heading("Single sign-on")
      await user.tab()
      await user.tab()
      expect(sso).toHaveFocus()
      await act(settle)
      expect(sso).toHaveAccessibleDescription("Available on the Business plan")
    })
  })

  describe("keyboard", () => {
    it("moves Tab through every heading in order, a disabled one included", async () => {
      const user = userEvent.setup()
      render(<Faq itemProps={{ b: { disabled: true } }} />)
      for (const name of ["Section A", "Section B", "Section C"]) {
        await user.tab()
        expect(heading(name)).toHaveFocus()
      }
    })

    it("toggles the focused heading's section with Enter", async () => {
      const user = userEvent.setup()
      render(<Faq />)
      await user.tab()
      await user.keyboard("{Enter}")
      open("Section A")
      await user.keyboard("{Enter}")
      closed("Section A")
    })

    it("toggles the focused heading's section with Space", async () => {
      const user = userEvent.setup()
      render(<Faq />)
      await user.tab()
      await user.keyboard(" ")
      open("Section A")
      await user.keyboard(" ")
      closed("Section A")
    })

    it("opens a section with Enter and closes the one that was open", async () => {
      const user = userEvent.setup()
      render(<Faq defaultValue={["a"]} />)
      heading("Section B").focus()
      await user.keyboard("{Enter}")
      open("Section B")
      closed("Section A")
    })

    it("moves Shift+Tab back through the section's content and the headings", async () => {
      const user = userEvent.setup()
      render(<Faq defaultValue={["a"]} />)
      heading("Section B").focus()
      await user.tab({ shift: true })
      expect(screen.getByRole("link", { name: "a link in A" })).toHaveFocus()
      await user.tab({ shift: true })
      expect(heading("Section A")).toHaveFocus()
    })

    it("does nothing on Enter or Space on a disabled heading", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Faq itemProps={{ a: { disabled: true } }} />)
      await user.tab()
      await user.keyboard("{Enter} ")
      closed("Section A")
    })

    it("moves Tab from an open heading into its section, then to the next heading", async () => {
      const user = userEvent.setup()
      render(<Faq defaultValue={["a"]} />)
      await user.tab()
      await user.tab()
      expect(screen.getByRole("link", { name: "a link in A" })).toHaveFocus()
      await user.tab()
      expect(heading("Section B")).toHaveFocus()
    })

    it("leaves focus where it is on the arrow keys, Home and End (the APG dropped them)", async () => {
      const user = userEvent.setup()
      render(<Faq />)
      await user.tab()
      for (const key of ["{ArrowDown}", "{ArrowUp}", "{ArrowRight}", "{ArrowLeft}", "{Home}", "{End}"]) {
        await user.keyboard(key)
        expect(heading("Section A")).toHaveFocus()
      }
    })

    it("moves focus to the heading when its section closes with focus inside, mounted or kept", { tags: ["@enhancement"] }, async () => {
      for (const keepMounted of [false, true]) {
        const user = userEvent.setup()
        function SelfClosing() {
          const [value, setValue] = React.useState<string[]>(["a"])
          return (
            <Accordion value={value} onValueChange={(next) => setValue(next as string[])} keepMounted={keepMounted}>
              <AccordionItem value="a">
                <AccordionTrigger>Settings</AccordionTrigger>
                <AccordionContent>
                  <button type="button" onClick={() => setValue([])}>
                    Done
                  </button>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )
        }
        const { unmount } = render(<SelfClosing />)
        await user.click(screen.getByRole("button", { name: "Done" }))
        await act(settle)
        closed("Settings")
        expect(heading("Settings"), `keepMounted ${keepMounted}`).toHaveFocus()
        unmount()
      }
    })

    it("never loses a key pressed in quick succession", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup({ delay: null })
      render(<Faq />)
      await user.tab()
      await user.keyboard("{Enter}{Enter}{Enter}")
      open("Section A")
    })
  })

  describe("structure", () => {
    it("puts each heading's button in an h3, saying whether its section is open", () => {
      render(<Faq defaultValue={["a"]} />)
      for (const name of ["Section A", "Section B"]) expect(heading(name).parentElement?.tagName).toBe("H3")
      open("Section A")
      closed("Section B")
    })

    it("lets the heading's button control its open section, and the section be named by it", () => {
      render(<Faq defaultValue={["a"]} />)
      const a = heading("Section A")
      const region = screen.getByRole("region", { name: "Section A" })
      expect(a).toHaveAttribute("aria-controls", region.id)
      expect(region).toHaveAttribute("aria-labelledby", a.id)
    })

    it("keeps the button the only thing inside the heading", () => {
      render(<Faq />)
      for (const name of ["Section A", "Section B", "Section C"]) {
        const button = heading(name)
        expect([...button.parentElement!.childNodes]).toEqual([button])
      }
    })

    it("points a closed heading at its section only while the section is in the page", () => {
      const { unmount } = render(<Faq />)
      expect(heading("Section A")).not.toHaveAttribute("aria-controls")
      unmount()
      for (const kept of [{ keepMounted: true }, { hiddenUntilFound: true }]) {
        const { unmount } = render(<Faq {...kept} />)
        const panel = document.querySelector(`[aria-labelledby="${heading("Section A").id}"]`)!
        closed("Section A")
        expect(heading("Section A")).toHaveAttribute("aria-controls", panel.id)
        unmount()
      }
    })

    it("sets the heading level with headingLevel", () => {
      render(<AccordionCard />)
      expect(heading("Is there a free trial?").parentElement?.tagName).toBe("H4")
    })

    it("lets a long accordion with multiple drop the region role, so it adds no landmarks", () => {
      render(<Faq multiple defaultValue={["a"]} contentProps={{ role: "group" }} />)
      expect(screen.queryByRole("region")).toBeNull()
      expect(screen.getByRole("group", { name: "Section A" })).toHaveAttribute("data-slot", "accordion-content")
    })

    it("hides the chevron from assistive technology", () => {
      render(<Faq />)
      expect(heading("Section A").querySelector("[data-slot=accordion-trigger-icon]")).toHaveAttribute("aria-hidden", "true")
    })
  })

  describe("mounting", () => {
    it("takes closed sections out of the page by default", () => {
      render(<Faq defaultValue={["a"]} />)
      expect(screen.queryByText(/Text of B/)).toBeNull()
    })

    it("keeps closed sections in the page, hidden, with keepMounted", () => {
      render(<Faq defaultValue={["a"]} keepMounted />)
      const b = screen.getByText(/Text of B/).closest("[data-slot=accordion-content]")!
      expect(b).toHaveAttribute("hidden")
      expect(b).not.toHaveAttribute("hidden", "until-found")
    })

    it("keeps closed sections findable with hiddenUntilFound, on the root or on one section", { tags: ["@enhancement"] }, () => {
      const { unmount } = render(<Faq hiddenUntilFound />)
      for (const text of [/Text of A/, /Text of B/]) {
        expect(screen.getByText(text).closest("[data-slot=accordion-content]")).toHaveAttribute("hidden", "until-found")
      }
      unmount()
      render(
        <Accordion>
          <AccordionItem value="a">
            <AccordionTrigger>A</AccordionTrigger>
            <AccordionContent hiddenUntilFound>Findable</AccordionContent>
          </AccordionItem>
        </Accordion>,
      )
      expect(screen.getByText("Findable").closest("[data-slot=accordion-content]")).toHaveAttribute("hidden", "until-found")
    })

    it("hides the closed sections of the find example until found", { tags: ["@enhancement"] }, () => {
      render(<AccordionFind />)
      const fees = document.querySelector(`[aria-labelledby="${heading("Are there any fees?").id}"]`)
      expect(fees).toHaveAttribute("hidden", "until-found")
      expect(fees).toHaveTextContent(/restocking/)
    })
  })

  describe("our parts", () => {
    it("puts AccordionContent's className on the inner box, beside its padding", () => {
      render(<Faq defaultValue={["a"]} contentProps={{ className: "pb-6" }} />)
      const panel = screen.getByRole("region", { name: "Section A" })
      expect(panel).toHaveAttribute("data-slot", "accordion-content")
      expect(panel.firstElementChild).toHaveClass("pb-6")
      expect(panel.firstElementChild).not.toHaveClass("pb-4")
    })

    it("passes a function className through on the root, items and headings, with their state", () => {
      render(
        <Accordion defaultValue={["a"]} className={(state) => (state.value.length ? "has-open" : "none-open")}>
          <AccordionItem value="a" className={(state) => (state.open ? "item-open" : "item-closed")}>
            <AccordionTrigger className={(state) => (state.open ? "trigger-open" : "trigger-closed")}>A</AccordionTrigger>
            <AccordionContent>Text</AccordionContent>
          </AccordionItem>
        </Accordion>,
      )
      expect(document.querySelector("[data-slot=accordion]")).toHaveClass("has-open", "flex")
      expect(document.querySelector("[data-slot=accordion-item]")).toHaveClass("item-open", "not-last:border-b")
      expect(heading("A")).toHaveClass("trigger-open", "text-label")
    })

    it("keeps the data-slots shadcn's code looks for", () => {
      render(<Faq defaultValue={["a"]} />)
      for (const slot of ["accordion", "accordion-item", "accordion-trigger", "accordion-trigger-icon", "accordion-content"]) {
        expect(document.querySelector(`[data-slot=${slot}]`), slot).not.toBeNull()
      }
    })

    it("keeps its own focus outline and name when a Tooltip renders the heading", async () => {
      render(<AccordionDisabled />)
      await act(settle)
      expect(heading("Single sign-on")).toHaveAttribute("data-slot", "accordion-trigger")
    })

    it("warns in development when a heading has no name", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <Accordion>
          <AccordionItem value="a">
            <AccordionTrigger>
              <svg />
            </AccordionTrigger>
            <AccordionContent>Text</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>Named</AccordionTrigger>
            <AccordionContent>Text</AccordionContent>
          </AccordionItem>
        </Accordion>,
      )
      await act(settle)
      expect(warn).toHaveBeenCalledTimes(1)
      expect(String(warn.mock.calls[0][0])).toMatch(/AccordionTrigger: it has no name/)
      warn.mockRestore()
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example", async () => {
      for (const Example of [AccordionDemo, AccordionMultiple, AccordionDisabled, AccordionBorders, AccordionCard, AccordionFind, AccordionRtl]) {
        const { container, unmount } = render(<Example />)
        await expectNoA11yViolations(container)
        unmount()
      }
    })

    it("has no axe violations closed, open, with several open, and disabled", async () => {
      const states: RootProps[] = [{}, { defaultValue: ["a"] }, { multiple: true, defaultValue: ["a", "b"] }, { disabled: true }]
      for (const state of states) {
        const { container, unmount } = render(<Faq {...state} />)
        await expectNoA11yViolations(container)
        unmount()
      }
    })
  })
})
