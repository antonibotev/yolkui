// Every component that follows a WAI-ARIA pattern, driven through it by checkPattern
// (tests/patterns/): roles, names, id references, one tab stop, then the pattern's
// keys from the focused element, in both directions where an example is right to left.
import CommandDemo from "@/components/examples/command-demo"
import AutocompleteDemo from "@/components/examples/autocomplete-demo"
import AutocompleteGroups from "@/components/examples/autocomplete-groups"
import SheetDemo from "@/components/examples/sheet-demo"
import DrawerNonModal from "@/components/examples/drawer-non-modal"
import DrawerSwipeHandleExample from "@/components/examples/drawer-swipe-handle"
import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it } from "vitest"

import { checkPattern, type Pattern } from "./patterns/check-pattern"
import { settle } from "./patterns/input"
import { examples, type ExampleName } from "@/components/examples"
import CheckboxDemo from "@/components/examples/checkbox-demo"
import CheckboxGroupExample from "@/components/examples/checkbox-group"
import RadioGroupDemo from "@/components/examples/radio-group-demo"
import SwitchDemo from "@/components/examples/switch-demo"
import SliderDemo from "@/components/examples/slider-demo"
import SliderRange from "@/components/examples/slider-range"
import SliderVertical from "@/components/examples/slider-vertical"
import SliderRtl from "@/components/examples/slider-rtl"
import TabsDemo from "@/components/examples/tabs-demo"
import TabsVertical from "@/components/examples/tabs-vertical"
import TabsRtl from "@/components/examples/tabs-rtl"
import TabsDisabled from "@/components/examples/tabs-disabled"
import SegmentedControlDemo from "@/components/examples/segmented-control-demo"
import SegmentedControlRtl from "@/components/examples/segmented-control-rtl"
import SegmentedControlDisabled from "@/components/examples/segmented-control-disabled"
import ToolbarDemo from "@/components/examples/toolbar-demo"
import ToolbarVertical from "@/components/examples/toolbar-vertical"
import SelectDemo from "@/components/examples/select-demo"
import SelectGroups from "@/components/examples/select-groups"
import ComboboxDemo from "@/components/examples/combobox-demo"
import DropdownMenuDemo from "@/components/examples/dropdown-menu-demo"
import DropdownMenuCheckboxes from "@/components/examples/dropdown-menu-checkboxes"
import DialogDemo from "@/components/examples/dialog-demo"
import DialogRtl from "@/components/examples/dialog-rtl"
import AlertDialogDemo from "@/components/examples/alert-dialog-demo"
import CheckboxDisabled from "@/components/examples/checkbox-disabled"
import RadioGroupDisabled from "@/components/examples/radio-group-disabled"
import RadioGroupHorizontal from "@/components/examples/radio-group-horizontal"
import SwitchDisabled from "@/components/examples/switch-disabled"
import SwitchReadonly from "@/components/examples/switch-readonly"
import TabsLine from "@/components/examples/tabs-line"
import TabsOverflow from "@/components/examples/tabs-overflow"
import ToolbarDisabled from "@/components/examples/toolbar-disabled"
import SelectMultiple from "@/components/examples/select-multiple"
import ComboboxGroups from "@/components/examples/combobox-groups"
import ComboboxMultiple from "@/components/examples/combobox-multiple"
import DropdownMenuDisabled from "@/components/examples/dropdown-menu-disabled"
import ContextMenuDemo from "@/components/examples/context-menu-demo"
import NavigationMenuDemo from "@/components/examples/navigation-menu-demo"

type Case = {
  name: string
  Example: React.ComponentType
  pattern: Pattern
  // The pattern's element, or a button that opens it.
  root: () => HTMLElement
  open?: boolean | "contextmenu"
  // Settled: problems the checker reports that are a decided behaviour, each with its reason.
  known?: RegExp[]
}

// A range slider's thumbs each say 0–100, though each stops at the other: Base UI's
// inputs carry the whole range (shadcn's and Radix's too), and moving min and max
// onto the inputs would fight Base UI's own key handling. The value text says which
// end a thumb is ("20 start range").
const rangeThumbs = [/(Home|End) should set the value to its (minimum|maximum)/]

// A Command's list is always shown (Base UI's inline list): there is no popup for Escape
// to close. In a CommandDialog Escape closes the dialog (tests/command.test.tsx).
const alwaysOpen = [/Escape should close its popup/]

// The chips row is a toolbar whose stops are the chips and the +. A chip's × is for the
// pointer only (tabindex -1; Backspace or Delete removes the chip, Base UI's Chips), and
// read-only hides it with a class jsdom does not apply, so the checker, which counts every
// button, expects the arrows to stop on it.
const chipRemove = [/should move focus to the (next|previous) control, button, but focus (went to div|stayed)/]

