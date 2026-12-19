// Table's structure, classes and examples. It is the native table element, so the
// browser gives it its roles; what needs layout (the sideways scroll at a real
// width, row heights) is measured in a browser and owed to e2e/table.spec.ts.
import * as React from "react"
import { act, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import TableActions from "@/components/examples/table-actions"
import TableDemo from "@/components/examples/table-demo"
import TableFooterExample from "@/components/examples/table-footer"
import TableRtl from "@/components/examples/table-rtl"
import TableScroll from "@/components/examples/table-scroll"
import TableSelection from "@/components/examples/table-selection"
import TableSort from "@/components/examples/table-sort"
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

function Invoices(props: React.ComponentProps<typeof Table>) {
  return (
    <Table {...props}>
      <TableCaption>Invoices</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>INV-001</TableCell>
          <TableCell>$250.00</TableCell>
        </TableRow>
        <TableRow aria-selected="true">
          <TableCell>INV-002</TableCell>
          <TableCell>$150.00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>$400.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!

describe("Table", () => {
  it("is a native table named by its caption, with headings, rows and cells", () => {
    render(<Invoices />)
    const table = screen.getByRole("table", { name: "Invoices" })
    expect(table.tagName).toBe("TABLE")
    expect(within(table).getAllByRole("columnheader").map((head) => head.textContent)).toEqual(["Invoice", "Amount"])
    expect(within(table).getAllByRole("row")).toHaveLength(4)
    expect(within(table).getByRole("cell", { name: "INV-001" })).toBeInTheDocument()
  })

  it("renders every part as its table element under shadcn's data-slot", () => {
    render(<Invoices />)
    const parts: [string, string][] = [
      ["table", "TABLE"],
      ["table-caption", "CAPTION"],
      ["table-header", "THEAD"],
      ["table-body", "TBODY"],
      ["table-footer", "TFOOT"],
      ["table-row", "TR"],
      ["table-head", "TH"],
      ["table-cell", "TD"],
    ]
    for (const [name, tag] of parts) expect(slot(name).tagName, name).toBe(tag)
    expect(slot("table-container").tagName).toBe("DIV")
  })

  it("is named by aria-label when there is no caption", () => {
    render(
      <Table aria-label="Members">
        <TableBody>
          <TableRow>
            <TableCell>Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    expect(screen.getByRole("table", { name: "Members" })).toBeInTheDocument()
  })

  it("sits in a box that scrolls sideways, and is no Tab stop while it fits", () => {
    render(<Invoices />)
    expect(slot("table-container")).toHaveClass("relative", "w-full", "overflow-x-auto")
    expect(slot("table-container")).not.toHaveAttribute("tabindex")
    expect(slot("table-container")).not.toHaveAttribute("role")
  })

  it("makes the box a named Tab stop while the table is wider than it", async () => {
    // jsdom has no layout: both widths are 0 unless set, so set them as a narrow box would be.
    const scrollWidth = Object.getOwnPropertyDescriptor(Element.prototype, "scrollWidth")
    const clientWidth = Object.getOwnPropertyDescriptor(Element.prototype, "clientWidth")
    Object.defineProperty(Element.prototype, "scrollWidth", { configurable: true, get: () => 576 })
    Object.defineProperty(Element.prototype, "clientWidth", { configurable: true, get: () => 382 })
    try {
      const { unmount } = render(<Invoices />)
      await act(settle)
      const region = screen.getByRole("region", { name: "Invoices" })
      expect(region).toBe(slot("table-container"))
      expect(region).toHaveAttribute("tabindex", "0")
      expect(region).toHaveClass("focus-visible:outline-2", "focus-visible:-outline-offset-2", "focus-visible:outline-solid")
      unmount()
      render(<Invoices aria-label="Invoices of 2026" />)
      await act(settle)
      expect(screen.getByRole("region", { name: "Invoices of 2026" })).toBeInTheDocument()
    } finally {
      if (scrollWidth) Object.defineProperty(Element.prototype, "scrollWidth", scrollWidth)
      if (clientWidth) Object.defineProperty(Element.prototype, "clientWidth", clientWidth)
    }
  })

  it("draws 14px text, a caption under the table and a line under each row but the last", () => {
    render(<Invoices />)
    expect(slot("table")).toHaveClass("w-full", "caption-bottom", "text-body-sm", "font-sans")
    expect(slot("table-header")).toHaveClass("[&_tr]:border-b")
    expect(slot("table-body")).toHaveClass("[&_tr:last-child]:border-0")
    expect(slot("table-row")).toHaveClass("border-b", "border-border")
    expect(slot("table-caption")).toHaveClass("mt-4", "text-muted-foreground")
  })

  it("draws a heading 40 tall, muted and medium, at the start, and a cell with 8 of padding", () => {
    render(<Invoices />)
    expect(slot("table-head")).toHaveClass("h-10", "px-2", "text-start", "text-label", "text-muted-foreground", "whitespace-nowrap")
    expect(slot("table-cell")).toHaveClass("p-2", "align-middle", "whitespace-nowrap")
    expect(slot("table-footer")).toHaveClass("border-t", "bg-muted/50", "font-medium")
  })

  it("lights a row under the pointer and keeps a selected one lit, in forced colors too", () => {
    render(<Invoices />)
    expect(slot("table-row")).toHaveClass(
      "hover:bg-muted/50",
      "aria-selected:bg-muted",
      "data-[state=selected]:bg-muted",
      "forced-colors:aria-selected:bg-[Highlight]",
      "forced-colors:aria-selected:text-[HighlightText]",
    )
    expect(screen.getByRole("row", { name: /INV-002/ })).toHaveAttribute("aria-selected", "true")
  })

  it("lets a checkbox column hug its box", () => {
    render(<Invoices />)
    expect(slot("table-head")).toHaveClass("has-[[data-slot=checkbox]]:w-px", "has-[[data-slot=checkbox]]:pe-0")
    expect(slot("table-cell")).toHaveClass("has-[[data-slot=checkbox]]:w-px", "has-[[data-slot=checkbox]]:pe-0")
  })

  it("merges a className on every part and passes table attributes through", () => {
    render(
      <Table className="table-fixed" id="members">
        <TableCaption className="sr-only">Members</TableCaption>
        <TableHeader className="sticky">
          <TableRow className="h-12">
            <TableHead className="text-end" scope="col" aria-sort="ascending">
              Name
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="text-foreground">
          <TableRow>
            <TableCell className="whitespace-normal" colSpan={2}>
              Ada
            </TableCell>
          </TableRow>
        </TableBody>
        <TableFooter className="bg-transparent">
          <TableRow>
            <TableCell>1 member</TableCell>
          </TableRow>
        </TableFooter>
      </Table>,
    )
    expect(slot("table")).toHaveClass("table-fixed", "w-full")
    expect(slot("table")).toHaveAttribute("id", "members")
    expect(slot("table-caption")).toHaveClass("sr-only")
    expect(slot("table-header")).toHaveClass("sticky")
    expect(slot("table-row")).toHaveClass("h-12", "border-b")
    expect(slot("table-head")).toHaveClass("text-end")
    expect(slot("table-head")).not.toHaveClass("text-start")
    expect(slot("table-head")).toHaveAttribute("aria-sort", "ascending")
    expect(slot("table-cell")).toHaveClass("whitespace-normal")
    expect(slot("table-cell")).toHaveAttribute("colspan", "2")
    expect(slot("table-footer")).toHaveClass("bg-transparent", "border-t")
  })
})

describe("Table examples", () => {
  it("the demo lists four invoices with their status in words", () => {
    render(<TableDemo />)
    const table = screen.getByRole("table", { name: "Your invoices from this year." })
    expect(within(table).getAllByRole("row")).toHaveLength(5)
    expect(within(table).getByRole("row", { name: /INV-003 Unpaid Card \$350\.00/ })).toBeInTheDocument()
  })

  it("the footer example spans its label under two columns", () => {
    render(<TableFooterExample />)
    expect(screen.getByRole("cell", { name: "Total" })).toHaveAttribute("colspan", "2")
    expect(screen.getByRole("cell", { name: "$310.00" })).toHaveClass("text-end", "tabular-nums")
  })

  it("the sorting example reorders the rows and says so on the heading", async () => {
    const user = userEvent.setup()
    render(<TableSort />)
    const names = () => screen.getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell")[0].textContent)
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "ascending")
    expect(names()).toEqual(["Ada Lovelace", "Alan Kay", "Grace Hopper", "Margaret Hamilton"])
    await user.click(screen.getByRole("button", { name: "Name" }))
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "descending")
    expect(names()[0]).toBe("Margaret Hamilton")
    await user.click(screen.getByRole("button", { name: "Projects" }))
    expect(screen.getByRole("columnheader", { name: "Projects" })).toHaveAttribute("aria-sort", "ascending")
    expect(screen.getByRole("columnheader", { name: "Name" })).not.toHaveAttribute("aria-sort")
    expect(names()[0]).toBe("Alan Kay")
  })

  it("the selection example picks a row, picks them all, and says how many", async () => {
    const user = userEvent.setup()
    render(<TableSelection />)
    // Other parts keep status lines of their own, so the example's is found by its tag.
    const status = () => document.querySelector("p[role=status]")
    const all = screen.getByRole("checkbox", { name: "Select every file" })
    expect(all).toHaveAttribute("aria-checked", "mixed")
    expect(screen.getByRole("row", { name: /homepage\.fig/ })).toHaveAttribute("aria-selected", "true")
    expect(status()).toHaveTextContent("1 of 3 files selected.")
    await user.click(screen.getByRole("checkbox", { name: "Select launch-plan.docx" }))
    expect(status()).toHaveTextContent("2 of 3 files selected.")
    await user.click(all)
    expect(all).toHaveAttribute("aria-checked", "true")
    expect(screen.getAllByRole("row").filter((row) => row.getAttribute("aria-selected") === "true")).toHaveLength(3)
    await user.click(all)
    expect(status()).toHaveTextContent("0 of 3 files selected.")
  })

  it("the actions example names each menu button by its row and its column for a screen reader", async () => {
    const user = userEvent.setup()
    render(<TableActions />)
    expect(screen.getByRole("columnheader", { name: "Actions" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Actions for USB-C hub" }))
    expect(await screen.findByRole("menuitem", { name: "Duplicate" })).toBeInTheDocument()
  })

  it("the wide example has six columns in a bordered box", () => {
    render(<TableScroll />)
    expect(screen.getAllByRole("columnheader")).toHaveLength(6)
    expect(screen.getByRole("table", { name: "Servers and their load." })).toBeInTheDocument()
  })

  it("the right-to-left example is Arabic in an RTL box, its amounts at the end", () => {
    const { container } = render(<TableRtl />)
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl")
    expect(container.firstElementChild).toHaveAttribute("lang", "ar")
    expect(screen.getAllByRole("columnheader")[1]).toHaveClass("text-end")
  })

  it.each([
    ["demo", TableDemo],
    ["footer", TableFooterExample],
    ["sorting", TableSort],
    ["selection", TableSelection],
    ["actions", TableActions],
    ["wide", TableScroll],
    ["right to left", TableRtl],
  ])("the %s example has no axe violations", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
