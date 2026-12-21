// Every prop a component takes shows up in at least one of its docs examples, as
// Vercel UI SDK's tests/docs/props.spec.ts: an option nobody can see used is an
// option nobody finds. Base UI's props come from its API tables
// (tests/reference/base-ui/<name>.md, a copy of their types.md), ours are listed here.
// A prop left out says why.
import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

type Coverage = {
  /** Base UI's types.md this component is built on, when its name differs ("menu" for dropdown-menu). */
  source?: string
  /** Base UI's parts this component exposes, as named in types.md ("Root", "Item"…); none for one not on Base UI (Label). */
  parts: string[]
  /** More of Base UI's types.md files and their parts, for a component built on several (Checkbox and CheckboxGroup). */
  also?: { source: string; parts: string[] }[]
  /** Props of our own, beside Base UI's. */
  own: string[]
  /** Props no example needs to show, each with the reason. */
  skip: Record<string, string>
  /** Props that need an example the docs do not have yet. Listed exactly, so adding one fails until it leaves here. */
  owed?: string[]
}

const everywhere: Record<string, string> = {
  className: "every example styles something; not a feature to show",
  style: "the same as className",
}

/** The props of a menu no example needs to show: Dropdown Menu's, and Menubar's menus are the same parts. */
const menuSkips: Record<string, string> = {
  defaultOpen: "a menu open as the page loads would cover the page's other examples",
  onOpenChange: "wiring for code, with open; nothing visible differs from a click",
  onOpenChangeComplete: "the same as onOpenChange, after the fade",
  highlightItemOnHover: "turns off the pointer's highlight; the default is the design",
  actionsRef: "imperative wiring for code",
  closeParentOnEsc: "Escape in a submenu closes only the submenu, as the WAI-ARIA pattern wants; nothing to recommend",
  handle: "one menu opened from many triggers; Dialog's page shows handles and the API table names it",
  payload: "the same as handle",
  triggerId: "the same as handle",
  defaultTriggerId: "the same as handle",
  loopFocus: "Base UI's default (the arrows wrap) is kept",
  modal: "on by default, as Base UI and shadcn; nothing a still example shows",
  onItemHighlighted: "wiring for code",
  orientation: "a menu is vertical; a horizontal one is a Menubar, not built",
  children: "every example has children; not a feature to show",
  "value\\*": "every radio item has one (value=\"compact\"); the table's name carries a mark for required",
  nativeButton: "only for a render that is not a button; ours always is",
  openOnHover: "a menu that opens on hover is navigation, Navigation Menu's job; a dropdown opens on a click",
  delay: "the same as openOnHover; a submenu's hover delay is Base UI's",
  closeDelay: "the same as delay",
  container: "where the portal mounts; the body, wiring",
  keepMounted: "nothing visible changes; the menu mounts when it opens",
  finalFocus: "focus returns to the trigger, as the WAI-ARIA pattern wants",
  onClick: "a handler on an item; wiring, the action an app runs",
  closeOnClick: "the defaults are the design: an item closes the menu, a checkbox or radio item keeps it open",
  defaultValue: "the example keeps the radio group's value in state (value, onValueChange); defaultValue is the same without state",
  defaultChecked: "the same as defaultValue, for checkbox items",
  side: "a menu opens below its trigger, a submenu beside its row: the design; Popover's page shows placement",
  sideOffset: "the same as side; 6 is the design",
  alignOffset: "the same as side",
  collisionPadding: "how close to the screen's edge the menu may go; 8 is the design",
}