// A size chart: each row shows a list's height, with no panels to switch.
const sizeChart = [/is active but names no tabpanel/]

// Runs the checker and fails only on problems not settled above.
async function expectPattern(target: Element, pattern: Pattern, known: RegExp[] = []) {
  try {
    await act(() => checkPattern(target, pattern))
  } catch (error) {
    const lines = String((error as Error).message).split("\n").filter((line) => line.startsWith("- "))
    if (!lines.length) throw error
    const open = lines.filter((line) => !known.some((rule) => rule.test(line)))
    if (open.length) throw new Error(`${pattern}:\n${open.join("\n")}`)
  }
}

const byRole = (role: string, index = 0) => () => screen.getAllByRole(role)[index]

const cases: Case[] = [
  { name: "Checkbox", Example: CheckboxDemo, pattern: "checkbox", root: () => document.body },
  { name: "Checkbox group", Example: CheckboxGroupExample, pattern: "checkbox", root: () => document.body },
  { name: "Radio group", Example: RadioGroupDemo, pattern: "radio-group", root: byRole("radiogroup") },
  { name: "Switch", Example: SwitchDemo, pattern: "switch", root: () => document.body },
  { name: "Slider", Example: SliderDemo, pattern: "slider", root: () => document.body },
  { name: "Slider, range", Example: SliderRange, pattern: "slider", root: () => document.body, known: rangeThumbs },
  { name: "Slider, vertical", Example: SliderVertical, pattern: "slider", root: () => document.body },
  { name: "Slider, right to left", Example: SliderRtl, pattern: "slider", root: () => document.body },
  { name: "Tabs", Example: TabsDemo, pattern: "tabs", root: byRole("tablist") },
  { name: "Tabs, vertical", Example: TabsVertical, pattern: "tabs", root: byRole("tablist") },
  { name: "Tabs, right to left", Example: TabsRtl, pattern: "tabs", root: byRole("tablist") },
  { name: "Tabs, disabled tab", Example: TabsDisabled, pattern: "tabs", root: byRole("tablist") },
  { name: "Segmented control", Example: SegmentedControlDemo, pattern: "radio-group", root: byRole("radiogroup") },
  { name: "Segmented control, right to left", Example: SegmentedControlRtl, pattern: "radio-group", root: byRole("radiogroup") },
  { name: "Segmented control, disabled item", Example: SegmentedControlDisabled, pattern: "radio-group", root: byRole("radiogroup") },
  { name: "Toolbar", Example: ToolbarDemo, pattern: "toolbar", root: byRole("toolbar") },
  { name: "Toolbar, vertical", Example: ToolbarVertical, pattern: "toolbar", root: byRole("toolbar") },
  { name: "Select", Example: SelectDemo, pattern: "listbox", root: byRole("combobox"), open: true },
  { name: "Select, groups", Example: SelectGroups, pattern: "listbox", root: byRole("combobox"), open: true },
  { name: "Combobox", Example: ComboboxDemo, pattern: "combobox", root: byRole("combobox") },
  { name: "Autocomplete", Example: AutocompleteDemo, pattern: "combobox", root: byRole("combobox") },
  { name: "Command", Example: CommandDemo, pattern: "combobox", root: byRole("combobox"), known: alwaysOpen },
  { name: "Autocomplete, groups", Example: AutocompleteGroups, pattern: "combobox", root: byRole("combobox") },
  { name: "Dropdown Menu", Example: DropdownMenuDemo, pattern: "menu", root: byRole("button"), open: true },
  { name: "Dropdown Menu, checkboxes", Example: DropdownMenuCheckboxes, pattern: "menu", root: byRole("button"), open: true },
  { name: "Dialog", Example: DialogDemo, pattern: "dialog", root: byRole("button"), open: true },
  { name: "Dialog, right to left", Example: DialogRtl, pattern: "dialog", root: byRole("button"), open: true },
  { name: "Alert Dialog", Example: AlertDialogDemo, pattern: "alertdialog", root: byRole("button"), open: true },
  { name: "Drawer", Example: DrawerSwipeHandleExample, pattern: "dialog", root: byRole("button"), open: true },
  { name: "Sheet", Example: SheetDemo, pattern: "dialog", root: byRole("button"), open: true },
  { name: "Drawer, at the side", Example: DrawerNonModal, pattern: "dialog", root: byRole("button"), open: true },
  { name: "Checkbox, disabled", Example: CheckboxDisabled, pattern: "checkbox", root: () => document.body },
  { name: "Radio group, disabled item", Example: RadioGroupDisabled, pattern: "radio-group", root: byRole("radiogroup") },
  { name: "Radio group, horizontal", Example: RadioGroupHorizontal, pattern: "radio-group", root: byRole("radiogroup") },
  { name: "Switch, disabled", Example: SwitchDisabled, pattern: "switch", root: () => document.body },
  { name: "Switch, read-only", Example: SwitchReadonly, pattern: "switch", root: () => document.body },
  { name: "Tabs, line", Example: TabsLine, pattern: "tabs", root: byRole("tablist") },
  { name: "Tabs, many", Example: TabsOverflow, pattern: "tabs", root: byRole("tablist") },
  { name: "Toolbar, disabled item", Example: ToolbarDisabled, pattern: "toolbar", root: byRole("toolbar") },
  { name: "Select, multiple", Example: SelectMultiple, pattern: "listbox", root: byRole("combobox"), open: true },
  { name: "Combobox, groups", Example: ComboboxGroups, pattern: "combobox", root: byRole("combobox") },
  { name: "Combobox, multiple", Example: ComboboxMultiple, pattern: "combobox", root: byRole("combobox") },
  { name: "Dropdown Menu, disabled items", Example: DropdownMenuDisabled, pattern: "menu", root: byRole("button"), open: true },
  { name: "Context Menu", Example: ContextMenuDemo, pattern: "menu", root: () => document.querySelector("[data-slot=context-menu-trigger]") as HTMLElement, open: "contextmenu" },
  { name: "Navigation Menu", Example: NavigationMenuDemo, pattern: "disclosure", root: byRole("navigation") },
]

