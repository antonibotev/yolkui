import type { Metadata } from "next";
import { DocsPage } from "@/components/docs/docs-page";
import { Button } from "@/components/ui/button";
import type { TocItem } from "@/components/docs/docs-toc";
import ButtonIcons from "@/components/examples/button-icons";
import ButtonPill from "@/components/examples/button-pill";
import ButtonStates from "@/components/examples/button-states";
import ButtonVariants from "@/components/examples/button-variants";
import * as ex from "./examples";
import { WhenNear } from "./when-near";

const colorPairs = [
  { name: "primary", bg: "bg-primary", fg: "text-primary-foreground" },
  { name: "secondary", bg: "bg-secondary", fg: "text-secondary-foreground" },
  { name: "muted", bg: "bg-muted", fg: "text-muted-foreground" },
  { name: "accent", bg: "bg-accent", fg: "text-accent-foreground" },
  { name: "accent-primary", bg: "bg-accent-primary", fg: "text-accent-primary-foreground" },
  { name: "brand", bg: "bg-brand", fg: "text-brand-foreground" },
  { name: "destructive", bg: "bg-destructive", fg: "text-destructive-foreground" },
  { name: "success", bg: "bg-success", fg: "text-success-foreground" },
  { name: "warning", bg: "bg-warning", fg: "text-warning-foreground" },
  { name: "info", bg: "bg-info", fg: "text-info-foreground" },
  { name: "card", bg: "bg-card", fg: "text-card-foreground" },
  { name: "popover", bg: "bg-popover", fg: "text-popover-foreground" },
  { name: "soft", bg: "bg-soft", fg: "text-soft-foreground" },
  { name: "sidebar", bg: "bg-sidebar", fg: "text-sidebar-foreground" },
  { name: "sidebar-primary", bg: "bg-sidebar-primary", fg: "text-sidebar-primary-foreground" },
  { name: "sidebar-accent", bg: "bg-sidebar-accent", fg: "text-sidebar-accent-foreground" },
  { name: "accent-subtle", bg: "bg-accent-subtle", fg: "text-accent-subtle-foreground" },
  { name: "brand-subtle", bg: "bg-brand-subtle", fg: "text-brand-subtle-foreground" },
  { name: "destructive-subtle", bg: "bg-destructive-subtle", fg: "text-destructive-subtle-foreground" },
  { name: "success-subtle", bg: "bg-success-subtle", fg: "text-success-subtle-foreground" },
  { name: "warning-subtle", bg: "bg-warning-subtle", fg: "text-warning-subtle-foreground" },
  { name: "info-subtle", bg: "bg-info-subtle", fg: "text-info-subtle-foreground" },
];

const charts = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

const radii = ["rounded-xs", "rounded-sm", "rounded-md", "rounded-lg", "rounded-xl", "rounded-2xl", "rounded-3xl", "rounded-4xl"];

export const metadata: Metadata = {
  title: "Playground · YolkUI",
  description: "Every component's docs examples on one page.",
  // The browser tests run here. No page links to it and search engines leave it out.
  robots: { index: false },
};

