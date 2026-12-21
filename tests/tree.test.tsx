import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@/components/ui/tree"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"
import { checkPattern } from "./patterns/check-pattern"

const item = (name: string) => screen.getByRole("treeitem", { name })
const label = (name: string) => item(name).querySelector<HTMLElement>(":scope > [data-slot=tree-item-label]")!
const focused = () => (document.activeElement as HTMLElement).querySelector(":scope > [data-slot=tree-item-label]")?.textContent
const press = (key: string) => act(async () => void fireEvent.keyDown(document.activeElement!, { key }))
const stops = () => screen.getAllByRole("treeitem").filter((node) => node.tabIndex === 0)

function Leaf({ value, children, ...props }: { value: string; children: string } & Partial<React.ComponentProps<typeof TreeItem>>) {
  return (
    <TreeItem value={value} {...props}>
      <TreeItemLabel>
        <span>{children}</span>
      </TreeItemLabel>
    </TreeItem>
  )
}

function Files(props: Partial<React.ComponentProps<typeof Tree>>) {
  return (
    <Tree aria-label="Files" {...props}>
      <TreeItem value="app">
        <TreeItemLabel>
          <TreeItemIndicator />
          <span>app</span>
        </TreeItemLabel>
        <TreeGroup>
          <Leaf value="layout">layout.tsx</Leaf>
          <Leaf value="page">page.tsx</Leaf>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="components">
        <TreeItemLabel>
          <TreeItemIndicator />
          <span>components</span>
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem value="ui">
            <TreeItemLabel>
              <TreeItemIndicator />
              <span>ui</span>
            </TreeItemLabel>
            <TreeGroup>
              <Leaf value="button">button.tsx</Leaf>
            </TreeGroup>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <Leaf value="readme">README.md</Leaf>
    </Tree>
  )
}

afterEach(() => vi.restoreAllMocks())