describe("WAI-ARIA patterns", () => {
  it.each(cases)("$name follows the $pattern pattern", async ({ Example, pattern, root, open, known }) => {
    render(<Example />)
    const element = root()
    let target = element
    if (open) {
      if (open === "contextmenu") {
        element.focus()
        fireEvent.contextMenu(element)
      } else await userEvent.click(element)
      target = await screen.findByRole(pattern === "alertdialog" ? "alertdialog" : pattern === "dialog" ? "dialog" : pattern)
      await act(settle)
    }
    await expectPattern(target, pattern, known)
  })
})

// Every docs example, searched for the patterns that need no opening: each one found
// is driven through its pattern, so a new example is checked without being listed.
const inPage: [role: string, pattern: Pattern][] = [
  ["tablist", "tabs"],
  ["radiogroup", "radio-group"],
  ["toolbar", "toolbar"],
  ["menubar", "menubar"],
  ["slider", "slider"],
  ["switch", "switch"],
  ["checkbox", "checkbox"],
]

// Settled per example, with the reason above.
// Color Picker's area is one thumb for two channels. A slider has one value, so
// aria-valuenow is the saturation (ArrowLeft and ArrowRight) and ArrowUp and ArrowDown
// change the brightness, which only aria-valuetext can say. ARIA has no slider with two axes.
const colorArea = [/div\[role=slider\]: Arrow(Up|Down) should (raise|lower) the value/]

const knownIn: Partial<Record<ExampleName, RegExp[]>> = {
  "color-picker-demo": colorArea,
  "color-picker-alpha": colorArea,
  "color-picker-rtl": colorArea,
  "slider-range": rangeThumbs,
  "slider-progress": rangeThumbs,
  "combobox-multiple": chipRemove,
  "combobox-read-only": chipRemove,
  "tabs-sizes": sizeChart,
}

describe("WAI-ARIA patterns in every example", () => {
  it.each(Object.keys(examples) as ExampleName[])("%s", async (name) => {
    const Example = examples[name]
    const { container, unmount } = render(<Example />)
    await act(settle)
    for (const [role, pattern] of inPage) {
      // A slider, switch or checkbox is checked as a whole: the pattern finds every one.
      const roots =
        role === "slider" || role === "switch" || role === "checkbox"
          ? container.querySelector(`[role=${role}], input[type=checkbox]:not([aria-hidden])`) &&
            container.querySelector(`[role=${role}]`)
            ? [container]
            : []
          : [...container.querySelectorAll(`[role=${role}]`)]
      for (const root of roots) await expectPattern(root, pattern, knownIn[name])
    }
    // Patterns whose root has no role of its own, found by the component's data-slot.
    for (const root of container.querySelectorAll("[data-slot=accordion]")) {
      await expectPattern(root, "accordion", knownIn[name])
    }
    // Innermost first: checking a collapsible closes it, which takes the ones inside it out of the page.
    for (const root of [...container.querySelectorAll("[data-slot=collapsible]")].reverse()) {
      if (root.isConnected) await expectPattern(root, "disclosure", knownIn[name])
    }
    unmount()
  })
})