const toc: TocItem[] = [
  { id: "button", title: "Button" },
  { id: "button-group", title: "Button Group" },
  { id: "input", title: "Input" },
  { id: "badge", title: "Badge" },
  { id: "avatar", title: "Avatar" },
  { id: "card", title: "Card" },
  { id: "calendar", title: "Calendar" },
  { id: "segmented-control", title: "Segmented Control" },
  { id: "tabs", title: "Tabs" },
  { id: "checkbox", title: "Checkbox" },
  { id: "dropdown-menu", title: "Dropdown Menu" },
  { id: "combobox", title: "Combobox" },
  { id: "context-menu", title: "Context Menu" },
  { id: "dialog", title: "Dialog" },
  { id: "alert-dialog", title: "Alert Dialog" },
  { id: "breadcrumb", title: "Breadcrumb" },
  { id: "pagination", title: "Pagination" },
  { id: "navigation-menu", title: "Navigation Menu" },
  { id: "alert", title: "Alert" },
  { id: "progress", title: "Progress" },
  { id: "slider", title: "Slider" },
  { id: "toast", title: "Toast" },
  { id: "native-select", title: "Native Select" },
  { id: "radio-group", title: "Radio Group" },
  { id: "select", title: "Select" },
  { id: "switch", title: "Switch" },
  { id: "toggle", title: "Toggle" },
  { id: "toggle-group", title: "Toggle Group" },
  { id: "toolbar", title: "Toolbar" },
  { id: "accordion", title: "Accordion" },
  { id: "popover", title: "Popover" },
  { id: "tooltip", title: "Tooltip" },
  { id: "date-input", title: "Date Input" },
  { id: "date-picker", title: "Date Picker" },
  { id: "separator", title: "Separator" },
  { id: "skeleton", title: "Skeleton" },
  { id: "spinner", title: "Spinner" },
  { id: "kbd", title: "Kbd" },
  { id: "aspect-ratio", title: "Aspect Ratio" },
  { id: "empty", title: "Empty" },
  { id: "item", title: "Item" },
  { id: "collapsible", title: "Collapsible" },
  { id: "drawer", title: "Drawer" },
  { id: "sheet", title: "Sheet" },
  { id: "scroll-area", title: "Scroll Area" },
  { id: "number-field", title: "Number Field" },
  { id: "meter", title: "Meter" },
  { id: "input-otp", title: "Input OTP" },
  { id: "hover-card", title: "Hover Card" },
  { id: "menubar", title: "Menubar" },
  { id: "autocomplete", title: "Autocomplete" },
  { id: "table", title: "Table" },
  { id: "command", title: "Command" },
  { id: "sidebar", title: "Sidebar" },
  { id: "code-block", title: "Code Block" },
  { id: "resizable", title: "Resizable" },
  { id: "tree", title: "Tree" },
  { id: "rating", title: "Rating" },
  { id: "timeline", title: "Timeline" },
  { id: "listbox", title: "Listbox" },
  { id: "token-input", title: "Token Input" },
  { id: "color-picker", title: "Color Picker" },
  { id: "image-cropper", title: "Image Cropper" },
  { id: "carousel", title: "Carousel" },
  { id: "chart", title: "Chart" },
  { id: "area-chart", title: "Area Chart" },
  { id: "bar-chart", title: "Bar Chart" },
  { id: "bar-list", title: "Bar List" },
  { id: "donut-chart", title: "Donut Chart" },
  { id: "line-chart", title: "Line Chart" },
  { id: "sparkline", title: "Sparkline" },
  { id: "radar-chart", title: "Radar Chart" },
  { id: "scatter-chart", title: "Scatter Chart" },
  { id: "theming", title: "Theming" },
  { id: "colors", title: "Colors" },
  { id: "surfaces", title: "Surfaces" },
  { id: "radius", title: "Radius" },
];

