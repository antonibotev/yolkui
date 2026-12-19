import userEvent from "@testing-library/user-event"
import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item"
import ItemAvatar from "@/components/examples/item-avatar"
import ItemDemo from "@/components/examples/item-demo"
import ItemDropdown from "@/components/examples/item-dropdown"
import ItemGroupExample from "@/components/examples/item-group"
import ItemHeaderExample from "@/components/examples/item-header"
import ItemIcon from "@/components/examples/item-icon"
import ItemImage from "@/components/examples/item-image"
import ItemLink from "@/components/examples/item-link"
import ItemRtl from "@/components/examples/item-rtl"
import ItemSize from "@/components/examples/item-size"
import ItemVariant from "@/components/examples/item-variant"
import { expectNoA11yViolations } from "./a11y"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const slots = (container: Element, name: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot=${name}]`)]

function Row(props: React.ComponentProps<typeof Item>) {
  return (
    <Item {...props}>
      <ItemHeader>Header</ItemHeader>
      <ItemMedia variant="icon">
        <svg />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Quarterly report</ItemTitle>
        <ItemDescription>
          Updated two days ago. <a href="#history">History</a>
        </ItemDescription>
      </ItemContent>
      <ItemActions>Actions</ItemActions>
      <ItemFooter>Footer</ItemFooter>
    </Item>
  )
}

describe("Item", () => {
  it("renders every part with shadcn's data-slot", () => {
    const { container } = render(<Row />)
    for (const name of ["item", "item-header", "item-media", "item-content", "item-title", "item-description", "item-actions", "item-footer"]) {
      expect(slot(container, name), name).toBeInTheDocument()
    }
    expect(slot(container, "item").tagName).toBe("DIV")
    expect(slot(container, "item-description").tagName).toBe("P")
  })

  it("is a div with no role on its own", () => {
    const { container } = render(<Row />)
    expect(slot(container, "item")).not.toHaveAttribute("role")
  })

  it("has no edge and the default size unless asked", () => {
    const { container } = render(<Row />)
    const item = slot(container, "item")
    expect(item).toHaveAttribute("data-variant", "default")
    expect(item).toHaveAttribute("data-size", "default")
    expect(item).toHaveClass("flex", "w-full", "flex-wrap", "items-center", "rounded-lg", "border", "border-transparent", "gap-4", "p-4")
  })

  it.each([
    ["outline", ["border-border"]],
    ["muted", ["border-transparent", "bg-muted/50"]],
  ] as const)("variant %s draws its surface", (variant, classes) => {
    const { container } = render(<Row variant={variant} />)
    expect(slot(container, "item")).toHaveAttribute("data-variant", variant)
    expect(slot(container, "item")).toHaveClass(...classes)
  })

  it.each([
    ["sm", ["gap-2.5", "px-4", "py-3"]],
    ["xs", ["gap-2", "px-3", "py-2", "in-data-[slot=dropdown-menu-content]:p-0"]],
  ] as const)("size %s tightens the padding and the gap", (size, classes) => {
    const { container } = render(<Row size={size} />)
    expect(slot(container, "item")).toHaveAttribute("data-size", size)
    expect(slot(container, "item")).toHaveClass(...classes)
    expect(slot(container, "item")).not.toHaveClass("p-4")
  })

  it("becomes a link through render and keeps its slot, classes and props", () => {
    render(<Row render={<a href="/reports/q3" />} id="report" className="max-w-md" />)
    const link = screen.getByRole("link", { name: /Quarterly report/ })
    expect(link).toHaveAttribute("href", "/reports/q3")
    expect(link).toHaveAttribute("data-slot", "item")
    expect(link).toHaveAttribute("id", "report")
    expect(link).toHaveClass("max-w-md", "rounded-lg")
  })

  it("gives a link or button row a pointer, a hover fill and the focus outline", () => {
    const { container } = render(<Row />)
    expect(slot(container, "item")).toHaveClass(
      "[:is(a,button)&]:cursor-pointer",
      "[:is(a,button)&]:hover:bg-accent",
      "[:is(a,button)&]:active:bg-accent-active",
      "outline-none",
      "focus-visible:outline-2",
      "focus-visible:outline-solid",
      "focus-visible:outline-offset-2",
      "focus-visible:outline-ring",
    )
  })

  it("is reached with Tab and followed with Enter when it is a link", async () => {
    const user = userEvent.setup()
    let followed = 0
    render(
      <Item
        render={
          <a
            href="#reports"
            onClick={(event) => {
              event.preventDefault()
              followed += 1
            }}
          />
        }
      >
        <ItemContent>
          <ItemTitle>Reports</ItemTitle>
        </ItemContent>
      </Item>,
    )
    await user.tab()
    expect(screen.getByRole("link", { name: "Reports" })).toHaveFocus()
    await user.keyboard("{Enter}")
    expect(followed).toBe(1)
  })

  it("is a button through render", async () => {
    const user = userEvent.setup()
    let pressed = 0
    render(
      <Item render={<button type="button" onClick={() => (pressed += 1)} />}>
        <ItemContent>
          <ItemTitle>Open settings</ItemTitle>
        </ItemContent>
      </Item>,
    )
    await user.click(screen.getByRole("button", { name: "Open settings" }))
    expect(pressed).toBe(1)
  })
})

describe("Item parts", () => {
  it("ItemMedia holds anything by default and sizes an icon to 16px in the icon variant", () => {
    const { container, rerender } = render(<ItemMedia>Photo</ItemMedia>)
    expect(slot(container, "item-media")).toHaveAttribute("data-variant", "default")
    expect(slot(container, "item-media")).not.toHaveClass("size-10")
    rerender(<ItemMedia variant="icon" />)
    expect(slot(container, "item-media")).toHaveAttribute("data-variant", "icon")
    expect(slot(container, "item-media")).toHaveClass("text-muted-foreground", "[&_svg:not([class*='size-'])]:size-4", "[&_svg:not([class*='size-'])]:[stroke-width:2.25]")
  })

  it("ItemMedia's image variant is a square that crops its picture, smaller at sm and xs", () => {
    const { container } = render(<ItemMedia variant="image" />)
    expect(slot(container, "item-media")).toHaveClass(
      "size-10",
      "overflow-hidden",
      "rounded-md",
      "group-data-[size=sm]/item:size-8",
      "group-data-[size=xs]/item:size-6",
      "[&_img]:size-full",
      "[&_img]:object-cover",
    )
  })

  it("ItemMedia lines up with the title when the row has a description", () => {
    const { container } = render(<ItemMedia />)
    expect(slot(container, "item-media")).toHaveClass("group-has-data-[slot=item-description]/item:self-start", "group-has-data-[slot=item-description]/item:translate-y-0.5")
  })

  it("ItemContent takes the free width and a second one hugs its text", () => {
    const { container } = render(<ItemContent />)
    expect(slot(container, "item-content")).toHaveClass("min-w-0", "flex-1", "flex-col", "gap-1", "[&+[data-slot=item-content]]:flex-none")
  })

  it("ItemTitle is 14px medium and ItemDescription muted, two lines at most, smaller at xs", () => {
    const { container } = render(<Row />)
    expect(slot(container, "item-title")).toHaveClass("text-label", "flex", "items-center", "gap-2")
    expect(slot(container, "item-description")).toHaveClass("text-body-sm", "text-muted-foreground", "line-clamp-2", "text-start", "group-data-[size=xs]/item:text-caption")
  })

  it("ItemDescription underlines a link and gives it a focus outline", () => {
    const { container } = render(<Row />)
    expect(slot(container, "item-description")).toHaveClass("[&_a]:underline", "[&_a:focus-visible]:outline-2", "[&_a:focus-visible]:outline-solid", "[&_a:focus-visible]:outline-ring")
    expect(screen.getByRole("link", { name: "History" })).toBeInTheDocument()
  })

  it("ItemHeader and ItemFooter take a full line", () => {
    const { container } = render(<Row />)
    for (const name of ["item-header", "item-footer"]) expect(slot(container, name)).toHaveClass("basis-full", "flex", "items-center", "justify-between")
  })

  it.each([
    ["ItemMedia", ItemMedia, "item-media"],
    ["ItemContent", ItemContent, "item-content"],
    ["ItemTitle", ItemTitle, "item-title"],
    ["ItemDescription", ItemDescription, "item-description"],
    ["ItemActions", ItemActions, "item-actions"],
    ["ItemHeader", ItemHeader, "item-header"],
    ["ItemFooter", ItemFooter, "item-footer"],
    ["ItemGroup", ItemGroup, "item-group"],
    ["ItemSeparator", ItemSeparator, "item-separator"],
  ])("%s merges a className and passes other props", (_name, Part, name) => {
    const { container } = render(<Part className="mt-10" id="custom" />)
    expect(slot(container, name)).toHaveClass("mt-10")
    expect(slot(container, name)).toHaveAttribute("id", "custom")
  })
})

describe("ItemGroup", () => {
  it("is a list and each plain row an item of it", () => {
    render(
      <ItemGroup aria-label="Files">
        <Row />
        <ItemSeparator />
        <Row />
      </ItemGroup>,
    )
    const list = screen.getByRole("list", { name: "Files" })
    const rows = within(list).getAllByRole("listitem")
    expect(rows).toHaveLength(2)
    for (const row of rows) expect(row).toHaveAttribute("data-slot", "item")
  })

  it("wraps a link row in a list item, so the link keeps its role", () => {
    render(
      <ItemGroup aria-label="Pages">
        <Item render={<a href="#one" />}>
          <ItemContent>
            <ItemTitle>One</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>,
    )
    const row = within(screen.getByRole("list", { name: "Pages" })).getByRole("listitem")
    expect(row).toHaveAttribute("data-slot", "item-row")
    expect(within(row).getByRole("link", { name: "One" })).toHaveAttribute("data-slot", "item")
  })

  it("lets a role passed to a row win over listitem", () => {
    render(
      <ItemGroup role="group" aria-label="Notices">
        <Item role="note">A note</Item>
      </ItemGroup>,
    )
    expect(screen.getByRole("note")).toHaveAttribute("data-slot", "item")
  })

  it("hides its separators from a screen reader", () => {
    const { container } = render(
      <ItemGroup>
        <Row />
        <ItemSeparator />
        <Row />
      </ItemGroup>,
    )
    expect(screen.queryByRole("separator")).toBeNull()
    expect(slot(container, "item-separator")).toHaveAttribute("aria-hidden", "true")
    expect(slot(container, "item-separator")).toHaveAttribute("data-orientation", "horizontal")
  })

  it("puts 8 between rows that have an edge or a fill and none between plain rows", () => {
    const { container } = render(<ItemGroup />)
    expect(slot(container, "item-group")).toHaveClass("flex", "w-full", "flex-col", "has-data-[variant=outline]:gap-2", "has-data-[variant=muted]:gap-2")
  })
})

describe("Item examples", () => {
  it("the demo has a row with a button and a row that is a link", () => {
    render(<ItemDemo />)
    expect(screen.getByRole("button", { name: "Turn on" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Your profile is verified" })).toHaveAttribute("data-size", "sm")
  })

  it("the variants example shows all three", () => {
    const { container } = render(<ItemVariant />)
    expect(slots(container, "item").map((item) => item.dataset.variant)).toEqual(["default", "outline", "muted"])
  })

  it("the sizes example shows all three", () => {
    const { container } = render(<ItemSize />)
    expect(slots(container, "item").map((item) => item.dataset.size)).toEqual(["default", "sm", "xs"])
  })

  it("the icon example has an icon media beside a title and a description", () => {
    const { container } = render(<ItemIcon />)
    expect(slot(container, "item-media")).toHaveAttribute("data-variant", "icon")
    expect(screen.getByRole("button", { name: "Review" })).toBeInTheDocument()
  })

  it("the avatar example says the name once", () => {
    const { container } = render(<ItemAvatar />)
    expect(container.querySelector("[data-slot=avatar]")).toHaveAttribute("aria-hidden", "true")
    expect(slot(container, "item-title")).toHaveTextContent("Ada Lovelace")
    expect(screen.getByRole("button", { name: "Invite Ada Lovelace" })).toBeInTheDocument()
  })

  it("the image example is a list of three links with cropped thumbnails", () => {
    const { container } = render(<ItemImage />)
    const rows = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(rows).toHaveLength(3)
    expect(within(rows[0]).getByRole("link", { name: /Design systems meetup/ })).toBeInTheDocument()
    expect(slots(container, "item-media").every((media) => media.dataset.variant === "image")).toBe(true)
  })

  it("the group example is a named list of three people with two hidden lines", () => {
    const { container } = render(<ItemGroupExample />)
    expect(within(screen.getByRole("list", { name: "People you can invite" })).getAllByRole("listitem")).toHaveLength(3)
    expect(slots(container, "item-separator")).toHaveLength(2)
    expect(screen.getByRole("button", { name: "Invite Grace Hopper" })).toBeInTheDocument()
  })

  it("the header example puts a picture above each of three items", () => {
    const { container } = render(<ItemHeaderExample />)
    expect(slots(container, "item-header")).toHaveLength(3)
    for (const header of slots(container, "item-header")) expect(header.querySelector("[data-slot=aspect-ratio] img")).toBeInTheDocument()
  })

  it("the link example says that the second link opens a new tab", () => {
    render(<ItemLink />)
    expect(screen.getByRole("link", { name: /Visit the documentation/ })).toBeInTheDocument()
    const external = screen.getByRole("link", { name: /Base UI \(opens in a new tab\)/ })
    expect(external).toHaveAttribute("target", "_blank")
    expect(external).toHaveAttribute("rel", "noopener noreferrer")
  })

  it("the dropdown example lays out each menu row with an xs item", async () => {
    const user = userEvent.setup()
    render(<ItemDropdown />)
    await user.click(screen.getByRole("button", { name: "Assign to" }))
    const rows = await screen.findAllByRole("menuitem")
    expect(rows).toHaveLength(3)
    expect(rows[0]).toHaveTextContent("Ada Lovelaceada@example.com")
    expect(rows[0].querySelector("[data-slot=item]")).toHaveAttribute("data-size", "xs")
    expect(rows[0].querySelector("[data-slot=item]")).not.toHaveAttribute("role")
  })

  it("the right-to-left example is Arabic in an RTL box", () => {
    const { container } = render(<ItemRtl />)
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl")
    expect(container.firstElementChild).toHaveAttribute("lang", "ar")
  })

  it.each([
    ["demo", ItemDemo],
    ["variants", ItemVariant],
    ["sizes", ItemSize],
    ["icon", ItemIcon],
    ["avatar", ItemAvatar],
    ["image", ItemImage],
    ["group", ItemGroupExample],
    ["header", ItemHeaderExample],
    ["link", ItemLink],
    ["dropdown", ItemDropdown],
    ["right to left", ItemRtl],
  ])("the %s example has no axe violations", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
