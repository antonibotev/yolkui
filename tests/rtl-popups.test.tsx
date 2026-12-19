import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { describe, expect, it } from "vitest"

import { Autocomplete, AutocompleteContent, AutocompleteInput, AutocompleteItem, AutocompleteList } from "@/components/ui/autocomplete"
import { Button } from "@/components/ui/button"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

// Every positioned popup is portaled into <body>. Floating UI reads start and end
// (align="start", a context menu's side of the pointer) and the text direction from
// the positioner's own computed direction, so inside an RTL box on an LTR page each
// popup lined up with the wrong edge (measured in Chrome: Dropdown, Select,
// Combobox, Context Menu, Popover). Each now puts DirectionProvider's direction on its
// positioner. jsdom has no layout, so the attribute is what is checked here; the
// edges were measured in Chrome.
function Rtl({ children }: { children: React.ReactNode }) {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl">{children}</div>
    </DirectionProvider>
  )
}

function expectRtlPositioner(popup: HTMLElement) {
  // The popup sits in <body>, outside the RTL box, so a dir="rtl" above it is ours.
  expect(popup.closest("[dir=rtl]")).not.toBeNull()
  expect(popup.closest("[dir=rtl]")?.contains(screen.getByTestId("box"))).toBe(false)
}

function Box({ children }: { children?: React.ReactNode }) {
  return <span data-testid="box">{children}</span>
}

describe("popups inside an RTL box on an LTR page", () => {
  it("Dropdown Menu", async () => {
    const user = userEvent.setup()
    render(
      <Rtl>
        <Box />
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button />}>خيارات</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>تعديل</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Rtl>,
    )
    await user.click(screen.getByRole("button", { name: "خيارات" }))
    expectRtlPositioner(await screen.findByRole("menu"))
  })

  it("Context Menu", async () => {
    render(
      <Rtl>
        <Box />
        <ContextMenu>
          <ContextMenuTrigger>منطقة</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>تعديل</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </Rtl>,
    )
    fireEvent.contextMenu(screen.getByText("منطقة"), { clientX: 100, clientY: 100 })
    expectRtlPositioner(await screen.findByRole("menu"))
  })

  it("Select", async () => {
    const user = userEvent.setup()
    const items = [{ label: "تفاح", value: "a" }]
    render(
      <Rtl>
        <Box />
        <Select items={items}>
          <SelectTrigger aria-label="فاكهة">
            <SelectValue placeholder="فاكهة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">تفاح</SelectItem>
          </SelectContent>
        </Select>
      </Rtl>,
    )
    await user.click(screen.getByRole("combobox", { name: "فاكهة" }))
    expectRtlPositioner(await screen.findByRole("listbox"))
  })

  it("Combobox", async () => {
    const user = userEvent.setup()
    render(
      <Rtl>
        <Box />
        <Combobox items={["تفاح"]}>
          <ComboboxInput aria-label="فاكهة" />
          <ComboboxContent>
            <ComboboxList>{(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Rtl>,
    )
    await user.click(screen.getByRole("combobox", { name: "فاكهة" }))
    expectRtlPositioner(await screen.findByRole("listbox"))
  })

  it("Popover", async () => {
    const user = userEvent.setup()
    render(
      <Rtl>
        <Box />
        <Popover>
          <PopoverTrigger render={<Button />}>الأبعاد</PopoverTrigger>
          <PopoverContent aria-label="الأبعاد">…</PopoverContent>
        </Popover>
      </Rtl>,
    )
    await user.click(screen.getByRole("button", { name: "الأبعاد" }))
    expectRtlPositioner(await screen.findByRole("dialog"))
  })

  it("Tooltip", () => {
    render(
      <Rtl>
        <Box />
        <Tooltip>
          <TooltipTrigger render={<Button />}>نشر</TooltipTrigger>
          <TooltipContent>للمالكين فقط</TooltipContent>
        </Tooltip>
      </Rtl>,
    )
    // Kept mounted while closed (it is the trigger's description).
    expectRtlPositioner(screen.getByRole("tooltip", { hidden: true }))
  })

  it("an LTR page without a provider is left alone (no dir is added)", async () => {
    const user = userEvent.setup()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button />}>Options</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Edit</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await user.click(screen.getByRole("button", { name: "Options" }))
    expect((await screen.findByRole("menu")).closest("[dir]")).toBeNull()
  })

  it("Hover Card", async () => {
    const user = userEvent.setup()
    render(
      <Rtl>
        <Box />
        <HoverCard>
          <HoverCardTrigger href="#" delay={0}>
            ملف
          </HoverCardTrigger>
          <HoverCardContent>معاينة</HoverCardContent>
        </HoverCard>
      </Rtl>,
    )
    await user.hover(screen.getByRole("link", { name: "ملف" }))
    expectRtlPositioner(await screen.findByText("معاينة"))
  })

  it("Autocomplete", async () => {
    const user = userEvent.setup()
    render(
      <Rtl>
        <Box />
        <Autocomplete items={["دبي", "بيروت"]}>
          <AutocompleteInput aria-label="مدينة" />
          <AutocompleteContent>
            <AutocompleteList>
              {(city: string) => (
                <AutocompleteItem key={city} value={city}>
                  {city}
                </AutocompleteItem>
              )}
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
      </Rtl>,
    )
    await user.click(screen.getByRole("combobox", { name: "مدينة" }))
    await user.keyboard("د")
    expectRtlPositioner(await screen.findByRole("listbox"))
  })
})