export default function Playground() {
  return (
    <DocsPage
      title="Playground"
      description="Every component's docs examples on one page."
      toc={toc}
    >
      <section>
        <h2 id="button" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Button</h2>

        {/* The docs examples, rendered as they are on /docs/components/button. */}
        <div className="mb-8">
          <ButtonVariants />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Pill</h3>
        <div className="mb-8">
          <ButtonPill />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Icon spacing</h3>
        <div className="mb-8">
          <ButtonIcons />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">States</h3>
        <div className="mb-8">
          <ButtonStates />
        </div>

        {/* Last, so the browser tests' first "Save changes" stays the variants' one. */}
        <h3 className="text-h5 font-medium text-foreground mb-3">Demo</h3>
        <ex.ButtonDemo />
      </section>

      <section>
        <h2 id="button-group" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Button Group</h2>

        <h3 className="text-h5 font-medium text-foreground mb-3">Composition</h3>
        <div className="mb-8">
          <ex.ButtonGroupDemo />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Separator and text</h3>
        <div className="mb-8">
          <ex.ButtonGroupSeparator />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Orientation and size</h3>
        <div className="mb-8">
          <ex.ButtonGroupOrientation />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">In context · soft</h3>
        <div className="mb-8">
          <ex.ButtonGroupSoft />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Variants</h3>
        <div className="mb-8">
          <ex.ButtonGroupVariants />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">With an input</h3>
        <ex.ButtonGroupInput />

        <h3 id="pill-groups" className="text-h5 font-medium text-foreground mt-8 mb-3 scroll-mt-20">
          Pill groups
        </h3>
        <div className="mb-8">
          <ex.ButtonGroupPill />
        </div>

        <h3 className="text-h5 font-medium text-foreground mt-8 mb-3">With an input · soft buttons</h3>
        <ex.ButtonGroupInputSoft />
      </section>

      <section>
        <h2 id="input" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Input</h2>

        <h3 className="text-h5 font-medium text-foreground mb-3">Sizes · same heights as Button</h3>
        <div className="mb-8">
          <ex.InputSizes />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Pill · same as the pill Button</h3>
        <div className="mb-8">
          <ex.InputPill />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">States · hover and click the first one</h3>
        <div className="mb-8">
          <ex.InputStates />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Field</h3>
        <div className="mb-8">
          <ex.FieldDemo />
          <ex.FieldValidation />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Icons and add-ons</h3>
        <div className="mb-8">
          <ex.InputAddons />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Web form fields</h3>
        <div className="mb-8">
          <ex.InputForm />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">File · pick, drag over, remove</h3>
        <div className="mb-8">
          <ex.InputFile />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Input Group</h3>
        <div className="mb-8 flex flex-col gap-6">
          <ex.InputGroupAddons />
          <ex.InputGroupSizes />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Textarea</h3>
        <div className="flex flex-col gap-6">
          <ex.TextareaDemo />
          <ex.TextareaStates />
          <ex.TextareaRows />
        </div>
      </section>

      <section>
        <h2 id="badge" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Badge</h2>

        <div className="mb-8">
          <ex.BadgeTones />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Sizes, shape and count</h3>
        <ex.BadgeSizes />

        <h3 className="text-h5 font-medium text-foreground mt-8 mb-3">Icons and long labels</h3>
        <ex.BadgeIcons />
          <ex.BadgeLink />
      </section>

      <section>
        <h2 id="avatar" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Avatar</h2>

        <div className="mb-8">
          <ex.AvatarSizes />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Fallback · a broken photo ends in initials</h3>
        <div className="mb-8">
          <ex.AvatarFallback />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Status · the words are read with the name</h3>
        <div className="mb-8">
          <ex.AvatarStatus />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Notification · the dot at the top</h3>
        <div className="mb-8">
          <ex.AvatarNotification />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">A real photo · top notification and bottom presence</h3>
        <div className="mb-8">
          <ex.AvatarPhoto />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Group</h3>
        <div className="mb-8">
          <ex.AvatarGroup />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">In context · the name is printed, so the avatar is hidden</h3>
        <ex.AvatarList />
      </section>

      <section>
        <h2 id="card" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Card</h2>
        <div className="flex flex-wrap items-start gap-8">
          <ex.CardDemo />
          <ex.CardSmall />
          <ex.CardImage />
          <ex.CardFooter />
          <ex.CardDivider />
          <ex.CardImageEnd />
        </div>
      </section>

      <section>
        <h2 id="calendar" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Calendar</h2>
        <div className="flex flex-wrap items-start gap-8">
          <ex.CalendarDemo />
          <ex.CalendarRange />
          <ex.CalendarDisabled />
          <ex.CalendarOutsideDays />
          <ex.CalendarRtl />
          <ex.CalendarDropdown />
          <ex.CalendarWeekNumbers />
          <ex.CalendarCard />
        </div>
      </section>

      <section>
        <h2 id="segmented-control" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Segmented Control</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.SegmentedControlSizes />
          <ex.SegmentedControlFullWidth />
          <ex.SegmentedControlIcons />
          <ex.SegmentedControlDisabled />
          <ex.SegmentedControlRtl />
          <ex.SegmentedControlDemo />
        </div>
      </section>

      <section>
        <h2 id="tabs" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Tabs</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.TabsDemo />
          <ex.TabsSizes />
          <ex.TabsFullWidth />
          <ex.TabsLine />
          <ex.TabsVertical />
          <ex.TabsOverflow />
          <ex.TabsIcons />
          <ex.TabsDisabled />
          <ex.TabsRtl />
        </div>
      </section>

      <section>
        <h2 id="checkbox" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Checkbox</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.CheckboxDemo />
          <ex.CheckboxGroup />
          <ex.CheckboxInvalid />
          <ex.CheckboxDisabled />
          <ex.CheckboxReadOnly />
          <ex.FieldHorizontal />
        </div>
      </section>

      <section>
        <h2 id="dropdown-menu" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Dropdown Menu</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.DropdownMenuDemo />
          <ex.DropdownMenuCheckboxes />
          <ex.DropdownMenuDisabled />
          <ex.DropdownMenuLinks />
          <ex.DropdownMenuToolbar />
        </div>
      </section>

      <section>
        <h2 id="combobox" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Combobox</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.ComboboxDemo />
          <ex.ComboboxMultiple />
          <ex.ComboboxGroups />
          <ex.ComboboxInvalid />
          <ex.ComboboxDisabled />
          <ex.ComboboxReadOnly />
          <ex.ComboboxSizes />
          <ex.ComboboxAutoHighlight />
          <ex.ComboboxFieldButtons />
        </div>
      </section>

      <section>
        <h2 id="context-menu" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Context Menu</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.ContextMenuDemo />
          <ex.ContextMenuList />
        </div>
      </section>

      <section>
        <h2 id="dialog" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Dialog</h2>
        <div className="flex w-full flex-wrap items-start gap-4">
          <ex.DialogDemo />
          <ex.DialogScrollable />
          <ex.DialogConfirmClose />
          <ex.DialogNoCloseButton />
          <ex.DialogDetachedTriggers />
          <ex.DialogRtl />
          <ex.DialogOutsideScroll />
          <ex.DialogOutsideClose />
          <ex.DialogFocus />
          <ex.DialogNonModal />
          <ex.DialogLoading />
          <ex.DialogTabs />
        </div>
      </section>

      <section>
        <h2 id="alert-dialog" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Alert Dialog</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.AlertDialogDemo />
          <ex.AlertDialogMedia />
          <ex.AlertDialogSmall />
          <ex.AlertDialogFromMenu />
          <ex.AlertDialogAsync />
        </div>
      </section>

      <section>
        <h2 id="breadcrumb" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Breadcrumb</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.BreadcrumbDemo />
          <ex.BreadcrumbEllipsis />
          <ex.BreadcrumbIcons />
          <ex.BreadcrumbSeparator />
          <ex.BreadcrumbLink />
          <ex.BreadcrumbLong />
          <ex.BreadcrumbRtl />
          <ex.BreadcrumbTruncate />
        </div>
      </section>

      <section>
        <h2 id="pagination" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Pagination</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.PaginationDemo />
          <ex.PaginationLinks />
          <ex.PaginationMany />
          <ex.PaginationSizes />
          <ex.PaginationSummary />
          <ex.PaginationParts />
          <ex.PaginationRouter />
          <ex.PaginationRtl />
          <ex.PaginationCompact />
        </div>
      </section>

      <section>
        <h2 id="navigation-menu" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Navigation Menu</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.NavigationMenuDemo />
          <ex.NavigationMenuIcons />
          <ex.NavigationMenuRouter />
          <ex.NavigationMenuSizes />
          <ex.NavigationMenuVertical />
          <ex.NavigationMenuRtl />
          <ex.NavigationMenuNested />
          <ex.NavigationMenuInline />
          <ex.NavigationMenuDisabled />
          <ex.NavigationMenuPhone />
        </div>
      </section>

      <section>
        <h2 id="alert" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Alert</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.AlertDemo />
          <ex.AlertTones />
          <ex.AlertSubtle />
          <ex.AlertSubtleAction />
          <ex.AlertActionExample />
          <ex.AlertCloseExample />
          <ex.AlertList />
          <ex.AlertNarrow />
          <ex.AlertLink />
          <ex.AlertIcon />
          <ex.AlertRtl />
        </div>
      </section>

      <section>
        <h2 id="progress" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Progress</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.ProgressDemo />
          <ex.ProgressTones />
          <ex.ProgressUpload />
          <ex.ProgressIndeterminate />
          <ex.ProgressFormat />
          <ex.ProgressBarOnly />
          <ex.ProgressRtl />
        </div>
      </section>

      <section>
        <h2 id="slider" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Slider</h2>
        <div className="flex w-full flex-col items-start gap-10">
          <ex.SliderDemo />
          <ex.SliderRange />
          <ex.SliderMarks />
          <ex.SliderMarkLabels />
          <ex.SliderProgress />
          <ex.SliderField />
          <ex.SliderVertical />
          <ex.SliderRtl />
        </div>
      </section>

      <section>
        <h2 id="toast" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Toast</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.ToastDemo />
          <ex.ToastTypes />
          <ex.ToastPromise />
          <ex.ToastStay />
          <ex.ToastOnce />
          <ex.ToastPosition />
        </div>
      </section>

      <section>
        <h2 id="native-select" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Native Select</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.NativeSelectDemo />
          <ex.NativeSelectVariants />
          <ex.NativeSelectSizes />
          <ex.NativeSelectGroups />
          <ex.NativeSelectGroup />
          <ex.NativeSelectInvalid />
          <ex.NativeSelectDisabled />
        </div>
      </section>

      <section>
        <h2 id="radio-group" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Radio Group</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.RadioGroupDemo />
          <ex.RadioGroupDescriptions />
          <ex.RadioGroupHorizontal />
          <ex.RadioGroupInvalid />
          <ex.RadioGroupDisabled />
          <ex.RadioGroupReadOnly />
          <ex.LabelDemo />
          <ex.LabelCheckbox />
        </div>
      </section>

      <section>
        <h2 id="select" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Select</h2>
        <div className="flex w-full flex-col items-start gap-8">
          <ex.SelectDemo />
          <ex.SelectVariants />
          <ex.SelectSizes />
          <ex.SelectGroups />
          <ex.SelectScrollable />
          <ex.SelectMultiple />
          <ex.SelectInvalid />
          <ex.SelectDisabled />
          <ex.SelectGroup />
          <ex.SelectBelow />
          <ex.SelectObjects />
          <ex.SelectReadOnly />
        </div>
      </section>

      <section>
        <h2 id="switch" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Switch</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.SwitchDemo />
          <ex.SwitchSettings />
          <ex.SwitchControlled />
          <ex.SwitchSizes />
          <ex.SwitchInvalid />
          <ex.SwitchDisabled />
          <ex.SwitchReadOnly />
        </div>
      </section>

      <section>
        <h2 id="toggle" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Toggle</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.ToggleDemo />
          <ex.ToggleOutline />
          <ex.ToggleSizes />
          <ex.ToggleItemState />
          <ex.ToggleDisabled />
        </div>
      </section>

      <section>
        <h2 id="toggle-group" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Toggle Group</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.ToggleGroupDemo />
          <ex.ToggleGroupSingle />
          <ex.ToggleGroupOutline />
          <ex.ToggleGroupSizes />
          <ex.ToggleGroupItemState />
          <ex.ToggleGroupDisabled />
        </div>
      </section>

      <section>
        <h2 id="toolbar" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Toolbar</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.ToolbarDemo />
          <ex.ToolbarVariants />
          <ex.ToolbarVertical />
          <ex.ToolbarDisabled />
        </div>
      </section>

      <section>
        <h2 id="accordion" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Accordion</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.AccordionDemo />
          <ex.AccordionMultiple />
          <ex.AccordionDisabled />
          <ex.AccordionBorders />
          <ex.AccordionCard />
          <ex.AccordionRtl />
          <ex.AccordionFind />
        </div>
      </section>

      <section>
        <h2 id="popover" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Popover</h2>
        <div className="flex flex-wrap items-start gap-8">
          <ex.PopoverDemo />
          <ex.PopoverActions />
          <ex.PopoverAlign />
          <ex.PopoverSide />
          <ex.PopoverRtl />
        </div>
      </section>

      <section>
        <h2 id="tooltip" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Tooltip</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.TooltipDemo />
          <ex.TooltipSides />
          <ex.TooltipDisabled />
        </div>
      </section>

      <section>
        <h2 id="date-input" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Date Input</h2>

        <h3 className="text-h5 font-medium text-foreground mb-3">In a field</h3>
        <div className="mb-8">
          <ex.DateInputDemo />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Sizes and pill</h3>
        <div className="mb-8">
          <ex.DateInputSizes />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">With a time</h3>
        <div className="mb-8">
          <ex.DateInputTime />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Locales</h3>
        <div className="mb-8">
          <ex.DateInputLocale />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Min and max</h3>
        <div className="mb-8">
          <ex.DateInputRange />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Unavailable dates</h3>
        <div className="mb-8">
          <ex.DateInputUnavailable />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Invalid, read-only, disabled</h3>
        <div className="mb-8">
          <ex.DateInputStates />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">In a form</h3>
        <div className="mb-8">
          <ex.DateInputForm />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Controlled</h3>
        <div className="mb-8">
          <ex.DateInputControlled />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Right to left</h3>
        <div className="mb-8">
          <ex.DateInputRtl />
        </div>
      </section>

      <section>
        <h2 id="date-picker" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Date Picker</h2>

        <h3 className="text-h5 font-medium text-foreground mb-3">In a field</h3>
        <div className="mb-8">
          <ex.DatePickerDemo />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Sizes and pill</h3>
        <div className="mb-8">
          <ex.DatePickerSizes />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Min, max and unavailable days</h3>
        <div className="mb-8">
          <ex.DatePickerRange />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Date of birth</h3>
        <div className="mb-8">
          <ex.DatePickerDropdown />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">With a time</h3>
        <div className="mb-8">
          <ex.DatePickerTime />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">A range of dates</h3>
        <div className="mb-8">
          <ex.DatePickerDateRange />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">A range in a form</h3>
        <div className="mb-8">
          <ex.DatePickerDateRangeForm />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Presets and a clear button</h3>
        <div className="mb-8">
          <ex.DatePickerPresets />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Controlled</h3>
        <div className="mb-8">
          <ex.DatePickerControlled />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">In a form</h3>
        <div className="mb-8">
          <ex.DatePickerForm />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Invalid, read-only, disabled</h3>
        <div className="mb-8">
          <ex.DatePickerStates />
        </div>

        <h3 className="text-h5 font-medium text-foreground mb-3">Right to left</h3>
        <div className="mb-8">
          <ex.DatePickerRtl />
        </div>
      </section>

      <section>
        <h2 id="separator" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Separator</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.SeparatorDemo />
          <ex.SeparatorVertical />
          <ex.SeparatorMenu />
          <ex.SeparatorList />
          <ex.SeparatorRtl />
        </div>
      </section>

      <section>
        <h2 id="skeleton" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Skeleton</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.SkeletonDemo />
          <ex.SkeletonText />
          <ex.SkeletonCard />
          <ex.SkeletonForm />
          <ex.SkeletonTable />
          <ex.SkeletonLoaded />
          <ex.SkeletonRtl />
        </div>
      </section>

      <section>
        <h2 id="spinner" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Spinner</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.SpinnerDemo />
          <ex.SpinnerAlone />
          <ex.SpinnerSize />
          <ex.SpinnerColor />
          <ex.SpinnerButton />
          <ex.SpinnerBadge />
          <ex.SpinnerInputGroup />
          <ex.SpinnerRtl />
        </div>
      </section>

      <section>
        <h2 id="kbd" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Kbd</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.KbdDemo />
          <ex.KbdGroup />
          <ex.KbdIcons />
          <ex.KbdPlain />
          <ex.KbdButton />
          <ex.KbdTooltip />
          <ex.KbdInputGroup />
          <ex.KbdRtl />
        </div>
      </section>

      <section>
        <h2 id="aspect-ratio" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Aspect Ratio</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.AspectRatioDemo />
          <ex.AspectRatioSquare />
          <ex.AspectRatioPortrait />
          <ex.AspectRatioGrid />
          <ex.AspectRatioContent />
          <ex.AspectRatioRtl />
        </div>
      </section>

      <section>
        <h2 id="empty" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Empty</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.EmptyDemo />
          <ex.EmptyOutline />
          <ex.EmptyBackground />
          <ex.EmptyAvatar />
          <ex.EmptyAvatarGroup />
          <ex.EmptyInputGroup />
          <ex.EmptyLoading />
          <ex.EmptyRtl />
        </div>
      </section>

      <section>
        <h2 id="item" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Item</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.ItemDemo />
          <ex.ItemVariant />
          <ex.ItemSize />
          <ex.ItemIcon />
          <ex.ItemAvatar />
          <ex.ItemImage />
          <ex.ItemGroup />
          <ex.ItemHeader />
          <ex.ItemLink />
          <ex.ItemDropdown />
          <ex.ItemRtl />
        </div>
      </section>

      <section>
        <h2 id="collapsible" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Collapsible</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.CollapsibleDemo />
          <ex.CollapsibleBasic />
          <ex.CollapsibleControlled />
          <ex.CollapsibleSettings />
          <ex.CollapsibleFileTree />
          <ex.CollapsibleDisabled />
          <ex.CollapsibleFind />
          <ex.CollapsibleRtl />
        </div>
      </section>

      <section>
        <h2 id="drawer" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Drawer</h2>
        <div className="flex flex-wrap items-start gap-3">
          <ex.DrawerDemo />
          <ex.DrawerSides />
          <ex.DrawerSwipeHandle />
          <ex.DrawerScroll />
          <ex.DrawerNested />
          <ex.DrawerNonModal />
          <ex.DrawerSnapPoints />
          <ex.DrawerDialog />
          <ex.DrawerRtl />
        </div>
      </section>

      <section>
        <h2 id="sheet" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Sheet</h2>
        <div className="flex flex-wrap items-start gap-3">
          <ex.SheetDemo />
          <ex.SheetSide />
          <ex.SheetNoCloseButton />
          <ex.SheetScroll />
          <ex.SheetRtl />
        </div>
      </section>

      <section>
        <h2 id="scroll-area" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Scroll Area</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.ScrollAreaDemo />
          <ex.ScrollAreaHorizontal />
          <ex.ScrollAreaBoth />
          <ex.ScrollAreaFade />
          <ex.ScrollAreaRtl />
        </div>
      </section>

      <section>
        <h2 id="number-field" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Number Field</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.NumberFieldDemo />
          <ex.NumberFieldFormat />
          <ex.NumberFieldStep />
          <ex.NumberFieldSizes />
          <ex.NumberFieldEnd />
          <ex.NumberFieldScrub />
          <ex.NumberFieldStates />
          <ex.NumberFieldRtl />
        </div>
      </section>

      <section>
        <h2 id="meter" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Meter</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.MeterDemo />
          <ex.MeterFormat />
          <ex.MeterTones />
          <ex.MeterBarOnly />
          <ex.MeterCard />
          <ex.MeterRtl />
        </div>
      </section>

      <section>
        <h2 id="input-otp" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Input OTP</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.InputOtpDemo />
          <ex.InputOtpFourDigits />
          <ex.InputOtpAlphanumeric />
          <ex.InputOtpControlled />
          <ex.InputOtpStates />
          <ex.InputOtpSizes />
          <ex.InputOtpForm />
          <ex.InputOtpRtl />
        </div>
      </section>

      <section>
        <h2 id="hover-card" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Hover Card</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.HoverCardDemo />
          <ex.HoverCardText />
          <ex.HoverCardSides />
          <ex.HoverCardDelay />
          <ex.HoverCardRtl />
        </div>
      </section>

      <section>
        <h2 id="menubar" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Menubar</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.MenubarDemo />
          <ex.MenubarCheckbox />
          <ex.MenubarRadio />
          <ex.MenubarIcons />
          <ex.MenubarRtl />
        </div>
      </section>

      <section>
        <h2 id="autocomplete" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Autocomplete</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.AutocompleteDemo />
          <ex.AutocompleteInline />
          <ex.AutocompleteGroups />
          <ex.AutocompleteAsync />
          <ex.AutocompleteIcon />
          <ex.AutocompleteStates />
          <ex.AutocompleteRtl />
        </div>
      </section>

      <section>
        <h2 id="table" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Table</h2>
        <div className="flex w-full flex-col gap-10">
          <ex.TableDemo />
          <ex.TableFooter />
          <ex.TableSort />
          <ex.TableSelection />
          <ex.TableActions />
          <ex.TableScroll />
          <ex.TableRtl />
        </div>
      </section>

      <section>
        <h2 id="command" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Command</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.CommandDemo />
          <ex.CommandDialog />
          <ex.CommandChecked />
          <ex.CommandRtl />
        </div>
      </section>

      <section>
        <h2 id="sidebar" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Sidebar</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.SidebarDemo />
          <ex.SidebarOffcanvas />
          <ex.SidebarIcon />
          <ex.SidebarFloating />
          <ex.SidebarInset />
          <ex.SidebarRight />
          <ex.SidebarStatic />
          <ex.SidebarHeaderFooter />
          <ex.SidebarActions />
          <ex.SidebarSubmenu />
          <ex.SidebarSkeleton />
          <ex.SidebarControlled />
          <ex.SidebarDisabled />
          <ex.SidebarRtl />
        </div>
      </section>

      <section>
        <h2 id="code-block" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Code Block</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.CodeBlockDemo />
          <ex.CodeBlockBasic />
          <ex.CodeBlockHeader />
          <ex.CodeBlockActions />
          <ex.CodeBlockFloatingActions />
          <ex.CodeBlockLineNumbers />
          <ex.CodeBlockStartLine />
          <ex.CodeBlockWrap />
          <ex.CodeBlockHighlightedLines />
          <ex.CodeBlockDiff />
          <ex.CodeBlockHeight />
          <ex.CodeBlockShowMore />
          <ex.CodeBlockSize />
          <ex.CodeBlockDestructive />
          <ex.CodeBlockTabs />
          <ex.CodeBlockHighlighting />
          <ex.CodeBlockRtl />
        </div>
      </section>

      <section>
        <h2 id="resizable" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Resizable</h2>
        <div className="flex flex-col items-stretch gap-8">
          <ex.ResizableDemo />
          <ex.ResizableVertical />
          <ex.ResizableHandle />
          <ex.ResizableSizes />
          <ex.ResizableCollapsible />
          <ex.ResizableDisabled />
          <ex.ResizableRtl />
        </div>
      </section>

      <section>
        <h2 id="tree" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Tree</h2>
        <div className="flex flex-col items-stretch gap-8">
          <ex.TreeDemo />
          <ex.TreeBasic />
          <ex.TreeControlled />
          <ex.TreeLinks />
          <ex.TreeDisabled />
          <ex.TreeRtl />
        </div>
      </section>

      <section>
        <h2 id="rating" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Rating</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.RatingDemo />
          <ex.RatingSizes />
          <ex.RatingHalf />
          <ex.RatingMax />
          <ex.RatingIcon />
          <ex.RatingReadOnly />
          <ex.RatingDeselectable />
          <ex.RatingDisabled />
          <ex.RatingForm />
          <ex.RatingRtl />
        </div>
      </section>

      <section>
        <h2 id="timeline" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Timeline</h2>
        <div className="flex flex-col items-stretch gap-8">
          <ex.TimelineDemo />
          <ex.TimelineStatus />
          <ex.TimelineIcons />
          <ex.TimelineHorizontal />
          <ex.TimelineHeadings />
          <ex.TimelineRtl />
        </div>
      </section>

      <section>
        <h2 id="listbox" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Listbox</h2>
        <div className="flex flex-col items-stretch gap-8">
          <ex.ListboxDemo />
          <ex.ListboxMultiple />
          <ex.ListboxGroups />
          <ex.ListboxIcons />
          <ex.ListboxScroll />
          <ex.ListboxDisabled />
          <ex.ListboxForm />
          <ex.ListboxRtl />
        </div>
      </section>

      <section>
        <h2 id="token-input" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Token Input</h2>
        <div className="flex flex-col items-stretch gap-8">
          <ex.TokenInputDemo />
          <ex.TokenInputSizes />
          <ex.TokenInputValidate />
          <ex.TokenInputMax />
          <ex.TokenInputDisabled />
          <ex.TokenInputForm />
          <ex.TokenInputRtl />
        </div>
      </section>

      <section>
        <h2 id="color-picker" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Color Picker</h2>
        <div className="flex flex-col items-start gap-8">
          <ex.ColorPickerDemo />
          <ex.ColorPickerAlpha />
          <ex.ColorPickerPresets />
          <ex.ColorPickerPopover />
          <ex.ColorPickerDisabled />
          <ex.ColorPickerForm />
          <ex.ColorPickerRtl />
        </div>
      </section>

      <section>
        <h2 id="image-cropper" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Image Cropper</h2>
        <div className="flex flex-col items-stretch gap-8">
          <ex.ImageCropperDemo />
          <ex.ImageCropperAspectRatio />
          <ex.ImageCropperHandles />
          <ex.ImageCropperResult />
          <ex.ImageCropperDisabled />
          <ex.ImageCropperRtl />
        </div>
      </section>

      <section>
        <h2 id="carousel" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Carousel</h2>
        <div className="flex flex-col items-stretch gap-8">
          <ex.CarouselDemo />
          <ex.CarouselSize />
          <ex.CarouselSpacing />
          <ex.CarouselOrientation />
          <ex.CarouselIndicators />
          <ex.CarouselLoop />
          <ex.CarouselApi />
          <ex.CarouselAutoplay />
          <ex.CarouselRtl />
        </div>
      </section>

      <section>
        <h2 id="chart" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Chart</h2>
        <WhenNear>
          <ex.ChartDemo />
          <ex.ChartRtl />
        </WhenNear>
      </section>

      <section>
        <h2 id="area-chart" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Area Chart</h2>
        <WhenNear>
          <ex.AreaChartDemo />
          <ex.AreaChartPercent />
          <ex.AreaChartRtl />
          <ex.AreaChartStacked />
        </WhenNear>
      </section>

      <section>
        <h2 id="bar-chart" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Bar Chart</h2>
        <WhenNear>
          <ex.BarChartDemo />
          <ex.BarChartCompact />
          <ex.BarChartLines />
          <ex.BarChartNegative />
          <ex.BarChartPercent />
          <ex.BarChartRtl />
          <ex.BarChartStacked />
          <ex.BarChartValueAxis />
          <ex.BarChartVertical />
        </WhenNear>
      </section>

      <section>
        <h2 id="bar-list" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Bar List</h2>
        <WhenNear>
          <ex.BarListDemo />
          <ex.BarListLinks />
          <ex.BarListOrder />
          <ex.BarListRtl />
        </WhenNear>
      </section>

      <section>
        <h2 id="donut-chart" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Donut Chart</h2>
        <WhenNear>
          <ex.DonutChartDemo />
          <ex.DonutChartColors />
          <ex.DonutChartLegend />
          <ex.DonutChartSize />
          <ex.DonutChartRtl />
        </WhenNear>
      </section>

      <section>
        <h2 id="line-chart" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Line Chart</h2>
        <WhenNear>
          <ex.LineChartDemo />
          <ex.LineChartCompact />
          <ex.LineChartGaps />
          <ex.LineChartLegend />
          <ex.LineChartRtl />
          <ex.LineChartValueAxis />
        </WhenNear>
      </section>

      <section>
        <h2 id="sparkline" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Sparkline</h2>
        <WhenNear>
          <ex.SparklineDemo />
          <ex.SparklineGaps />
          <ex.SparklineRtl />
          <ex.SparklineTable />
        </WhenNear>
      </section>

      <section>
        <h2 id="radar-chart" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Radar Chart</h2>
        <WhenNear>
          <ex.RadarChartDemo />
          <ex.RadarChartLegend />
          <ex.RadarChartLines />
          <ex.RadarChartRtl />
        </WhenNear>
      </section>

      <section>
        <h2 id="scatter-chart" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Scatter Chart</h2>
        <WhenNear>
          <ex.ScatterChartDemo />
          <ex.ScatterChartGroups />
          <ex.ScatterChartLegend />
          <ex.ScatterChartRtl />
        </WhenNear>
      </section>

      <section>
        <h2 id="theming" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Theming</h2>
        <ex.ThemingDarkSection />
      </section>

      <section>
        <h2 id="colors" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Colors</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {colorPairs.map((pair) => (
            <div
              key={pair.name}
              className={`${pair.bg} ${pair.fg} flex h-24 flex-col justify-end rounded-xl p-3 inset-ring inset-ring-hairline`}
            >
              <span className="text-label">{pair.name}</span>
              <span className="text-caption">Aa text</span>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-5 gap-3">
          {charts.map((chart) => (
            <div key={chart} className="text-center text-caption text-muted-foreground">
              <div className={`${chart} mb-2 h-12 rounded-xl inset-ring inset-ring-hairline`} />
              {chart.replace("bg-", "")}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 id="surfaces" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Surfaces</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border bg-background p-4 text-body-sm">
            background / border
          </div>
          <div className="rounded-xl border border-input bg-background p-4 text-body-sm">
            input border
          </div>
          <div className="rounded-xl border bg-background p-4">
            <Button variant="outline">ring — press Tab to focus</Button>
          </div>
        </div>
      </section>

      <section>
        <h2 id="radius" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">Radius</h2>
        <div className="flex flex-wrap gap-4">
          {radii.map((radius) => (
            <div key={radius} className="text-center text-caption text-muted-foreground">
              <div className={`${radius} mb-2 size-20 bg-secondary inset-ring inset-ring-hairline`} />
              {radius}
            </div>
          ))}
        </div>
      </section>
    </DocsPage>
  );
}