const components: Record<string, Coverage> = {
  calendar: {
    parts: [],
    own: ["buttonVariant", "showOutsideDays", "captionLayout", "mode", "selected", "onSelect", "disabled", "numberOfMonths", "fixedWeeks", "showWeekNumber", "startMonth", "endMonth", "locale", "dir", "timeZone", "navLayout"],
    skip: {
      buttonVariant: "shadcn's: the arrows' Button variant, ghost by default; named in the API table",
      dir: "follows Base UI's DirectionProvider (the RTL example); the prop only overrides it (tested)",
      timeZone: "wiring for code; UTC until hydrated, then the visitor's (tested)",
      navLayout: "react-day-picker's arrow placement; the default is ours, after is mirrored (tested)",
    },
  },
  "date-picker": {
    parts: [],
    own: ["value", "defaultValue", "onValueChange", "open", "defaultOpen", "onOpenChange", "closeOnSelect", "calendar", "messages", "granularity", "min", "max", "unavailable", "locale", "disabled", "readOnly", "required", "name", "size", "shape", "startName", "endName", "minDays", "maxDays", "clearable", "presets", "error"],
    skip: {
      error: "a problem only the app can find (nights already taken), with nothing to trigger it in an example; named in the API table (tested)",
      open: "wiring for code: the calendar held open from outside; named in the Controlled text (tested)",
      defaultOpen: "a calendar open as the page loads would cover the example beside it; named in the API table (tested through open)",
      onOpenChange: "the same as open",
      closeOnSelect: "a calendar that stays open after a pick, for a page that confirms with its own button; named in the Controlled text (tested)",
    },
  },
  "date-input": {
    parts: [],
    own: ["value", "defaultValue", "onValueChange", "granularity", "hourCycle", "min", "max", "unavailable", "locale", "disabled", "readOnly", "required", "name", "form", "messages", "size", "shape", "trailing", "error", "onProblemChange", "nested"],
    skip: {
      trailing: "the slot Date Picker fills with its calendar button; a page uses Date Picker (tested there)",
      error: "shown on Date Picker's page, where a range sets it; here it is wiring for code (tested)",
      onProblemChange: "wiring for code that draws two dates as one field, as DateRangePicker does (tested there)",
      nested: "the same: a second date inside another's trailing, as DateRangePicker's end (tested there)",
      form: "wiring for code: the id of a form elsewhere on the page; named in the API table",
      messages: "words to translate (two errors and a reader's word for an empty part), nothing to see in English; named in the API table (tested)",
    },
  },
  progress: {
    parts: ["Root", "Value", "Label", "Track", "Indicator"],
    own: ["tone"],
    skip: {
      "value\\*": "every example has one; the table's name carries a mark for required",
      "aria-valuetext": "fixed words for a screen reader; the format example shows getAriaValueText, which writes them from the value (both tested)",
      min: "the range's start, named in the docs text with max (tested); every example starts at 0",
      format: "Intl options for the value, named in the docs text (tested with megabytes); the format example writes its own words instead",
      render: "the bar is always a div",
      children: "ProgressValue's function child, shown in the format example as JSX children",
    },
  },
  card: {
    parts: [],
    own: ["size", "render"],
    skip: {},
  },
  badge: {
    parts: [],
    own: ["tone", "emphasis", "size", "shape", "variant", "render"],
    skip: {
      variant: "shadcn's names, so pasted code keeps its look; the API table maps them, and the examples use tone and emphasis",
    },
  },
  avatar: {
    parts: ["Root", "Image", "Fallback"],
    own: ["size", "shape", "name", "tone", "label", "position"],
    skip: {
      render: "the avatar is always a span; a link around it is shown in the group example",
      onLoadingStatusChange: "wiring for code: tells the app when the photo loads or fails",
      keepMounted: "always on: the image stays mounted so a lazy photo can load (tested)",
      delay: "replaced by a CSS wait that applies only while a photo loads (tested); initials show at once",
    },
  },
  alert: {
    parts: [],
    own: ["tone", "variant", "emphasis", "layout", "icon", "toneLabel", "role", "open", "defaultOpen", "onOpenChange", "finalFocus", "render"],
    skip: {
      role: "overrides the role each tone sets; the default (alert or status by tone) is what every example shows, and the override is tested",
      defaultOpen: "starting closed shows nothing; tested",
      finalFocus: "where focus goes after the ×, nothing to see; tested",
    },
  },
  pagination: {
    parts: [],
    own: ["page", "defaultPage", "total", "siblings", "onPageChange", "href", "renderLink", "size", "compact", "isActive", "disabled", "previousLabel", "nextLabel", "previousText", "nextText", "getPageLabel", "render"],
    skip: {
      render: "a part's router link; the drawn row's renderLink shows the same in the Router example",
    },
  },
  breadcrumb: {
    parts: [],
    own: ["render"],
    skip: {},
  },
  tabs: {
    parts: ["Root", "List", "Tab", "Panel"],
    own: ["size", "shape", "variant"],
    skip: {
      onValueChange: "wiring for code, with value; the examples start from defaultValue",
      activateOnFocus: "keyboard wiring with nothing to see; on by default, as the WAI-ARIA APG recommends for panels shown at once (tested off)",
      loopFocus: "keyboard wiring with nothing to see; the arrows wrap by default (tested off)",
      "value\\*": "every tab and panel has one; the table's name carries a mark for required",
      nativeButton: "a tab is always a button",
      keepMounted: "nothing to see: a hidden panel stays hidden (tested); a popup's Tabs keep every panel mounted on their own",
    },
  },
  "segmented-control": {
    source: "radio-group",
    parts: ["RadioGroup"],
    also: [{ source: "radio", parts: ["Root"] }],
    own: ["size", "shape"],
    skip: {
      onValueChange: "wiring for code, with value; the examples start from defaultValue",
      name: "the hidden input's name for a form; wiring",
      form: "ties the hidden input to a form elsewhere on the page; wiring",
      inputRef: "wiring for code: the hidden input",
      required: "always met: a segmented control is never empty",
      readOnly: "nothing to see: it looks as it does at rest (tested, every item keeps its value)",
      "value\\*": "every item has one; the table's name carries a mark for required",
      nativeButton: "the item is always a span; nothing to render",
    },
  },
  toolbar: {
    parts: ["Root", "Group", "Separator", "Button", "Link"],
    own: ["variant", "size"],
    skip: {
      loopFocus: "keyboard wiring with nothing to see; the arrows wrap by default, as the WAI-ARIA toolbar allows",
      focusableWhenDisabled: "always on: a disabled item stays in the arrow order so a tooltip can say why",
      nativeButton: "a toolbar button is always a button",
    },
  },
  "toggle-group": {
    parts: ["ToggleGroup"],
    also: [{ source: "toggle", parts: ["Toggle"] }],
    own: ["variant", "size", "shape", "fill", "spacing"],
    skip: {
      onValueChange: "wiring for code, with value: the state held outside; the examples start from defaultValue",
      loopFocus: "keyboard wiring with nothing to see; the arrows wrap by default, as the WAI-ARIA toolbar allows",
      render: "the group is always a div and its items buttons",
      defaultPressed: "an item's state belongs to the group's value and defaultValue",
      pressed: "the same as defaultPressed",
      onPressedChange: "the same as defaultPressed; the group's onValueChange reports changes",
      nativeButton: "an item is always a button",
    },
  },
  toggle: {
    parts: ["Toggle"],
    own: ["variant", "size", "shape", "fill"],
    skip: {
      pressed: "wiring for code, with onPressedChange: the state held outside; the examples start from defaultPressed",
      onPressedChange: "the same as pressed",
      nativeButton: "the toggle is always a button",
    },
  },
  "button-group": {
    parts: [],
    own: ["orientation"],
    skip: {},
  },
  button: {
    parts: ["Button"],
    own: ["variant", "size", "shape", "loading", "loadingText"],
    skip: {
      focusableWhenDisabled: "always on, the design: a disabled button stays in the Tab order so a Tooltip can say why",
      nativeButton: "set for you by ButtonLink, which renders a link; nothing to see",
      render: "for a router's Link through ButtonLink; the API table names it, as shadcn shows no example",
    },
  },
  label: {
    parts: [],
    own: ["htmlFor"],
    skip: {},
  },
  field: {
    parts: ["Root", "Label", "Description", "Error", "Item"],
    also: [{ source: "fieldset", parts: ["Legend"] }],
    own: ["orientation", "variant", "errors"],
    skip: {
      actionsRef: "imperative wiring for code: validate on demand",
      dirty: "wiring for code: a form library's own dirty state",
      touched: "wiring for code: a form library's own touched state",
      disabled: "the Textarea, Native Select and Slider pages show a disabled Field with its reason",
      validationDebounceTime: "a pause before checking as you type; the Validation example checks on blur",
      render: "the parts are always a div, label, p or fieldset",
      nativeLabel: "FieldLabel is always a label",
      variant: "a FieldLegend that reads as one field's label (500, not 600); the group pages show the default legend",
    },
  },
  slider: {
    parts: ["Root", "Label", "Value"],
    own: ["marks", "aria-label", "getAriaLabel", "getAriaValueText"],
    skip: {
      onValueCommitted: "wiring for code: the value once a drag or key press ends; nothing to see",
      form: "ties the hidden inputs to a form elsewhere on the page; wiring",
      thumbAlignment: "always edge, the design: the thumb stays inside the box at both ends",
      thumbCollisionBehavior: "the default, the thumbs of a range push each other, is the design; the range example shows it",
      largeStep: "how far Shift+Arrow and Page Up or Down move; the default 10 suits 0 to 100, and the keyboard table names it",
      minStepsBetweenValues: "a range's least gap between its thumbs, a rule the app sets; the default lets them meet",
      render: "the slider is always Base UI's group of thumbs",
      children: "every example puts a label and value inside; not a feature to show",
    },
  },
  "native-select": {
    source: "field",
    parts: ["Control"],
    own: ["variant", "size", "shape", "onValueChange"],
    skip: {
      onValueChange: "wiring for code, beside the native onChange; the API table names it",
      render: "the control is always the browser's select",
    },
  },
  textarea: {
    source: "field",
    parts: ["Control"],
    own: ["rows"],
    skip: {
      onValueChange: "wiring for code, as a native onChange; the field is a native textarea",
      render: "the field is always a textarea",
    },
  },
  "input-group": {
    source: "input",
    parts: ["Input"],
    own: ["size", "shape", "align"],
    skip: {
      value: "wiring for code: the field held outside; Input's page shows typing into one",
      onValueChange: "the same as value",
      render: "the field is always an input; a different element would not be a text field",
    },
  },
  input: {
    parts: ["Input"],
    own: ["size", "shape", "leading", "trailing", "toggleLabel", "clearLabel", "buttonLabel", "placeholder", "formatCount", "dropLabel", "rejectLabel"],
    skip: {
      render: "the field is always an input; a different element would not be a text field",
      toggleLabel: "PasswordInput's button name for a reader, nothing to see; a translated page passes its own, as the file field's own-labels example does",
    },
  },
  switch: {
    parts: ["Root"],
    own: ["size"],
    skip: {
      form: "ties the hidden input to a form elsewhere on the page; wiring",
      nativeButton: "the switch is always a span; Switch takes no render of its own",
      uncheckedValue: "what a form sends while off; nothing to see",
      inputRef: "wiring for code: the hidden input",
    },
  },
  "radio-group": {
    parts: ["RadioGroup"],
    also: [{ source: "radio", parts: ["Root"] }],
    own: ["orientation"],
    skip: {
      onValueChange: "wiring for code, not a look; the API table names it, as shadcn and Base UI show no example",
      form: "ties the hidden inputs to a form elsewhere on the page; wiring",
      inputRef: "wiring for code: the hidden input",
      nativeButton: "the radio is always a span; nothing to render",
      "value\\*": "every item has one (value=\"standard\"); the table's name carries a mark for required",
    },
  },
  checkbox: {
    parts: ["Root"],
    also: [{ source: "checkbox-group", parts: ["CheckboxGroup"] }],
    own: [],
    skip: {
      onCheckedChange: "wiring for code, not a look; the API table names it, as shadcn and Base UI show no example",
      indeterminate: "the dash shows in the group example, where the parent is mixed while only some children are checked; set by hand it is the same look",
      nativeButton: "the box is always a span; Checkbox takes no render of its own",
      uncheckedValue: "what a form sends while unchecked; nothing to see",
      inputRef: "wiring for code: the hidden input",
      id: "for a sibling label's htmlFor; Label's page shows it with a Checkbox (label-checkbox)",
      defaultValue: "the group's starting value held inside; the example holds it in state, which a parent needs",
    },
  },
  accordion: {
    parts: ["Root", "Item", "Header", "Trigger", "Panel"],
    own: ["headingLevel"],
    skip: {
      loopFocus: "deprecated by Base UI after the APG removed arrow keys",
      orientation: "deprecated by Base UI after the APG removed arrow keys",
      nativeButton: "only for a render that is not a button; ours always is",
      render: "Header's is set by headingLevel; a Tooltip renders the trigger in the disabled example",
      onValueChange: "wiring for code, not a look; the page's text says value with onValueChange controls it, as shadcn and Base UI show no example",
      onOpenChange: "the same as onValueChange, per section",
      keepMounted: "nothing visible changes; the page's text names it, as shadcn and Base UI show no example",
    },
  },
  "alert-dialog": {
    parts: ["Root", "Trigger", "Portal", "Backdrop", "Popup", "Title", "Description", "Close"],
    own: ["size", "layout", "tone", "loading", "loadingText"],
    skip: {
      defaultOpen: "an alert open as the page loads would cover the page's other examples",
      actionsRef: "imperative wiring for code",
      onOpenChangeComplete: "wiring for code, after the fade; nothing to see",
      handle: "Dialog's page shows one dialog opened from many triggers; createAlertDialogHandle works the same, and the API table names it",
      payload: "the same as handle",
      triggerId: "wiring for code with handles: which trigger the alert is attached to",
      defaultTriggerId: "the same as triggerId",
      children: "every example has children; not a feature to show",
      nativeButton: "only for a render that is not a button; ours always is",
      id: "wiring for code",
      container: "where the portal mounts; the body, wiring",
      keepMounted: "nothing visible changes; the alert mounts when it opens",
      forceRender: "draws a backdrop for a nested alert; the dialog under it steps back instead (Dialog's unsaved-changes example)",
      initialFocus: "focus starts on Cancel, the least destructive answer, by design; Dialog's page shows initialFocus",
      finalFocus: "focus returns to the trigger, or the menu's button (the from-a-menu example); Dialog's page shows finalFocus",
      loading: "Dialog's page shows it (Saving from your own state); here the page's text and the API table name it",
    },
  },
  combobox: {
    parts: ["Root", "Input", "Trigger", "Value", "Clear", "List", "Popup", "Item", "Group", "GroupLabel", "Separator", "Empty", "Collection", "Chips", "Chip"],
    own: ["showTrigger", "showClear", "size", "shape", "side", "sideOffset", "align", "alignOffset", "anchor", "collisionPadding", "showRemove", "removeLabel", "placeholder", "formatChipsDescription"],
    skip: {
      onValueChange: "wiring for code, not a look; the page's text names it, as shadcn and Base UI show no example",
      defaultInputValue: "the field's starting text; the examples start from a value or empty",
      inputValue: "wiring for code, with onInputValueChange: the typed text held outside",
      onInputValueChange: "the same as inputValue",
      defaultOpen: "a list open as the page loads would cover the page's other examples",
      onOpenChange: "wiring for code; nothing visible differs from typing",
      onOpenChangeComplete: "the same as onOpenChange, after the fade",
      highlightItemOnHover: "turns off the pointer's highlight; the default is the design",
      actionsRef: "imperative wiring for code",
      autoComplete: "a hint to the browser's autofill; nothing to see",
      filter: "custom matching; the default (Base UI's, by the label, in the page's locale) suits a list of names",
      filteredItems: "for items filtered outside, from a server; wiring",
      form: "ties the hidden input to a form elsewhere on the page; wiring",
      grid: "a grid of options (emoji, colours); our items are rows and are not styled as a grid",
      inline: "a list always shown inside the page, with no popup; our parts are the popup's",
      isItemEqualToValue: "the examples' values are the items themselves; Select's page shows matching a copy",
      itemToStringLabel: "items carry their labels ({ label, value }), which Base UI reads",
      itemToStringValue: "the same: an item's value is what the form sends",
      limit: "caps how many matches show; a long list scrolls instead",
      locale: "the page's locale, used by the default filter; wiring",
      loopFocus: "Base UI's default (wraps back to the field) is kept",
      modal: "off by default, as Base UI: the page stays usable while typing",
      onItemHighlighted: "wiring for code",
      openOnInputClick: "on by default, as Base UI; nothing to recommend",
      virtualized: "for thousands of options with a virtual list; not styled by us",
      inputRef: "a ref to the hidden input; wiring",
      id: "wiring for code",
      children: "every example has children; not a feature to show",
      "children\\*": "the same as children",
      render: "a Tooltip or a Button renders a part elsewhere; not a feature of the combobox",
      nativeButton: "only for a render that is not a button; ours always is",
      keepMounted: "nothing visible changes; the list mounts when it opens",
      initialFocus: "where focus goes as the list opens; the field keeps it, as the WAI-ARIA pattern wants",
      finalFocus: "where focus goes on close; the field, as the WAI-ARIA pattern wants",
      onClick: "a handler on a part; wiring",
      orientation: "a separator in a vertical list is horizontal; nothing else fits",
      side: "the list opens below the field, the design; Popover's page shows placement",
      sideOffset: "the same as side; 6 is the design",
      align: "the same as side; start is the design",
      alignOffset: "the same as side",
      anchor: "set by ComboboxChips, so the list spans the whole field; wiring",
      collisionPadding: "how close to the screen's edge the list may go; 8 is the design",
      showRemove: "the API table names it; a chip without its × is the read-only example's",
      removeLabel: "the API table names it; a translated name on an English page would read as a mistake",
      formatChipsDescription: "translates what a screen reader hears; nothing to see",
    },
  },
  command: {
    source: "autocomplete",
    parts: ["Input", "List", "Group", "Separator", "Item"],
    own: ["label", "shouldFilter", "filter", "search", "onSearchChange", "heading", "keywords", "onSelect", "open", "onOpenChange", "title", "description", "showCloseButton"],
    skip: {
      shouldFilter: "for results that come from a server, which an example cannot call; named in the API table (tested)",
      filter: "custom matching; the default (every word typed, any order) suits a list of commands; named in the API table (tested)",
      search: "wiring for code, with onSearchChange: the typed text held outside; named in the API table (tested)",
      onSearchChange: "the same as search",
      title: "the dialog's name for a screen reader only; nothing to see (tested)",
      description: "the same as title",
      showCloseButton: "off by default: Escape and a click outside close a palette; Dialog's page shows the ×, the API table names it here (tested)",
      items: "the commands are children, each a CommandItem, so there is no list to pass",
      index: "an item's place in a virtual list; ours are not virtual",
      orientation: "a separator in a vertical list is horizontal; nothing else fits",
      children: "every example has children; not a feature to show",
      render: "a part drawn as another element; not a feature of the command list",
      nativeButton: "only for an item rendered as a button; ours is a row",
    },
  },
  dialog: {
    parts: ["Root", "Trigger", "Portal", "Backdrop", "Popup", "Title", "Description", "Close"],
    own: ["showCloseButton", "closeLabel", "scroll", "loading"],
    skip: {
      defaultOpen: "a dialog open as the page loads would cover the page's other examples",
      actionsRef: "imperative wiring for code; the page's text names handle.close()",
      onOpenChangeComplete: "wiring for code, after the fade; nothing to see",
      disablePointerDismissal: "a dialog that must not close on a stray click is an Alert Dialog, whose page shows it",
      triggerId: "wiring for code with handles: which trigger the dialog is attached to",
      defaultTriggerId: "the same as triggerId",
      children: "every example has children; not a feature to show",
      nativeButton: "only for a render that is not a button; ours always is",
      id: "wiring for code",
      container: "where the portal mounts; the body, wiring",
      keepMounted: "nothing visible changes; the dialog mounts when it opens",
      forceRender: "draws a backdrop for a nested dialog; ours steps the dialog under it back instead",
    },
  },
  drawer: {
    parts: ["Root", "Trigger", "Portal", "Backdrop", "Popup", "Title", "Description", "Close"],
    own: ["showSwipeHandle"],
    skip: {
      defaultOpen: "a drawer open as the page loads would cover the page's other examples",
      defaultSnapPoint: "the snap points example holds the point in state (snapPoint), so its buttons can move it; this is the same start without the state",
      snapToSequentialPoints: "changes where a fast flick lands, which only a finger shows; named in the API table",
      actionsRef: "imperative wiring for code",
      onOpenChangeComplete: "wiring for code, after the slide; nothing to see",
      handle: "Dialog's page shows one popup opened from many triggers; createDrawerHandle works the same, and the API table names it (tested)",
      payload: "the same as handle",
      triggerId: "wiring for code with handles: which trigger the drawer is attached to",
      defaultTriggerId: "the same as triggerId",
      children: "every example has children; not a feature to show",
      nativeButton: "only for a render that is not a button; ours always is",
      container: "where the portal mounts; the body, wiring",
      keepMounted: "nothing visible changes; the drawer mounts when it opens",
      forceRender: "draws a backdrop for a nested drawer; ours steps the drawer under it back instead",
      initialFocus: "focus starts on the drawer itself so a phone's keyboard stays down; the API table names the prop (tested)",
      finalFocus: "focus returns to the trigger, as the dialog pattern wants; the API table names the prop (tested)",
    },
  },
  sheet: {
    source: "dialog",
    parts: ["Root", "Trigger", "Popup", "Title", "Description", "Close"],
    own: ["side", "showCloseButton", "closeLabel"],
    skip: {
      defaultOpen: "a sheet open as the page loads would cover the page's other examples",
      open: "Dialog's page shows the open state held in code; Sheet takes the same props, and its API text says so (tested)",
      onOpenChange: "the same as open",
      modal: "Dialog's page shows a dialog that leaves the page usable; Sheet takes the same prop, named in the API table (tested)",
      disablePointerDismissal: "a sheet that must not close on a stray click is an Alert Dialog, whose page shows it",
      actionsRef: "imperative wiring for code",
      onOpenChangeComplete: "wiring for code, after the fade; nothing to see",
      handle: "Dialog's page shows one popup opened from many triggers; createSheetHandle works the same, and the API text names it (tested)",
      payload: "the same as handle",
      triggerId: "wiring for code with handles: which trigger the sheet is attached to",
      defaultTriggerId: "the same as triggerId",
      children: "every example has children; not a feature to show",
      nativeButton: "only for a render that is not a button; ours always is",
      initialFocus: "focus starts on the first control, as the dialog pattern wants; Dialog's page shows the prop (tested)",
      finalFocus: "focus returns to the trigger; Dialog's page shows the prop (tested)",
    },
  },
  menubar: {
    parts: ["Menubar"],
    also: [{ source: "menu", parts: ["Root", "Trigger", "Portal", "Popup", "Item", "LinkItem", "Group", "GroupLabel", "Separator", "SubmenuRoot", "SubmenuTrigger", "RadioGroup", "RadioItem", "CheckboxItem"] }],
    own: ["inset", "variant", "side", "sideOffset", "align", "alignOffset", "collisionPadding"],
    skip: {
      ...menuSkips,
      orientation: "a bar set as a column is rare; named in the API table (tested)",
      loopFocus: "Base UI's default (the arrows wrap round the bar) is kept (tested)",
      modal: "on by default, as Base UI and shadcn; nothing a still example shows",
      render: "a part drawn as another element; not a feature of the bar",
      align: "a menu starts at its name's edge: the design; Dropdown Menu's page shows align",
    },
  },
  separator: {
    // Base UI's Separator has four props, all listed here: too few for the table reader's own check.
    parts: [],
    own: ["orientation", "render"],
    skip: {
      render: "a part drawn as another element; not a feature of a line",
    },
  },
  kbd: {
    parts: [],
    own: [],
    skip: {},
  },
  skeleton: {
    parts: [],
    own: [],
    skip: {},
  },
  spinner: {
    parts: [],
    own: [],
    skip: {},
  },
  "aspect-ratio": {
    parts: [],
    own: ["ratio"],
    skip: {},
  },
  empty: {
    parts: [],
    own: ["variant", "render"],
    skip: {},
  },
  item: {
    parts: [],
    own: ["variant", "size", "render"],
    skip: {},
  },
  table: {
    parts: [],
    own: [],
    skip: {},
  },
  timeline: {
    parts: [],
    own: ["orientation", "status", "render"],
    skip: {},
  },
  "scroll-area": {
    parts: ["Root", "Viewport", "Scrollbar"],
    own: ["scrollbars", "fade"],
    skip: {
      overflowEdgeThreshold: "how near an edge counts as its end, in pixels; Base UI's 0 is kept",
      render: "a part drawn as another element; not a feature of a scroll box",
      keepMounted: "keeps a bar in the page when nothing overflows; nothing to see",
    },
  },
  meter: {
    parts: ["Root", "Label", "Value", "Track", "Indicator"],
    own: ["tone"],
    skip: {
      "value\\*": "every example has one (value={37}); the table's name carries a mark for required",
      "aria-valuetext": "getAriaValueText writes it (the format example); passing the attribute by hand is the same words",
      min: "0, as in every example; the format example changes max, the end that differs in practice",
      format: "Intl options for the number shown; the format example writes its own words with a function child instead",
      children: "every example has children; not a feature to show",
    },
  },
  collapsible: {
    parts: ["Root", "Trigger", "Panel"],
    own: [],
    skip: {
      nativeButton: "only for a render that is not a button; ours always is",
      keepMounted: "keeps closed content in the page with nothing to see; hiddenUntilFound, which does the same and lets find in page open it, has an example (tested)",
    },
  },
  "hover-card": {
    source: "preview-card",
    parts: ["Root", "Trigger", "Popup"],
    own: ["side", "sideOffset", "align", "alignOffset", "collisionPadding"],
    skip: {
      defaultOpen: "a card open as the page loads would cover the page's other examples",
      open: "wiring for code: a card held open from outside; nothing a pointer does not show",
      onOpenChange: "the same as open",
      onOpenChangeComplete: "wiring for code, after the fade; nothing to see",
      actionsRef: "imperative wiring for code",
      handle: "Dialog's page shows one popup opened from many triggers; createHoverCardHandle works the same, and the API table names it",
      payload: "the same as handle",
      triggerId: "the same as handle",
      defaultTriggerId: "the same as handle",
      children: "every example has children; not a feature to show",
      sideOffset: "6 is the design, as every popup of ours",
      alignOffset: "the same as sideOffset",
      collisionPadding: "how close to the screen's edge the card may go; 8 is the design",
    },
  },
  "code-block": {
    parts: [],
    own: ["variant", "size", "value", "wrap", "lineNumbers", "startLine"],
    skip: {},
  },
  "input-otp": {
    source: "otp-field",
    parts: ["Root", "Input"],
    own: ["maxLength", "pattern", "size"],
    skip: {
      "length\\*": "maxLength, shadcn's name for it, is in every example; the table's name carries a mark for required",
      inputMode: "set from the pattern: numeric for digits, text once letters are let in (tested)",
      validationType: "set from the pattern too; the alphanumeric example changes what is let in through pattern",
      normalizeValue: "the function pattern is turned into; passing one by hand is wiring for code",
      onValueInvalid: "wiring for code: a refused character; nothing to see",
      render: "a part drawn as another element; not a feature of a code field",
    },
  },
  "number-field": {
    parts: ["Root", "Group", "Input", "Increment", "Decrement", "ScrubArea"],
    own: ["size"],
    skip: {
      name: "the field in a form; Field's page shows a form, and the API table names it (tested)",
      form: "the same as name: the id of a form elsewhere on the page",
      required: "the same as name",
      onValueChange: "wiring for code; nothing visible differs from typing",
      onValueCommitted: "the same as onValueChange, once the change is done",
      inputRef: "wiring for code",
      smallStep: "Alt with an arrow; the step example shows step and largeStep, and the key table names this one (tested)",
      allowWheelScrub: "the wheel over a focused field; off by default so a page scroll never changes a number",
      pixelSensitivity: "how far the pointer moves a step in the scrub area; Base UI's 2 is kept",
      teleportDistance: "how far the locked pointer goes before it wraps; Base UI's default is kept",
      "aria-roledescription": "Base UI's \"Number field\"; a translation is wiring for code",
      render: "a part drawn as another element; not a feature of a number field",
      nativeButton: "only for a render that is not a button; ours always is",
    },
  },
  popover: {
    parts: ["Root", "Trigger", "Popup", "Title", "Description", "Close"],
    own: ["side", "sideOffset", "align", "alignOffset", "collisionPadding", "anchor"],
    skip: {
      defaultOpen: "a popover open as the page loads would cover the page's other examples",
      actionsRef: "imperative wiring for code",
      onOpenChangeComplete: "wiring for code, after the fade; nothing to see",
      handle: "Dialog's page shows one popup opened from many triggers; createPopoverHandle works the same, and the API table names it",
      payload: "the same as handle",
      triggerId: "wiring for code with handles: which trigger the popover is attached to",
      defaultTriggerId: "the same as triggerId",
      modal: "off by default, as Base UI and shadcn: the page stays usable; the accessibility text names modal and the PopoverClose it needs",
      openOnHover: "a popup that opens on hover is a hover card, its own pattern; a popover opens on a click",
      delay: "the same as openOnHover",
      closeDelay: "the same as openOnHover",
      initialFocus: "Date Picker sets it, so focus starts on the picked day (tested there)",
      finalFocus: "focus returns to the trigger, as the dialog pattern wants",
      children: "every example has children; not a feature to show",
      nativeButton: "only for a render that is not a button; ours always is",
      sideOffset: "6 is the design, as every popup of ours",
      alignOffset: "the same as sideOffset",
      collisionPadding: "how close to the screen's edge it may go; 8 is the design",
      anchor: "opens beside another element than the trigger; the API table names it",
    },
  },
  "dropdown-menu": {
    source: "menu",
    parts: ["Root", "Trigger", "Portal", "Popup", "Item", "LinkItem", "Group", "GroupLabel", "Separator", "SubmenuRoot", "SubmenuTrigger", "RadioGroup", "RadioItem", "CheckboxItem"],
    own: ["inset", "variant", "side", "sideOffset", "align", "alignOffset", "collisionPadding"],
    skip: menuSkips,
  },
  "navigation-menu": {
    parts: ["Root", "List", "Item", "Trigger", "Content", "Link", "Portal", "Positioner", "Popup", "Viewport"],
    own: ["size", "inline", "side", "sideOffset", "align", "alignOffset", "collisionPadding", "positionMethod"],
    skip: {
      onValueChange: "wiring for code, with value; nothing visible differs from opening an item",
      actionsRef: "imperative wiring for code (unmount after a closing animation, Base UI's preventUnmountOnClose)",
      onOpenChangeComplete: "wiring for code, after the fade; nothing to see",
      delay: "the hover delay before a panel opens is Base UI's",
      closeDelay: "the same as delay",
      nativeButton: "only for a render that is not a button; ours always is",
      keepMounted: "nothing visible changes; the page's text says it keeps a panel's links in the HTML for search engines",
      closeOnClick: "the default is the design: a link in a panel closes the menu, one in the row has none to close",
      container: "where the portal mounts; the body, wiring",
      disableAnchorTracking: "the panel follows its item, Base UI's default; nothing to recommend",
      align: "the panel opens from its item's start: the design; Popover's page shows placement",
      alignOffset: "the same as align; a vertical menu sets -4 itself",
      side: "the panel opens below the row, beside a column: the design; Popover's page shows placement",
      sideOffset: "the same as side; 6 is the design",
      arrowPadding: "the panel has no arrow",
      anchor: "the panel opens from its item; another anchor would detach it",
      collisionAvoidance: "a vertical menu sets it itself, so its panel goes under the item on a phone",
      collisionBoundary: "the screen, Base UI's default",
      collisionPadding: "how close to the screen's edge the panel may go; 8 is the design",
      sticky: "the panel follows its item off screen, Base UI's default",
      positionMethod: "for a header fixed in place; the page's text shows it, an example in a scrolling box would not",
    },
  },
  toast: {
    parts: ["Provider", "Portal", "Viewport", "Root", "Content", "Title", "Description", "Action", "Close"],
    own: ["position", "closeLabel", "label", "actionTimeout"],
    skip: {
      limit: "three at once, Base UI's and shadcn's; the page's text names it",
      timeout: "on the Toaster, how long every toast stays; toast-stay shows timeout on one toast (toast.add({ timeout: 0 }))",
      actionTimeout: "10 seconds is the design; the page's text says a toast with an action stays longer",
      closeLabel: "a translation of the ×'s name; the API table names it, the kitchen sink sets it",
      children: "the Toaster draws its own list; children are what its provider wraps, wiring",
      container: "where the portal mounts; the body, wiring",
      render: "the action and the × render our Button; nothing to recommend",
      swipeDirection: "toward the edge the toast sits at, set from position: the design",
      "toast\\*": "the toast object a custom list hands each Toast; the Toaster passes it, wiring",
      nativeButton: "only for a render that is not a button; ours always is",
    },
  },
  "context-menu": {
    parts: ["Root", "Trigger", "Portal", "Popup", "Item", "LinkItem", "Group", "GroupLabel", "Separator", "SubmenuRoot", "SubmenuTrigger", "RadioGroup", "RadioItem", "CheckboxItem"],
    own: ["inset", "variant", "side", "sideOffset", "align", "alignOffset", "collisionPadding"],
    skip: {
      defaultOpen: "a menu open as the page loads would cover the page's other examples",
      onOpenChange: "wiring for code, with open; nothing visible differs from a right click",
      onOpenChangeComplete: "the same as onOpenChange, after the fade",
      highlightItemOnHover: "turns off the pointer's highlight; the default is the design",
      actionsRef: "imperative wiring for code",
      closeParentOnEsc: "Escape in a submenu closes only the submenu, as the WAI-ARIA pattern wants; nothing to recommend",
      loopFocus: "Base UI's default (the arrows wrap) is kept",
      modal: "on by default, as Base UI and shadcn; nothing a still example shows",
      onItemHighlighted: "wiring for code",
      orientation: "a menu is vertical; a horizontal one is a Menubar, not built",
      children: "every example has children; not a feature to show",
      "value\\*": "every radio item has one (value=\"compact\"); the table's name carries a mark for required",
      nativeButton: "only for a render that is not a button; ours always is",
      openOnHover: "a submenu opens on hover by default (Base UI's); nothing to recommend",
      delay: "a submenu's hover delay is Base UI's",
      closeDelay: "the same as delay",
      container: "where the portal mounts; the body, wiring",
      keepMounted: "nothing visible changes; the menu mounts when it opens",
      finalFocus: "focus returns to where it was, as the WAI-ARIA pattern wants",
      onClick: "a handler on an item; wiring, the action an app runs",
      closeOnClick: "the defaults are the design: an item closes the menu, a checkbox or radio item keeps it open",
      open: "wiring for code, with onOpenChange; nothing visible differs from a right click",
      checked: "the demo leaves checked items to the menu (defaultChecked); Dropdown Menu's checkboxes example keeps them in state",
      onCheckedChange: "the same as checked",
      onValueChange: "the same as checked, for the radio group (defaultValue here)",
      side: "the menu opens at the pointer, Base UI's placement, which a side would replace; a submenu beside its row",
      align: "the same as side",
      sideOffset: "the same as side; 6 is the design",
      alignOffset: "the same as side",
      collisionPadding: "how close to the screen's edge the menu may go; 8 is the design",
    },
  },
  tooltip: {
    parts: ["Provider", "Root", "Trigger", "Popup"],
    own: ["type", "shortcut", "side", "sideOffset", "align", "alignOffset", "collisionPadding"],
    skip: {
      delay: "no delay is the design; the API table names delay on TooltipProvider for a slower one",
      closeDelay: "the same as delay",
      timeout: "how long the group keeps opening at once after one closes; Base UI's default suits a toolbar",
      children: "every example has children; not a feature to show",
      defaultOpen: "a tooltip open as the page loads would cover what it points at",
      open: "wiring for code, with onOpenChange; nothing visible differs from a hover",
      onOpenChange: "the same as open",
      onOpenChangeComplete: "the same as open, after the fade",
      actionsRef: "imperative wiring for code",
      handle: "one tooltip shared by many triggers; each of ours has its own, so the description stays wired to its trigger",
      payload: "the same as handle",
      triggerId: "the same as handle",
      defaultTriggerId: "the same as handle",
      trackCursorAxis: "a tooltip that follows the pointer suits a chart, not a button",
      disableHoverablePopup: "the pointer may move onto the text and it stays open (WCAG 1.4.13); turning that off is not recommended",
      closeOnClick: "Base UI closes it on a click on the trigger; nothing to recommend",
      sideOffset: "6 is the design, as every popup of ours",
      align: "centred on the trigger is the design",
      alignOffset: "the same as align",
      collisionPadding: "how close to the screen's edge it may go; 8 is the design",
    },
  },
  select: {
    parts: ["Root", "Trigger", "Value", "Popup", "Item", "Group", "GroupLabel", "Separator"],
    own: ["variant", "size", "shape", "formatMore", "side", "sideOffset", "align", "alignOffset", "alignItemWithTrigger", "collisionPadding"],
    skip: {
      onValueChange: "wiring for code, not a look; the page's text names it, as shadcn and Base UI show no example",
      defaultOpen: "the same as open: a list open as the page loads would cover the page's other examples",
      open: "wiring for code, with onOpenChange; nothing visible differs from a click",
      onOpenChange: "the same as open",
      onOpenChangeComplete: "the same as open, after the fade",
      highlightItemOnHover: "turns off the pointer's highlight; the default is the design, nothing to recommend",
      actionsRef: "imperative wiring for code",
      autoComplete: "a hint to the browser's autofill; nothing to see",
      form: "ties the hidden input to a form elsewhere on the page; wiring",
      itemToStringLabel: "for object values with no items; the objects example gives items, which carry the labels",
      modal: "on by default, as Base UI and shadcn; modal={false} lets the page scroll behind, nothing a still example shows",
      inputRef: "a ref to the hidden input; wiring",
      id: "wiring for code",
      children: "every example has children; not a feature to show",
      nativeButton: "only for a render that is not a button; ours always is",
      finalFocus: "where focus goes on close; the trigger, as the WAI-ARIA pattern wants",
      orientation: "a separator in a vertical list is horizontal; nothing else fits",
      formatMore: "the API table and the multiple section's text name it; a translated count on an English page would read as a mistake",
      side: "places the list only with alignItemWithTrigger={false}; the below section's text names it, the default (below) is the design",
      sideOffset: "the same as side; 6 is the design",
      align: "the same as side; start is the design",
      alignOffset: "the same as side",
      collisionPadding: "how close to the screen's edge the list may go; 8 is the design",
    },
  },
}