describe("Tree", () => {
  describe("the pattern", () => {
    it("passes the WAI-ARIA tree view pattern", async () => {
      render(<Files />)
      await act(() => checkPattern(screen.getByRole("tree"), "tree"))
    })

    it("passes it with nothing to select too", async () => {
      render(<Files mode="none" />)
      await act(() => checkPattern(screen.getByRole("tree"), "tree"))
    })
  })

  describe("structure", () => {
    it("is a named tree of items, each with its level, in a list", () => {
      render(<Files defaultExpanded={["app"]} />)
      const tree = screen.getByRole("tree", { name: "Files" })
      expect(tree.tagName).toBe("UL")
      expect(tree).toHaveAttribute("data-slot", "tree")
      expect(item("app").tagName).toBe("LI")
      expect(item("app")).toHaveAttribute("aria-level", "1")
      expect(item("layout.tsx")).toHaveAttribute("aria-level", "2")
      expect(item("layout.tsx").parentElement).toHaveAttribute("role", "group")
    })

    it("says which items are branches and whether each is open", () => {
      render(<Files defaultExpanded={["app"]} />)
      expect(item("app")).toHaveAttribute("aria-expanded", "true")
      expect(item("components")).toHaveAttribute("aria-expanded", "false")
      expect(item("README.md")).not.toHaveAttribute("aria-expanded")
      expect(item("layout.tsx")).not.toHaveAttribute("aria-expanded")
    })

    it("keeps a shut branch's items out of the page, behind an empty hidden group", () => {
      render(<Files />)
      expect(screen.queryByRole("treeitem", { name: "layout.tsx" })).toBeNull()
      const group = item("app").querySelector("[data-slot=tree-group]")!
      expect(group).toHaveAttribute("hidden")
      expect(group.children).toHaveLength(0)
    })

    it("gives every part its data-slot and merges a className", () => {
      render(
        <Tree aria-label="Files" className="a" defaultExpanded={["x"]}>
          <TreeItem value="x" className="b">
            <TreeItemLabel className="c">
              <TreeItemIndicator className="d" />
              <span>x</span>
            </TreeItemLabel>
            <TreeGroup className="e">
              <Leaf value="y">y</Leaf>
            </TreeGroup>
          </TreeItem>
        </Tree>,
      )
      expect(screen.getByRole("tree")).toHaveClass("a", "flex")
      expect(item("x")).toHaveClass("b")
      expect(label("x")).toHaveClass("c", "h-8", "rounded-sm")
      expect(document.querySelector("[data-slot=tree-item-indicator]")).toHaveClass("d")
      expect(document.querySelector("[data-slot=tree-group]")).toHaveClass("e")
    })

    it("steps each level in by 16px through --tree-level and keeps a leaf's label in line with a branch's", () => {
      render(<Files defaultExpanded={["app"]} />)
      expect(item("app").style.getPropertyValue("--tree-level")).toBe("1")
      expect(item("page.tsx").style.getPropertyValue("--tree-level")).toBe("2")
      expect(label("app")).toHaveClass("ps-[calc((var(--tree-level)-1)*1rem+0.5rem)]", "[[data-slot=tree-item]:not(:has(>[data-slot=tree-group]))>&]:ps-[calc((var(--tree-level)-1)*1rem+0.5rem+1.375rem)]")
    })

    it("hides the chevron from a screen reader and turns it when the branch opens", () => {
      render(<Files defaultExpanded={["app"]} />)
      const open = item("app").querySelector("[data-slot=tree-item-indicator]")!
      const shut = item("components").querySelector("[data-slot=tree-item-indicator]")!
      expect(open).toHaveAttribute("aria-hidden", "true")
      expect(open).toHaveAttribute("data-expanded")
      expect(shut).not.toHaveAttribute("data-expanded")
      expect(open).toHaveClass("data-expanded:[&>svg]:rotate-90")
    })
  })

  describe("keyboard", () => {
    it("is one Tab stop, on the first item", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Files defaultExpanded={["app"]} />
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      expect(item("app")).toHaveFocus()
      expect(stops()).toHaveLength(1)
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("moves through the visible items with ArrowDown and ArrowUp, in and out of open branches", async () => {
      render(<Files defaultExpanded={["app"]} />)
      act(() => item("app").focus())
      await press("ArrowDown")
      expect(focused()).toBe("layout.tsx")
      await press("ArrowDown")
      await press("ArrowDown")
      expect(focused()).toBe("components")
      await press("ArrowDown")
      expect(focused()).toBe("README.md")
      await press("ArrowDown")
      expect(focused()).toBe("README.md")
      await press("ArrowUp")
      await press("ArrowUp")
      expect(focused()).toBe("page.tsx")
      expect(stops()).toHaveLength(1)
    })

    it("goes to the first item on Home and the last visible one on End", async () => {
      render(<Files defaultExpanded={["app"]} />)
      act(() => item("page.tsx").focus())
      await press("End")
      expect(focused()).toBe("README.md")
      await press("Home")
      expect(focused()).toBe("app")
    })

    it("opens a shut branch on ArrowRight, then moves to its first item", async () => {
      render(<Files />)
      act(() => item("app").focus())
      await press("ArrowRight")
      expect(item("app")).toHaveAttribute("aria-expanded", "true")
      expect(item("app")).toHaveFocus()
      await press("ArrowRight")
      expect(focused()).toBe("layout.tsx")
      await press("ArrowRight")
      expect(focused()).toBe("layout.tsx")
    })

    it("closes an open branch on ArrowLeft, and moves from a child to its parent", async () => {
      render(<Files defaultExpanded={["app"]} />)
      act(() => item("page.tsx").focus())
      await press("ArrowLeft")
      expect(focused()).toBe("app")
      await press("ArrowLeft")
      expect(item("app")).toHaveAttribute("aria-expanded", "false")
      await press("ArrowLeft")
      expect(focused()).toBe("app")
    })

    it("does nothing on ArrowRight at an item with nothing under it", async () => {
      render(<Files defaultExpanded={["app"]} />)
      act(() => item("page.tsx").focus())
      await press("ArrowRight")
      expect(focused()).toBe("page.tsx")
      expect(item("page.tsx")).not.toHaveAttribute("aria-expanded")
    })

    it("swaps ArrowRight and ArrowLeft where the text runs right to left", async () => {
      render(
        <div dir="rtl">
          <Files />
        </div>,
      )
      act(() => item("app").focus())
      await press("ArrowRight")
      expect(item("app")).toHaveAttribute("aria-expanded", "false")
      await press("ArrowLeft")
      expect(item("app")).toHaveAttribute("aria-expanded", "true")
      await press("ArrowLeft")
      expect(focused()).toBe("layout.tsx")
      await press("ArrowRight")
      expect(focused()).toBe("app")
      await press("ArrowRight")
      expect(item("app")).toHaveAttribute("aria-expanded", "false")
    })

    it("jumps to the next item that starts with a typed letter, and to a longer match when letters come quickly", async () => {
      render(<Files defaultExpanded={["app", "components"]} />)
      act(() => item("app").focus())
      await press("p")
      expect(focused()).toBe("page.tsx")
      vi.spyOn(Date, "now").mockReturnValue(Date.now() + 2000)
      await press("r")
      expect(focused()).toBe("README.md")
      vi.spyOn(Date, "now").mockReturnValue(Date.now() + 4000)
      await press("c")
      await press("o")
      expect(focused()).toBe("components")
    })

    it("opens every branch beside the focused item on an asterisk", async () => {
      const onExpandedChange = vi.fn()
      render(<Files onExpandedChange={onExpandedChange} />)
      act(() => item("README.md").focus())
      await press("*")
      expect(item("app")).toHaveAttribute("aria-expanded", "true")
      expect(item("components")).toHaveAttribute("aria-expanded", "true")
      expect(item("ui")).toHaveAttribute("aria-expanded", "false")
      expect(onExpandedChange).toHaveBeenLastCalledWith(["app", "components"])
    })
  })

  describe("selection", () => {
    it("selects on a press, on Enter and on Space, one item at a time", async () => {
      const onValueChange = vi.fn()
      render(<Files defaultExpanded={["app"]} onValueChange={onValueChange} />)
      fireEvent.click(label("layout.tsx"))
      expect(item("layout.tsx")).toHaveAttribute("aria-selected", "true")
      expect(label("layout.tsx")).toHaveAttribute("data-selected")
      expect(label("layout.tsx")).toHaveClass("data-selected:bg-accent", "data-selected:font-medium")
      act(() => item("page.tsx").focus())
      await press("Enter")
      expect(item("page.tsx")).toHaveAttribute("aria-selected", "true")
      expect(item("layout.tsx")).toHaveAttribute("aria-selected", "false")
      act(() => item("README.md").focus())
      await press(" ")
      expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(["layout", "page", "readme"])
    })

    it("does not select as the arrow keys move", async () => {
      const onValueChange = vi.fn()
      render(<Files defaultValue="app" onValueChange={onValueChange} />)
      act(() => item("app").focus())
      await press("ArrowDown")
      expect(item("app")).toHaveAttribute("aria-selected", "true")
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it("lands on the selected item when Tab enters the tree", async () => {
      const user = userEvent.setup()
      render(<Files defaultExpanded={["app"]} defaultValue="page" />)
      await user.tab()
      expect(item("page.tsx")).toHaveFocus()
      expect(stops()).toEqual([item("page.tsx")])
    })

    it("follows a value you hold, and only tells you what was pressed", () => {
      const onValueChange = vi.fn()
      const { rerender } = render(<Files defaultExpanded={["app"]} value="layout" onValueChange={onValueChange} />)
      fireEvent.click(label("page.tsx"))
      expect(onValueChange).toHaveBeenCalledWith("page")
      expect(item("layout.tsx")).toHaveAttribute("aria-selected", "true")
      rerender(<Files defaultExpanded={["app"]} value="page" onValueChange={onValueChange} />)
      expect(item("page.tsx")).toHaveAttribute("aria-selected", "true")
    })

    it("has no selection at all with mode none", () => {
      const onValueChange = vi.fn()
      render(<Files mode="none" defaultExpanded={["app"]} onValueChange={onValueChange} />)
      fireEvent.click(label("layout.tsx"))
      expect(item("layout.tsx")).not.toHaveAttribute("aria-selected")
      expect(onValueChange).not.toHaveBeenCalled()
    })
  })

  describe("opening and closing", () => {
    it("opens and closes a branch on a press of its row, and selects it", () => {
      const onExpandedChange = vi.fn()
      render(<Files onExpandedChange={onExpandedChange} />)
      fireEvent.click(label("app"))
      expect(item("app")).toHaveAttribute("aria-expanded", "true")
      expect(item("app")).toHaveAttribute("aria-selected", "true")
      expect(onExpandedChange).toHaveBeenLastCalledWith(["app"])
      fireEvent.click(label("app"))
      expect(item("app")).toHaveAttribute("aria-expanded", "false")
      expect(onExpandedChange).toHaveBeenLastCalledWith([])
    })

    it("opens from the chevron without selecting", () => {
      render(<Files />)
      fireEvent.click(item("app").querySelector("[data-slot=tree-item-indicator]")!)
      expect(item("app")).toHaveAttribute("aria-expanded", "true")
      expect(item("app")).toHaveAttribute("aria-selected", "false")
    })

    it("leaves a press on the row to selection alone when expandOnPress is off", () => {
      render(<Files expandOnPress={false} />)
      fireEvent.click(label("app"))
      expect(item("app")).toHaveAttribute("aria-expanded", "false")
      expect(item("app")).toHaveAttribute("aria-selected", "true")
      fireEvent.click(item("app").querySelector("[data-slot=tree-item-indicator]")!)
      expect(item("app")).toHaveAttribute("aria-expanded", "true")
    })

    it("follows the branches you hold open", () => {
      const onExpandedChange = vi.fn()
      const { rerender } = render(<Files expanded={[]} onExpandedChange={onExpandedChange} />)
      fireEvent.click(label("app"))
      expect(onExpandedChange).toHaveBeenCalledWith(["app"])
      expect(item("app")).toHaveAttribute("aria-expanded", "false")
      rerender(<Files expanded={["app", "components", "ui"]} onExpandedChange={onExpandedChange} />)
      expect(item("button.tsx")).toHaveAttribute("aria-level", "3")
    })

    it("opens and closes a branch on Enter when there is nothing to select", async () => {
      render(<Files mode="none" />)
      act(() => item("app").focus())
      await press("Enter")
      expect(item("app")).toHaveAttribute("aria-expanded", "true")
      await press("Enter")
      expect(item("app")).toHaveAttribute("aria-expanded", "false")
    })
  })

  describe("links", () => {
    function Docs() {
      return (
        <Tree aria-label="Docs" mode="none" defaultExpanded={["components"]}>
          <TreeItem value="components">
            <TreeItemLabel>
              <TreeItemIndicator />
              <span>Components</span>
            </TreeItemLabel>
            <TreeGroup>
              <TreeItem value="button">
                <TreeItemLabel render={<a href="#button" />}>
                  <span>Button</span>
                </TreeItemLabel>
              </TreeItem>
              <TreeItem value="dialog" current>
                <TreeItemLabel render={<a href="#dialog" />}>
                  <span>Dialog</span>
                </TreeItemLabel>
              </TreeItem>
            </TreeGroup>
          </TreeItem>
        </Tree>
      )
    }

    it("renders a row as a link that never takes Tab itself", () => {
      render(<Docs />)
      expect(label("Button").tagName).toBe("A")
      expect(label("Button")).toHaveAttribute("href", "#button")
      expect(label("Button")).toHaveAttribute("tabindex", "-1")
    })

    it("marks the current page and lands on it when Tab enters the tree", async () => {
      const user = userEvent.setup()
      render(<Docs />)
      expect(item("Dialog")).toHaveAttribute("aria-current", "page")
      expect(label("Dialog")).toHaveAttribute("data-current")
      await user.tab()
      expect(item("Dialog")).toHaveFocus()
    })

    it("follows the focused link on Enter", async () => {
      render(<Docs />)
      const click = vi.fn((event: MouseEvent) => event.preventDefault())
      label("Button").addEventListener("click", click)
      act(() => item("Button").focus())
      await press("Enter")
      expect(click).toHaveBeenCalledTimes(1)
    })
  })

  describe("disabled", () => {
    function Plans(props: Partial<React.ComponentProps<typeof Tree>>) {
      return (
        <Tree aria-label="Plans" defaultExpanded={["team"]} {...props}>
          <Leaf value="personal">Personal</Leaf>
          <TreeItem value="team">
            <TreeItemLabel>
              <TreeItemIndicator />
              <span>Team</span>
            </TreeItemLabel>
            <TreeGroup>
              <Leaf value="audit" disabled>
                Audit log
              </Leaf>
            </TreeGroup>
          </TreeItem>
          <TreeItem value="enterprise" disabled>
            <TreeItemLabel>
              <TreeItemIndicator />
              <span>Enterprise</span>
            </TreeItemLabel>
            <TreeGroup>
              <Leaf value="sso">Single sign-on</Leaf>
            </TreeGroup>
          </TreeItem>
        </Tree>
      )
    }

    it("says so and fades the row once, at 60%", () => {
      render(<Plans />)
      expect(item("Audit log")).toHaveAttribute("aria-disabled", "true")
      expect(label("Audit log")).toHaveClass("data-disabled:opacity-60", "data-disabled:cursor-not-allowed", "forced-colors:data-disabled:text-[GrayText]")
      expect(item("Personal")).not.toHaveAttribute("aria-disabled")
    })

    it("stays reachable with the arrow keys", async () => {
      render(<Plans />)
      act(() => item("Team").focus())
      await press("ArrowDown")
      expect(focused()).toBe("Audit log")
      await press("ArrowDown")
      expect(focused()).toBe("Enterprise")
    })

    it("cannot be selected or opened, by pointer or by keyboard", async () => {
      const onValueChange = vi.fn()
      const onExpandedChange = vi.fn()
      render(<Plans onValueChange={onValueChange} onExpandedChange={onExpandedChange} />)
      fireEvent.click(label("Audit log"))
      fireEvent.click(label("Enterprise"))
      fireEvent.click(item("Enterprise").querySelector("[data-slot=tree-item-indicator]")!)
      act(() => item("Enterprise").focus())
      await press("Enter")
      await press(" ")
      await press("ArrowRight")
      await press("*")
      expect(onValueChange).not.toHaveBeenCalled()
      expect(item("Enterprise")).toHaveAttribute("aria-expanded", "false")
    })

    it("disables every item from the tree, and a branch's items from the branch", () => {
      const { unmount } = render(<Plans disabled />)
      expect(screen.getByRole("tree")).toHaveAttribute("aria-disabled", "true")
      for (const node of screen.getAllByRole("treeitem")) expect(node).toHaveAttribute("aria-disabled", "true")
      unmount()
      render(<Plans defaultExpanded={["enterprise"]} />)
      expect(item("Single sign-on")).toHaveAttribute("aria-disabled", "true")
    })
  })

  describe("development warnings", () => {
    it("warns when nothing names the tree, and not when aria-label or aria-labelledby does", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<Files />)
      render(
        <>
          <h2 id="heading">Files</h2>
          <Files aria-label={undefined} aria-labelledby="heading" />
        </>,
      )
      expect(warn).not.toHaveBeenCalled()
      render(<Files aria-label={undefined} />)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("Tree: give it a name"))
    })

    it("throws when a part is outside its parent", () => {
      vi.spyOn(console, "error").mockImplementation(() => {})
      expect(() => render(<TreeItem value="x" />)).toThrow("TreeItem must be used within a <Tree />")
      expect(() => render(<Tree aria-label="x"><TreeItemLabel>x</TreeItemLabel></Tree>)).toThrow("TreeItemLabel must be used within a <TreeItem />")
    })
  })

  describe("examples", () => {
    const own = Object.entries(examples).filter(([name]) => name.startsWith("tree-"))

    it("has an example for every case on its docs page", () => {
      expect(own.map(([name]) => name).sort()).toEqual(["basic", "controlled", "demo", "disabled", "links", "rtl"].map((name) => `tree-${name}`))
    })

    it.each(own)("%s is a named tree that passes the pattern, with no axe violations and no warning", async (name, Example) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { container } = render(<Example />)
      expect(screen.getByRole("tree")).toHaveAccessibleName()
      expect(warn).not.toHaveBeenCalled()
      await expectNoA11yViolations(container)
      // A row that is a link keeps what a browser gives a link under the pointer (a new tab,
      // its address). It takes no Tab, and the item around it answers Enter: tested above.
      const settled = name === "tree-links" ? /is a link inside a tree/ : null
      await act(async () => {
        try {
          await checkPattern(screen.getByRole("tree"), "tree")
        } catch (error) {
          const problems = String((error as Error).message).split("\n").slice(1)
          if (!settled || !problems.every((problem) => settled.test(problem))) throw error
        }
      })
    })

    it("opens and closes every branch from the buttons of the controlled example", () => {
      const Example = examples["tree-controlled"]
      render(<Example />)
      fireEvent.click(screen.getByRole("button", { name: "Expand all" }))
      expect(screen.getByRole("treeitem", { name: "Invoices" })).toBeInTheDocument()
      fireEvent.click(screen.getByRole("treeitem", { name: "Invoices" }).querySelector("[data-slot=tree-item-label]")!)
      expect(screen.getByText("Selected: Invoices")).toBeInTheDocument()
      fireEvent.click(screen.getByRole("button", { name: "Collapse all" }))
      expect(screen.queryByRole("treeitem", { name: "Invoices" })).toBeNull()
    })
  })
})