/** The props in each part's table of Base UI's types.md. */
function baseUiProps(name: string, parts: string[]) {
  const md = readFileSync(`tests/reference/base-ui/${name}.md`, "utf8")
  const props = new Set<string>()
  for (const part of parts) {
    const section = md.split(`\n### ${part}\n`)[1]?.split("\n### ")[0]
    if (!section) throw new Error(`${name}: no "### ${part}" in types.md`)
    const after = section.split(`**${part} Props:**`)[1]
    if (after === undefined) continue // a part with no props of its own
    const rows = after.trimStart().split("\n")
    const end = rows.findIndex((row) => !row.startsWith("|"))
    for (const row of rows.slice(2, end === -1 ? undefined : end)) {
      const prop = row.split("|")[1]?.trim()
      if (prop) props.add(prop)
    }
  }
  return props
}

function examplesOf(name: string) {
  return readdirSync("components/examples")
    .filter((file) => file.startsWith(`${name}-`))
    .map((file) => readFileSync(`components/examples/${file}`, "utf8"))
    .join("\n")
}

describe("every prop appears in a docs example", () => {
  for (const [name, coverage] of Object.entries(components)) {
    it(name, () => {
      const source = examplesOf(name)
      const props = new Set([
        ...(coverage.parts.length ? baseUiProps(coverage.source ?? name, coverage.parts) : []),
        ...(coverage.also ?? []).flatMap(({ source, parts }) => [...baseUiProps(source, parts)]),
        ...coverage.own,
      ])
      if (coverage.parts.length) expect(props.size, `${name}: no props read from types.md`).toBeGreaterThan(5)
      const skipped = { ...everywhere, ...coverage.skip }
      const missing = [...props].filter((prop) => !(prop in skipped) && !new RegExp(`\\b${prop}(=|\\s|/?>)`).test(source))
      expect(missing, `${name}: props with no example (or an owed one that has one now)`).toEqual(coverage.owed ?? [])
    })
  }
})
