// Which WAI-ARIA APG pattern each component follows, and how each line of that
// pattern is covered. The lines are read from the W3C's own pages
// (tests/reference/apg/<pattern>-pattern.html), never written by hand: every list
// item and every paragraph of the keyboard and the roles sections, each prefixed by
// its pattern and the subheading it sits under. tests/apg-coverage.test.ts checks them.
import { readFileSync } from "node:fs"

/** A line is covered by tests (file and exact title) or skipped with a reason. */
export type Covered = { tests: [file: string, title: string][] } | { skip: string }

/**
 * Every component in components/ui: the APG patterns it follows, or why it has none.
 * A new component cannot be added without a decision here.
 */
export const patternsOf: Record<string, string[] | { none: string }> = {
  accordion: ["accordion"],
  alert: ["alert"],
  "alert-dialog": ["alertdialog"],
  avatar: { none: "an image with a fallback; no widget" },
  badge: { none: "static text; no widget" },
  breadcrumb: ["breadcrumb"],
  button: ["button"],
  "button-group": { none: "a group of separate Tab stops; each is a Button, under its own pattern" },
  calendar: ["grid"],
  card: { none: "a container; no widget" },
  checkbox: ["checkbox"],
  combobox: ["combobox", "listbox"],
  "context-menu": ["menu-and-menubar"],
  dialog: ["dialog-modal"],
  "date-input": ["spinbutton"],
  "date-picker": { none: "a Date Input (spinbutton parts, mapped there) with a button that opens a Calendar (a grid, mapped there) in a Popover, a non-modal dialog the APG has no pattern for" },
  "dropdown-menu": ["menu-button", "menu-and-menubar"],
  field: { none: "labels, descriptions and errors around a control; the control has its pattern" },
  input: { none: "a native text field; the browser's own behaviour" },
  "input-group": { none: "a native text field with addons; each addon is a Button" },
  label: { none: "a native label" },
  "native-select": { none: "a native select; the browser's own behaviour" },
  "navigation-menu": ["disclosure"],
  pagination: ["link"],
  popover: { none: "a non-modal dialog, which the APG has no pattern for" },
  progress: { none: "a progressbar, which the APG has no pattern for" },
  "radio-group": ["radio-group"],
  "segmented-control": ["radio-group"],
  separator: { none: "a static line (a focusable splitter would follow Window Splitter); no widget" },
  select: ["combobox", "listbox"],
  slider: ["slider", "slider-multithumb"],
  switch: ["switch"],
  tabs: ["tabs"],
  textarea: { none: "a native text field; the browser's own behaviour" },
  toast: ["alert"],
  toggle: ["button"],
  "toggle-group": ["toolbar"],
  toolbar: ["toolbar"],
  tooltip: ["tooltip"],
  skeleton: { none: "a static placeholder; no widget" },
  spinner: { none: "a status image; no widget" },
  kbd: { none: "static text in a kbd element; no widget" },
  "aspect-ratio": { none: "a box with a ratio; no widget" },
  empty: { none: "static content around the consumer's controls; no widget" },
  item: { none: "rows of static content; a list role, no widget" },
  collapsible: ["disclosure"],
  chart: { none: "a picture drawn by Recharts; the arrow keys that walk its points are Recharts' own layer, with no WAI-ARIA pattern" },
  "area-chart": { none: "a chart drawn by Recharts; the arrow keys that walk its points are Recharts' own layer, with no WAI-ARIA pattern" },
  "bar-chart": { none: "a chart drawn by Recharts; the arrow keys that walk its points are Recharts' own layer, with no WAI-ARIA pattern" },
  "line-chart": { none: "a chart drawn by Recharts; the arrow keys that walk its points are Recharts' own layer, with no WAI-ARIA pattern" },
  "radar-chart": { none: "a chart drawn by Recharts; the arrow keys that walk its points are Recharts' own layer, with no WAI-ARIA pattern" },
  "scatter-chart": { none: "a picture of dots; the arrow keys walk them as in the other charts, with no WAI-ARIA pattern" },
  "chart-frame": { none: "what the ready charts share; never used on its own" },
  "donut-chart": { none: "a picture beside a native list of its parts" },
  sparkline: { none: "one image with a name" },
  "bar-list": { none: "a native list, with native links when the rows lead somewhere" },
  "code-block": { none: "static text in a box that scrolls; its copy button is a Button and a wrap toggle is the consumer's" },
  resizable: ["windowsplitter"],
  tree: ["treeview"],
  rating: ["radio-group"],
  timeline: { none: "an ordered list of events; nothing in it is a widget" },
  listbox: ["listbox"],
  "token-input": { none: "a text input with a list of removable tokens before it; no WAI-ARIA pattern covers it" },
  "color-picker": ["slider"],
  "image-cropper": ["slider"],
  carousel: ["carousel"],
  command: ["combobox"],
  drawer: ["dialog-modal"],
  sheet: ["dialog-modal"],
  autocomplete: ["combobox"],
  "hover-card": { none: "a link with a visual preview that assistive technology never meets; the link is under the link pattern by being a native a" },
  "input-otp": { none: "a row of native text inputs; the APG has no pattern for a one-time code" },
  menubar: ["menu-and-menubar"],
  meter: ["meter"],
  "number-field": ["spinbutton"],
  table: { none: "a native table with native rows and cells; the APG's table pattern is for ARIA tables built from divs" },
  sidebar: { none: "a region of links and buttons, each its own Tab stop; its trigger is a button with aria-expanded, and on a phone the panel is a Sheet (a modal dialog, mapped there)" },
  "scroll-area": { none: "a native scroll container with drawn scrollbars; the browser's own keys" },
}

const unit = (name: string) => `tests/${name}.test.tsx`

/** Each line of a component's patterns, mapped. A component appears here when it is tested. */
export const linesOf: Record<string, Record<string, Covered>> = {
  "image-cropper": {
    "slider › Right Arrow: Increase the value of the slider by one step.":
      { tests: [[unit("image-cropper"), "moves by a hundredth of the image with the arrow keys, and ten times that with Shift"]] },
    "slider › Up Arrow: Increase the value of the slider by one step.":
      { tests: [[unit("image-cropper"), "moves by a hundredth of the image with the arrow keys, and ten times that with Shift"]] },
    "slider › Left Arrow: Decrease the value of the slider by one step.":
      { tests: [[unit("image-cropper"), "moves by a hundredth of the image with the arrow keys, and ten times that with Shift"]] },
    "slider › Down Arrow: Decrease the value of the slider by one step.":
      { tests: [[unit("image-cropper"), "moves by a hundredth of the image with the arrow keys, and ten times that with Shift"]] },
    "slider › Home: Set the slider to the first allowed value in its range.":
      { skip: "a crop has a place on two axes and a size: there is no first value to jump to. Shift with an arrow takes the larger step" },
    "slider › End: Set the slider to the last allowed value in its range.":
      { skip: "the same as Home: a crop has no last value" },
    "slider › Page Up (Optional): Increase the slider value by an amount larger than the step change made by Up Arrow.":
      { skip: "optional; the larger step is Shift with an arrow (tested)" },
    "slider › Page Down (Optional): Decrease the slider value by an amount larger than the step change made by Down Arrow.":
      { skip: "optional; the larger step is Shift with an arrow (tested)" },
    "slider › Note › Focus is placed on the slider (the visual object that the mouse user would move, also known as the thumb.":
      { tests: [[unit("image-cropper"), "is one Tab stop that says where the crop is"], [unit("image-cropper"), "moves the crop with a drag on the selection, in the image's own pixels, and puts focus on it"]] },
    "slider › Note › In some circumstances, reversing the direction of the value change for the keys specified above, e.g., having Up Arrow decrease the value, could create a more intuitive experience.":
      { tests: [[unit("image-cropper"), "keeps the picture's own direction on a page that runs right to left"]] },
    "slider › The element serving as the focusable slider control has role slider.":
      { tests: [[unit("image-cropper"), "is one Tab stop that says where the crop is"]] },
    "slider › The slider element has the aria-valuenow property set to a decimal value representing the current value of the slider.":
      { tests: [[unit("image-cropper"), "is one Tab stop that says where the crop is"]] },
    "slider › The slider element has the aria-valuemin property set to a decimal value representing the minimum allowed value of the slider.":
      { tests: [[unit("image-cropper"), "is one Tab stop that says where the crop is"]] },
    "slider › The slider element has the aria-valuemax property set to a decimal value representing the maximum allowed value of the slider.":
      { tests: [[unit("image-cropper"), "is one Tab stop that says where the crop is"]] },
    "slider › If the value of aria-valuenow is not user-friendly, e.g., the day of the week is represented by a number, the aria-valuetext property is set to a string that makes the slider value understandable, e.g., \"Monday\".":
      { tests: [[unit("image-cropper"), "is one Tab stop that says where the crop is"], [unit("image-cropper"), "takes its words from you"]] },
    "slider › If the slider has a visible label, it is referenced by aria-labelledby on the slider element. Otherwise, the slider element has a label provided by aria-label.":
      { tests: [[unit("image-cropper"), "takes its words from you"], [unit("image-cropper"), "warns when nothing names the cropper, and throws for a part outside it"]] },
    "slider › If the slider is vertically oriented, it has aria-orientation set to vertical. The default value of aria-orientation for a slider is horizontal.":
      { skip: "the selection moves on two axes, which aria-orientation cannot say; its value text gives its place and size" },
  },
  "color-picker": {
    "slider › Right Arrow: Increase the value of the slider by one step.":
      { tests: [[unit("color-picker"), "moves by 1% with the arrow keys and by 10% with Shift"], [unit("color-picker"), "change the hue and the alpha, and the hex follows"]] },
    "slider › Up Arrow: Increase the value of the slider by one step.":
      { tests: [[unit("color-picker"), "moves by 1% with the arrow keys and by 10% with Shift"], [unit("color-picker"), "change the hue and the alpha, and the hex follows"]] },
    "slider › Left Arrow: Decrease the value of the slider by one step.":
      { tests: [[unit("color-picker"), "moves by 1% with the arrow keys and by 10% with Shift"], [unit("color-picker"), "change the hue and the alpha, and the hex follows"]] },
    "slider › Down Arrow: Decrease the value of the slider by one step.":
      { tests: [[unit("color-picker"), "moves by 1% with the arrow keys and by 10% with Shift"], [unit("color-picker"), "change the hue and the alpha, and the hex follows"]] },
    "slider › Home: Set the slider to the first allowed value in its range.":
      { tests: [[unit("color-picker"), "moves by 1% with the arrow keys and by 10% with Shift"]] },
    "slider › End: Set the slider to the last allowed value in its range.":
      { tests: [[unit("color-picker"), "moves by 1% with the arrow keys and by 10% with Shift"]] },
    "slider › Page Up (Optional): Increase the slider value by an amount larger than the step change made by Up Arrow.":
      { tests: [[unit("color-picker"), "moves by 1% with the arrow keys and by 10% with Shift"]] },
    "slider › Page Down (Optional): Decrease the slider value by an amount larger than the step change made by Down Arrow.":
      { tests: [[unit("color-picker"), "moves by 1% with the arrow keys and by 10% with Shift"]] },
    "slider › Note › Focus is placed on the slider (the visual object that the mouse user would move, also known as the thumb.":
      { tests: [[unit("color-picker"), "moves the color to a press and follows a drag, with focus on the thumb"]] },
    "slider › Note › In some circumstances, reversing the direction of the value change for the keys specified above, e.g., having Up Arrow decrease the value, could create a more intuitive experience.":
      { tests: [[unit("color-picker"), "reads the same on a page of either direction, and says both numbers"]] },
    "slider › The element serving as the focusable slider control has role slider.":
      { tests: [[unit("color-picker"), "reads the same on a page of either direction, and says both numbers"], [unit("color-picker"), "are sliders named Hue and Alpha, with the hue in degrees and the alpha in percent"]] },
    "slider › The slider element has the aria-valuenow property set to a decimal value representing the current value of the slider.":
      { tests: [[unit("color-picker"), "reads the same on a page of either direction, and says both numbers"], [unit("color-picker"), "are sliders named Hue and Alpha, with the hue in degrees and the alpha in percent"]] },
    "slider › The slider element has the aria-valuemin property set to a decimal value representing the minimum allowed value of the slider.":
      { tests: [[unit("color-picker"), "reads the same on a page of either direction, and says both numbers"], [unit("color-picker"), "are sliders named Hue and Alpha, with the hue in degrees and the alpha in percent"]] },
    "slider › The slider element has the aria-valuemax property set to a decimal value representing the maximum allowed value of the slider.":
      { tests: [[unit("color-picker"), "reads the same on a page of either direction, and says both numbers"], [unit("color-picker"), "are sliders named Hue and Alpha, with the hue in degrees and the alpha in percent"]] },
    "slider › If the value of aria-valuenow is not user-friendly, e.g., the day of the week is represented by a number, the aria-valuetext property is set to a string that makes the slider value understandable, e.g., \"Monday\".":
      { tests: [[unit("color-picker"), "reads the same on a page of either direction, and says both numbers"], [unit("color-picker"), "are sliders named Hue and Alpha, with the hue in degrees and the alpha in percent"]] },
    "slider › If the slider has a visible label, it is referenced by aria-labelledby on the slider element. Otherwise, the slider element has a label provided by aria-label.":
      { tests: [[unit("color-picker"), "takes its words from you"], [unit("color-picker"), "take another name"]] },
    "slider › If the slider is vertically oriented, it has aria-orientation set to vertical. The default value of aria-orientation for a slider is horizontal.":
      { skip: "the hue and alpha sliders are horizontal, the role's default; the area moves on two axes at once, which aria-orientation cannot say, so its value text carries both numbers" },
  },
  carousel: {
    "carousel › If the carousel has an auto-rotate feature, automatic slide rotation stops when any element in the carousel receives keyboard focus. It does not resume unless the user activates the rotation control.":
      { skip: "the component rotates nothing by itself; a page that adds an autoplay plugin sets its stopOnFocusIn and stopOnMouseEnter, as the autoplay example does, and the live region is tested with it" },
    "carousel › Tab and Shift + Tab: Move focus through the interactive elements of the carousel as specified by the page tab sequence -- scripting for Tab is not necessary.":
      { tests: [[unit("carousel"), "keeps every dot a real button that stays in the Tab order"], [unit("carousel"), "makes the slides that do not show inert, so Tab and a screen reader skip them"]] },
    "carousel › Button elements implement the keyboard interaction defined in the button pattern. Note: Activating the rotation control, next slide, and previous slide do not move focus, so users may easily repetitively activate them as many times as desired.":
      { tests: [[unit("carousel"), "goes one slide on when Next is pressed and one back when Previous is"], [unit("carousel"), "keeps Next focused and in the Tab order when it reaches the last slide"]] },
    "carousel › If present, the rotation control is the first element in the Tab sequence inside the carousel. It is essential that it precede the rotating content so it can be easily located.":
      { tests: [[unit("carousel"), "changes the autoplay example's button to say what it will do"]] },
    "carousel › If tab elements are used for slide picker controls, they implement the keyboard interaction defined in the Tabs Pattern.":
      { skip: "the tabbed style is not built: ours is the basic carousel, and the grouped one with CarouselDots, whose dots are buttons" },
    "carousel › This section describes the element composition for three styles of carousels:":
      { skip: "introduces the three styles, each mapped on its own lines" },
    "carousel › Basic: Has rotation, previous slide, and next slide controls but no slide picker controls.":
      { tests: [[unit("carousel"), "names the buttons Previous slide and Next slide"]] },
    "carousel › Tabbed: Has basic controls plus a single tab stop for slide picker controls implemented using the tabs pattern.":
      { skip: "the tabbed style is not built: ours is the basic carousel, and the grouped one with CarouselDots, whose dots are buttons" },
    "carousel › Grouped: Has basic controls plus a series of tab stops in a group of slide picker controls where each control implements the button pattern. Because each slide selector button adds an element to the page tab sequence, this style is the least friendly for keyboard users.":
      { tests: [[unit("carousel"), "draws one dot for each stop, in a named group"], [unit("carousel"), "keeps every dot a real button that stays in the Tab order"]] },
    "carousel › Basic carousel elements › A carousel container element that encompasses all components of the carousel, including both carousel controls and slides, has either role region or role group. The most appropriate role for the carousel container depends on the information architecture of the page. See the Landmark Regions Practice to determine whether the carousel warrants being designated as a landmark region.":
      { tests: [[unit("carousel"), "is a region that a screen reader calls a carousel"]] },
    "carousel › Basic carousel elements › The carousel container has the aria-roledescription property set to carousel.":
      { tests: [[unit("carousel"), "is a region that a screen reader calls a carousel"]] },
    "carousel › Basic carousel elements › If the carousel has a visible label, its accessible label is provided by the property aria-labelledby on the carousel container set to the ID of the element containing the visible label. Otherwise, an accessible label is provided by the property aria-label set on the carousel container. Note that since the aria-roledescription is set to \"carousel\", the label does not contain the word \"carousel\".":
      { tests: [[unit("carousel"), "warns when nothing names the carousel"], [unit("carousel"), "stays quiet when aria-label or aria-labelledby names it"]] },
    "carousel › Basic carousel elements › The rotation control, next slide control, and previous slide control are either native button elements (recommended) or implement the button pattern.":
      { tests: [[unit("carousel"), "is an outline icon button of the small size, and takes a Button's props"], [unit("carousel"), "names the buttons Previous slide and Next slide"]] },
    "carousel › Basic carousel elements › The rotation control has an accessible label provided by either its inner text or aria-label. The label changes to match the action the button will perform, e.g., \"Stop slide rotation\" or \"Start slide rotation\". A label that changes when the button is activated clearly communicates both that slide content can change automatically and when it is doing so. Note that since the label changes, the rotation control does not have any states, e.g., aria-pressed, specified.":
      { tests: [[unit("carousel"), "changes the autoplay example's button to say what it will do"]] },
    "carousel › Basic carousel elements › Each slide container has role group with the property aria-roledescription set to slide.":
      { tests: [[unit("carousel"), "makes each slide a group that a screen reader calls a slide"]] },
    "carousel › Basic carousel elements › Each slide has an accessible name: If a slide has a visible label, its accessible label is provided by the property aria-labelledby on the slide container set to the ID of the element containing the visible label.":
      { tests: [[unit("carousel"), "keeps a slide's own aria-label or aria-labelledby"]] },
    "carousel › Basic carousel elements › Each slide has an accessible name: Otherwise, an accessible label is provided by the property aria-label set on the slide container.":
      { tests: [[unit("carousel"), "keeps a slide's own aria-label or aria-labelledby"], [unit("carousel"), "names each slide by its place among the slides"]] },
    "carousel › Basic carousel elements › Each slide has an accessible name: If unique names that identify the slide content are not available, a number and set size can serve as a meaningful alternative, e.g., \"3 of 10\". Note: Normally, including set position and size information in an accessible name is not appropriate. An exception is helpful in this implementation because group elements do not support aria-setsize or aria-posinset. The tabbed carousel implementation pattern does not have this limitation.":
      { tests: [[unit("carousel"), "names each slide by its place among the slides"]] },
    "carousel › Basic carousel elements › Each slide has an accessible name: Note that since the aria-roledescription is set to \"slide\", the label does not contain the word \"slide.\"":
      { tests: [[unit("carousel"), "names each slide by its place among the slides"]] },
    "carousel › Basic carousel elements › Optionally, an element wrapping the set of slide elements has aria-atomic set to false and aria-live set to: off: if the carousel is automatically rotating.":
      { tests: [[unit("carousel"), "stays quiet while an autoplay plugin moves the slides"], [unit("carousel"), "speaks again when the plugin reports that it stopped, and goes quiet when it plays"]] },
    "carousel › Basic carousel elements › Optionally, an element wrapping the set of slide elements has aria-atomic set to false and aria-live set to: polite: if the carousel is NOT automatically rotating.":
      { tests: [[unit("carousel"), "lets a screen reader say the slide that arrives"]] },
    "carousel › Tabbed Carousel Elements › The structure of a tabbed carousel is the same as a basic carousel except that:":
      { skip: "the tabbed style is not built: ours is the basic carousel, and the grouped one with CarouselDots, whose dots are buttons" },
    "carousel › Tabbed Carousel Elements › Each slide container has role tabpanel in lieu of group, and it does not have the aria-roledescription property.":
      { skip: "the tabbed style is not built: ours is the basic carousel, and the grouped one with CarouselDots, whose dots are buttons" },
    "carousel › Tabbed Carousel Elements › It has slide picker controls implemented using the tabs pattern where: Each control is a tab element, so activating a tab displays the slide associated with that tab.":
      { skip: "the tabbed style is not built: ours is the basic carousel, and the grouped one with CarouselDots, whose dots are buttons" },
    "carousel › Tabbed Carousel Elements › It has slide picker controls implemented using the tabs pattern where: The accessible name of each tab indicates which slide it will display by including the name or number of the slide, e.g., \"Slide 3\". Slide names are preferable if each slide has a unique name.":
      { skip: "the tabbed style is not built: ours is the basic carousel, and the grouped one with CarouselDots, whose dots are buttons" },
    "carousel › Tabbed Carousel Elements › It has slide picker controls implemented using the tabs pattern where: The set of controls is grouped in a tablist element with an accessible name provided by the value of aria-label that identifies the purpose of the tabs, e.g., \"Choose slide to display.\"":
      { skip: "the tabbed style is not built: ours is the basic carousel, and the grouped one with CarouselDots, whose dots are buttons" },
    "carousel › Tabbed Carousel Elements › It has slide picker controls implemented using the tabs pattern where: The tab, tablist, and tabpanel implement the properties specified in the tabs pattern.":
      { skip: "the tabbed style is not built: ours is the basic carousel, and the grouped one with CarouselDots, whose dots are buttons" },
    "carousel › Grouped Carousel Elements › A grouped carousel has the same structure as a basic carousel, but it also includes slide picker controls where:":
      { tests: [[unit("carousel"), "draws one dot for each stop, in a named group"]] },
    "carousel › Grouped Carousel Elements › The set of slide picker controls is contained in an element with role group.":
      { tests: [[unit("carousel"), "draws one dot for each stop, in a named group"]] },
    "carousel › Grouped Carousel Elements › The group containing the picker controls has an accessible label provided by the value of aria-label that identifies the purpose of the controls, e.g., \"Choose slide to display.\"":
      { tests: [[unit("carousel"), "draws one dot for each stop, in a named group"], [unit("carousel"), "names the dots and the group in your words"]] },
    "carousel › Grouped Carousel Elements › Each picker control is a native button element (recommended) or implements the button pattern.":
      { tests: [[unit("carousel"), "keeps every dot a real button that stays in the Tab order"]] },
    "carousel › Grouped Carousel Elements › The accessible name of each picker button matches the name of the slide it displays. One technique for accomplishing this is to set aria-labelledby to a value that references the slide group element.":
      { tests: [[unit("carousel"), "names the dots and the group in your words"], [unit("carousel"), "draws one dot for each stop, in a named group"]] },
    "carousel › Grouped Carousel Elements › The picker button representing the currently displayed slide has the property aria-disabled set to true. Note: aria-disabled is preferable to the HTML disabled attribute because this is a circumstance where screen reader users benefit from the disabled button being included in the page Tab sequence.":
      { tests: [[unit("carousel"), "marks the dot of the slide that shows as current, and no other"]] },
  },
  tree: {
    "treeview › For a vertically oriented tree:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "treeview › When a single-select tree receives focus: If none of the nodes are selected before the tree receives focus, focus is set on the first node.":
      { tests: [[unit("tree"), "is one Tab stop, on the first item"]] },
    "treeview › When a single-select tree receives focus: If a node is selected before the tree receives focus, focus is set on the selected node.":
      { tests: [[unit("tree"), "lands on the selected item when Tab enters the tree"], [unit("tree"), "marks the current page and lands on it when Tab enters the tree"]] },
    "treeview › When a multi-select tree receives focus: If none of the nodes are selected before the tree receives focus, focus is set on the first node.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › When a multi-select tree receives focus: If one or more nodes are selected before the tree receives focus, focus is set on the first selected node.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › Right arrow: When focus is on a closed node, opens the node; focus does not move.":
      { tests: [[unit("tree"), "opens a shut branch on ArrowRight, then moves to its first item"]] },
    "treeview › Right arrow: When focus is on a open node, moves focus to the first child node.":
      { tests: [[unit("tree"), "opens a shut branch on ArrowRight, then moves to its first item"]] },
    "treeview › Right arrow: When focus is on an end node, does nothing.":
      { tests: [[unit("tree"), "does nothing on ArrowRight at an item with nothing under it"]] },
    "treeview › Left arrow: When focus is on an open node, closes the node.":
      { tests: [[unit("tree"), "closes an open branch on ArrowLeft, and moves from a child to its parent"]] },
    "treeview › Left arrow: When focus is on a child node that is also either an end node or a closed node, moves focus to its parent node.":
      { tests: [[unit("tree"), "closes an open branch on ArrowLeft, and moves from a child to its parent"]] },
    "treeview › Left arrow: When focus is on a root node that is also either an end node or a closed node, does nothing.":
      { tests: [[unit("tree"), "closes an open branch on ArrowLeft, and moves from a child to its parent"]] },
    "treeview › Down Arrow: Moves focus to the next node that is focusable without opening or closing a node.":
      { tests: [[unit("tree"), "moves through the visible items with ArrowDown and ArrowUp, in and out of open branches"]] },
    "treeview › Up Arrow: Moves focus to the previous node that is focusable without opening or closing a node.":
      { tests: [[unit("tree"), "moves through the visible items with ArrowDown and ArrowUp, in and out of open branches"]] },
    "treeview › Home: Moves focus to the first node in the tree without opening or closing a node.":
      { tests: [[unit("tree"), "goes to the first item on Home and the last visible one on End"]] },
    "treeview › End: Moves focus to the last node in the tree that is focusable without opening a node.":
      { tests: [[unit("tree"), "goes to the first item on Home and the last visible one on End"]] },
    "treeview › Enter: activates a node, i.e., performs its default action. For parent nodes, one possible default action is to open or close the node. In single-select trees where selection does not follow focus (see note below), the default action is typically to select the focused node.":
      { tests: [[unit("tree"), "selects on a press, on Enter and on Space, one item at a time"], [unit("tree"), "opens and closes a branch on Enter when there is nothing to select"], [unit("tree"), "follows the focused link on Enter"]] },
    "treeview › Type-ahead is recommended for all trees, especially for trees with more than 7 root nodes: Type a character: focus moves to the next node with a name that starts with the typed character.":
      { tests: [[unit("tree"), "jumps to the next item that starts with a typed letter, and to a longer match when letters come quickly"]] },
    "treeview › Type-ahead is recommended for all trees, especially for trees with more than 7 root nodes: Type multiple characters in rapid succession: focus moves to the next node with a name that starts with the string of characters typed.":
      { tests: [[unit("tree"), "jumps to the next item that starts with a typed letter, and to a longer match when letters come quickly"]] },
    "treeview › * (Optional): Expands all siblings that are at the same level as the current node.":
      { tests: [[unit("tree"), "opens every branch beside the focused item on an asterisk"]] },
    "treeview › Selection in multi-select trees: Authors may implement either of two interaction models to support multiple selection: a recommended model that does not require the user to hold a modifier key, such as Shift or Control, while navigating the list or an alternative model that does require modifier keys to be held while navigating in order to avoid losing selection states.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › Recommended selection model -- holding a modifier key while moving focus is not necessary: Space: Toggles the selection state of the focused node.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › Recommended selection model -- holding a modifier key while moving focus is not necessary: Shift + Down Arrow (Optional): Moves focus to and toggles the selection state of the next node.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › Recommended selection model -- holding a modifier key while moving focus is not necessary: Shift + Up Arrow (Optional): Moves focus to and toggles the selection state of the previous node.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › Recommended selection model -- holding a modifier key while moving focus is not necessary: Shift + Space (Optional): Selects contiguous nodes from the most recently selected node to the current node.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › Recommended selection model -- holding a modifier key while moving focus is not necessary: Control + Shift + Home (Optional): Selects the node with focus and all nodes up to the first node. Optionally, moves focus to the first node.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › Recommended selection model -- holding a modifier key while moving focus is not necessary: Control + Shift + End (Optional): Selects the node with focus and all nodes down to the last node. Optionally, moves focus to the last node.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › Recommended selection model -- holding a modifier key while moving focus is not necessary: Control + A (Optional): Selects all nodes in the tree. Optionally, if all nodes are selected, it can also unselect all nodes.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › Alternative selection model -- Moving focus without holding the Shift or Control modifier unselects all selected nodes except for the focused node: Shift + Down Arrow: Moves focus to and toggles the selection state of the next node.":
      { skip: "a model for multiple selection, which the tree does not have" },
    "treeview › Alternative selection model -- Moving focus without holding the Shift or Control modifier unselects all selected nodes except for the focused node: Shift + Up Arrow: Moves focus to and toggles the selection state of the previous node.":
      { skip: "a model for multiple selection, which the tree does not have" },
    "treeview › Alternative selection model -- Moving focus without holding the Shift or Control modifier unselects all selected nodes except for the focused node: Control + Down Arrow: Without changing the selection state, moves focus to the next node.":
      { skip: "a model for multiple selection, which the tree does not have" },
    "treeview › Alternative selection model -- Moving focus without holding the Shift or Control modifier unselects all selected nodes except for the focused node: Control + Up Arrow: Without changing the selection state, moves focus to the previous node.":
      { skip: "a model for multiple selection, which the tree does not have" },
    "treeview › Alternative selection model -- Moving focus without holding the Shift or Control modifier unselects all selected nodes except for the focused node: Control + Space: Toggles the selection state of the focused node.":
      { skip: "a model for multiple selection, which the tree does not have" },
    "treeview › Alternative selection model -- Moving focus without holding the Shift or Control modifier unselects all selected nodes except for the focused node: Shift + Space (Optional): Selects contiguous nodes from the most recently selected node to the current node.":
      { skip: "a model for multiple selection, which the tree does not have" },
    "treeview › Alternative selection model -- Moving focus without holding the Shift or Control modifier unselects all selected nodes except for the focused node: Control + Shift + Home (Optional): Selects the node with focus and all nodes up to the first node. Optionally, moves focus to the first node.":
      { skip: "a model for multiple selection, which the tree does not have" },
    "treeview › Alternative selection model -- Moving focus without holding the Shift or Control modifier unselects all selected nodes except for the focused node: Control + Shift + End (Optional): Selects the node with focus and all nodes down to the last node. Optionally, moves focus to the last node.":
      { skip: "a model for multiple selection, which the tree does not have" },
    "treeview › Alternative selection model -- Moving focus without holding the Shift or Control modifier unselects all selected nodes except for the focused node: Control + A (Optional): Selects all nodes in the tree. Optionally, if all nodes are selected, it can also unselect all nodes.":
      { skip: "a model for multiple selection, which the tree does not have" },
    "treeview › Note › DOM focus (the active element) is functionally distinct from the selected state. For more details, see this description of differences between focus and selection.":
      { tests: [[unit("tree"), "does not select as the arrow keys move"]] },
    "treeview › Note › The tree role supports the aria-activedescendant property, which provides an alternative to moving DOM focus among treeitem elements when implementing keyboard navigation. For details, see Managing Focus in Composites Using aria-activedescendant.":
      { skip: "an alternative we do not use: focus itself moves between the items (one Tab stop, tested)" },
    "treeview › Note › In a single-select tree, moving focus may optionally unselect the previously selected node and select the newly focused node. This model of selection is known as \"selection follows focus\". Having selection follow focus can be very helpful in some circumstances and can severely degrade accessibility in others. For additional guidance, see Deciding When to Make Selection Automatically Follow Focus.":
      { tests: [[unit("tree"), "does not select as the arrow keys move"]] },
    "treeview › Note › If selecting or unselecting all nodes is an important function, implementing separate controls for these actions, such as buttons for \"Select All\" and \"Unselect All\", significantly improves accessibility.":
      { skip: "a tree selects one item at a time (or none): there is no multiple selection to move through" },
    "treeview › Note › If the nodes in a tree are arranged horizontally: Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "the tree is vertical only" },
    "treeview › Note › If the nodes in a tree are arranged horizontally: Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "the tree is vertical only" },
    "treeview › All tree nodes are contained in or owned by an element with role tree.":
      { tests: [[unit("tree"), "is a named tree of items, each with its level, in a list"], [unit("tree"), "passes the WAI-ARIA tree view pattern"]] },
    "treeview › Each element serving as a tree node has role treeitem.":
      { tests: [[unit("tree"), "is a named tree of items, each with its level, in a list"]] },
    "treeview › Each root node is contained in the element with role tree or referenced by an aria-owns property set on the tree element.":
      { tests: [[unit("tree"), "is a named tree of items, each with its level, in a list"]] },
    "treeview › Each parent node contains or owns an element with role group.":
      { tests: [[unit("tree"), "keeps a shut branch's items out of the page, behind an empty hidden group"], [unit("tree"), "says which items are branches and whether each is open"]] },
    "treeview › Each child node is contained in or owned by an element with role group that is contained in or owned by the node that serves as the parent of that child.":
      { tests: [[unit("tree"), "is a named tree of items, each with its level, in a list"]] },
    "treeview › Each element with role treeitem that serves as a parent node has aria-expanded set to false when the node is in a closed state and set to true when the node is in an open state. End nodes do not have the aria-expanded attribute because, if they were to have it, they would be incorrectly described to assistive technologies as parent nodes.":
      { tests: [[unit("tree"), "says which items are branches and whether each is open"]] },
    "treeview › If the tree supports selection of more than one node, the element with role tree has aria-multiselectable set to true. Otherwise, aria-multiselectable is either set to false or the default value of false is implied.":
      { skip: "one item at a time: the attribute is left out, which is its false" },
    "treeview › The selection state of each selectable node is indicated with either aria-selected or aria-checked: If the selection state is indicated with aria-selected, then aria-checked is not specified for any nodes. Alternatively, if the selection state is indicated with aria-checked, then aria-selected is not specified for any nodes. See notes below regarding considerations for which property to use and for details of the unusual conditions that might allow for both properties in the same tree.":
      { tests: [[unit("tree"), "selects on a press, on Enter and on Space, one item at a time"]] },
    "treeview › The selection state of each selectable node is indicated with either aria-selected or aria-checked: If any nodes are selected, each selected node has either aria-selected or aria-checked set to true. No more than one node is selected at a time if the element with role tree does not have aria-multiselectable set to true.":
      { skip: "one item at a time: the attribute is left out, which is its false" },
    "treeview › The selection state of each selectable node is indicated with either aria-selected or aria-checked: All nodes that are selectable but not selected have either aria-selected or aria-checked set to false.":
      { tests: [[unit("tree"), "selects on a press, on Enter and on Space, one item at a time"]] },
    "treeview › The selection state of each selectable node is indicated with either aria-selected or aria-checked: If the tree contains nodes that are not selectable, neither aria-selected nor aria-checked is present on those nodes.":
      { tests: [[unit("tree"), "has no selection at all with mode none"], [unit("tree"), "cannot be selected or opened, by pointer or by keyboard"]] },
    "treeview › The selection state of each selectable node is indicated with either aria-selected or aria-checked: Note that except in trees where selection follows focus, the selected state is distinct from focus. For more details, see this description of differences between focus and selection and Deciding When to Make Selection Automatically Follow Focus.":
      { tests: [[unit("tree"), "does not select as the arrow keys move"]] },
    "treeview › The element with role tree has either a visible label referenced by aria-labelledby or a value specified for aria-label.":
      { tests: [[unit("tree"), "is a named tree of items, each with its level, in a list"], [unit("tree"), "warns when nothing names the tree, and not when aria-label or aria-labelledby does"]] },
    "treeview › If the complete set of available nodes is not present in the DOM due to dynamic loading as the user moves focus in or scrolls the tree, each node has aria-level, aria-setsize, and aria-posinset specified.":
      { skip: "a shut branch's items are not in the page, and every open one's are: nothing loads as the tree scrolls, so level, set size and position come from the markup" },
    "treeview › If the tree element is horizontally oriented, it has aria-orientation set to horizontal. The default value of aria-orientation for a tree is vertical.":
      { skip: "the tree is vertical, the role's default, so the attribute is left out" },
    "treeview › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: Some design systems use aria-selected for single-select widgets and aria-checked for multi-select widgets. In the absence of factors that would make an alternative convention more appropriate, this is a recommended convention.":
      { skip: "advice on choosing aria-selected or aria-checked; ours uses aria-selected, and aria-current for the page a link tree is on" },
    "treeview › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: The language of instructions and the appearance of the interface might suggest one attribute is more appropriate than the other. For instance, do instructions say to select items? Or, is the visual indicator of selection a check mark?":
      { skip: "advice on choosing aria-selected or aria-checked; ours uses aria-selected, and aria-current for the page a link tree is on" },
    "treeview › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: It is important to adopt a consistent convention for selection models across a site or app.":
      { skip: "advice on choosing aria-selected or aria-checked; ours uses aria-selected, and aria-current for the page a link tree is on" },
    "treeview › Note › Conditions that would permit a tree to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a tree widget that would have the need for more than one type of state. If both states were to be used within a tree, all the following conditions need to be satisfied: The meaning and purpose of aria-selected is different from the meaning and purpose of aria-checked in the user interface.":
      { skip: "ours never mixes the two: aria-selected only" },
    "treeview › Note › Conditions that would permit a tree to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a tree widget that would have the need for more than one type of state. If both states were to be used within a tree, all the following conditions need to be satisfied: The user interface makes the meaning and purpose of each state apparent.":
      { skip: "ours never mixes the two: aria-selected only" },
    "treeview › Note › Conditions that would permit a tree to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a tree widget that would have the need for more than one type of state. If both states were to be used within a tree, all the following conditions need to be satisfied: The user interface provides a separate method for controlling each state.":
      { skip: "ours never mixes the two: aria-selected only" },
    "treeview › Note › If aria-owns is set on the tree container to include elements that are not DOM children of the container, those elements will appear in the reading order in the sequence they are referenced and after any items that are DOM children. Scripts that manage focus need to ensure the visual focus order matches this assistive technology reading order.":
      { skip: "aria-owns is not used: every item is a DOM child of the tree or of its branch's group" },
  },
  listbox: {
    "listbox › For a vertically oriented listbox:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "listbox › When a single-select listbox receives focus: If none of the options are selected before the listbox receives focus, the first option receives focus. Optionally, the first option may be automatically selected.":
      { tests: [[unit("listbox"), "is one Tab stop: the chosen option, or the first"]] },
    "listbox › When a single-select listbox receives focus: If an option is selected before the listbox receives focus, focus is set on the selected option.":
      { tests: [[unit("listbox"), "is one Tab stop: the chosen option, or the first"]] },
    "listbox › When a multi-select listbox receives focus: If none of the options are selected before the listbox receives focus, focus is set on the first option and there is no automatic change in the selection state.":
      { tests: [[unit("listbox"), "enters a multiple list on the first option with nothing chosen, choosing nothing, and on its first chosen one otherwise"]] },
    "listbox › When a multi-select listbox receives focus: If one or more options are selected before the listbox receives focus, focus is set on the first option in the list that is selected.":
      { tests: [[unit("listbox"), "enters a multiple list on the first option with nothing chosen, choosing nothing, and on its first chosen one otherwise"]] },
    "listbox › Down Arrow: Moves focus to the next option. Optionally, in a single-select listbox, selection may also move with focus.":
      { tests: [[unit("listbox"), "chooses as the arrow keys, Home and End move"], [unit("listbox"), "turns an option on and off with a press and with Space, while the arrow keys only move"]] },
    "listbox › Up Arrow: Moves focus to the previous option. Optionally, in a single-select listbox, selection may also move with focus.":
      { tests: [[unit("listbox"), "chooses as the arrow keys, Home and End move"], [unit("listbox"), "turns an option on and off with a press and with Space, while the arrow keys only move"]] },
    "listbox › Home (Optional): Moves focus to first option. Optionally, in a single-select listbox, selection may also move with focus. Supporting this key is strongly recommended for lists with more than five options.":
      { tests: [[unit("listbox"), "chooses as the arrow keys, Home and End move"], [unit("listbox"), "turns an option on and off with a press and with Space, while the arrow keys only move"]] },
    "listbox › End (Optional): Moves focus to last option. Optionally, in a single-select listbox, selection may also move with focus. Supporting this key is strongly recommended for lists with more than five options.":
      { tests: [[unit("listbox"), "chooses as the arrow keys, Home and End move"], [unit("listbox"), "turns an option on and off with a press and with Space, while the arrow keys only move"]] },
    "listbox › Type-ahead is recommended for all listboxes, especially those with more than seven options: Type a character: focus moves to the next item with a name that starts with the typed character.":
      { tests: [[unit("listbox"), "jumps to the option that starts with a typed letter, and chooses it"]] },
    "listbox › Type-ahead is recommended for all listboxes, especially those with more than seven options: Type multiple characters in rapid succession: focus moves to the next item with a name that starts with the string of characters typed.":
      { tests: [[unit("listbox"), "jumps to the option that starts with a typed letter, and chooses it"]] },
    "listbox › Multiple Selection: Authors may implement either of two interaction models to support multiple selection: a recommended model that does not require the user to hold a modifier key, such as Shift or Control, while navigating the list or an alternative model that does require modifier keys to be held while navigating in order to avoid losing selection states.":
      { tests: [[unit("listbox"), "turns an option on and off with a press and with Space, while the arrow keys only move"]] },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Space: changes the selection state of the focused option.":
      { tests: [[unit("listbox"), "turns an option on and off with a press and with Space, while the arrow keys only move"]] },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Shift + Down Arrow (Optional): Moves focus to and toggles the selected state of the next option.":
      { skip: "optional; not built yet: Shift with a press chooses a range (tested), Shift with the keys does not. The docs page says so" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Shift + Up Arrow (Optional): Moves focus to and toggles the selected state of the previous option.":
      { skip: "optional; not built yet: Shift with a press chooses a range (tested), Shift with the keys does not. The docs page says so" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Shift + Space (Optional): Selects contiguous items from the most recently selected item to the focused item.":
      { skip: "optional; not built yet: Shift with a press chooses a range (tested), Shift with the keys does not. The docs page says so" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Control + Shift + Home (Optional): Selects the focused option and all options up to the first option. Optionally, moves focus to the first option.":
      { skip: "optional; not built yet: Shift with a press chooses a range (tested), Shift with the keys does not. The docs page says so" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Control + Shift + End (Optional): Selects the focused option and all options down to the last option. Optionally, moves focus to the last option.":
      { skip: "optional; not built yet: Shift with a press chooses a range (tested), Shift with the keys does not. The docs page says so" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Control + A (Optional): Selects all options in the list. Optionally, if all options are selected, it may also unselect all options.":
      { tests: [[unit("listbox"), "chooses every option on Ctrl or Command with A, and none when all are chosen"]] },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Shift + Down Arrow: Moves focus to and toggles the selection state of the next option.":
      { skip: "the other of the two models the pattern offers; ours is the recommended one, where no modifier is needed to move without losing the choices" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Shift + Up Arrow: Moves focus to and toggles the selection state of the previous option.":
      { skip: "the other of the two models the pattern offers; ours is the recommended one, where no modifier is needed to move without losing the choices" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Down Arrow: Moves focus to the next option without changing its selection state.":
      { tests: [[unit("listbox"), "chooses as the arrow keys, Home and End move"], [unit("listbox"), "turns an option on and off with a press and with Space, while the arrow keys only move"]] },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Up Arrow: Moves focus to the previous option without changing its selection state.":
      { tests: [[unit("listbox"), "chooses as the arrow keys, Home and End move"], [unit("listbox"), "turns an option on and off with a press and with Space, while the arrow keys only move"]] },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Space Changes the selection state of the focused option.":
      { skip: "the other of the two models the pattern offers; ours is the recommended one, where no modifier is needed to move without losing the choices" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Shift + Space (Optional): Selects contiguous items from the most recently selected item to the focused item.":
      { skip: "the other of the two models the pattern offers; ours is the recommended one, where no modifier is needed to move without losing the choices" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Shift + Home (Optional): Selects the focused option and all options up to the first option. Optionally, moves focus to the first option.":
      { skip: "the other of the two models the pattern offers; ours is the recommended one, where no modifier is needed to move without losing the choices" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Shift + End (Optional): Selects the focused option and all options down to the last option. Optionally, moves focus to the last option.":
      { skip: "the other of the two models the pattern offers; ours is the recommended one, where no modifier is needed to move without losing the choices" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + A (Optional): Selects all options in the list. Optionally, if all options are selected, it may also unselect all options.":
      { skip: "the other of the two models the pattern offers; ours is the recommended one, where no modifier is needed to move without losing the choices" },
    "listbox › Note › DOM focus (the active element) is functionally distinct from the selected state. For more details, see this description of differences between focus and selection.":
      { tests: [[unit("listbox"), "turns an option on and off with a press and with Space, while the arrow keys only move"], [unit("listbox"), "keeps a disabled option on the arrows' path and never chooses it"]] },
    "listbox › Note › The listbox role supports the aria-activedescendant property, which provides an alternative to moving DOM focus among option elements when implementing keyboard navigation. For details, see Managing Focus in Composites Using aria-activedescendant.":
      { skip: "an alternative we do not use: focus itself moves between the options (one Tab stop, tested)" },
    "listbox › Note › In a single-select listbox, moving focus may optionally unselect the previously selected option and select the newly focused option. This model of selection is known as \"selection follows focus\". Having selection follow focus can be very helpful in some circumstances and can severely degrade accessibility in others. For additional guidance, see Deciding When to Make Selection Automatically Follow Focus.":
      { tests: [[unit("listbox"), "chooses as the arrow keys, Home and End move"]] },
    "listbox › Note › If selecting or unselecting all options is an important function, implementing separate controls for these actions, such as buttons for \"Select All\" and \"Unselect All\", significantly improves accessibility.":
      { skip: "advice for a page; Ctrl or Command with A is built and tested, a Select all button is the page's" },
    "listbox › Note › If the options in a listbox are arranged horizontally: Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "the list is vertical only; a row of choices is a Toggle Group or a Segmented Control" },
    "listbox › Note › If the options in a listbox are arranged horizontally: Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "the list is vertical only; a row of choices is a Toggle Group or a Segmented Control" },
    "listbox › An element that contains or owns all the listbox options has role listbox.":
      { tests: [[unit("listbox"), "is a named list box of options, each saying whether it is chosen"], [unit("listbox"), "passes the WAI-ARIA listbox pattern, single and multiple"]] },
    "listbox › Each option in the listbox has role option and is contained in or owned by either: The element with role listbox.":
      { tests: [[unit("listbox"), "is a named list box of options, each saying whether it is chosen"]] },
    "listbox › Each option in the listbox has role option and is contained in or owned by either: An element with role group that is contained in or owned by the element with role listbox.":
      { tests: [[unit("listbox"), "names a group by its label"]] },
    "listbox › Options contained in a group are referred to as grouped options and form what is called an option group. If a listbox contains grouped options, then: All option groups contain at least one option.":
      { tests: [[unit("listbox"), "names a group by its label"]] },
    "listbox › Options contained in a group are referred to as grouped options and form what is called an option group. If a listbox contains grouped options, then: Each option group has an accessible name provided via aria-label or aria-labelledby.":
      { tests: [[unit("listbox"), "names a group by its label"]] },
    "listbox › If the element with role listbox is not part of another widget, such as a combobox, then it has either a visible label referenced by aria-labelledby or a value specified for aria-label.":
      { tests: [[unit("listbox"), "is a named list box of options, each saying whether it is chosen"], [unit("listbox"), "warns when nothing names the list, and not when something does"]] },
    "listbox › If the listbox supports selection of more than one option, the element with role listbox has aria-multiselectable set to true. Otherwise, aria-multiselectable is either set to false or the default value of false is implied.":
      { tests: [[unit("listbox"), "says it takes several choices"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: If the selection state is indicated with aria-selected, then aria-checked is not specified for any options. Alternatively, if the selection state is indicated with aria-checked, then aria-selected is not specified for any options. See notes below regarding considerations for which property to use and for details of the unusual conditions that might allow for both properties in the same listbox.":
      { tests: [[unit("listbox"), "is a named list box of options, each saying whether it is chosen"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: If any options are selected, each selected option has either aria-selected or aria-checked set to true. No more than one option is selected at a time if the element with role listbox does not have aria-multiselectable set to true.":
      { tests: [[unit("listbox"), "says it takes several choices"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: All options that are selectable but not selected have either aria-selected or aria-checked set to false.":
      { tests: [[unit("listbox"), "is a named list box of options, each saying whether it is chosen"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: Note that except in listboxes where selection follows focus, the selected state is distinct from focus. For more details, see this description of differences between focus and selection and Deciding When to Make Selection Automatically Follow Focus.":
      { tests: [[unit("listbox"), "turns an option on and off with a press and with Space, while the arrow keys only move"]] },
    "listbox › If the complete set of available options is not present in the DOM due to dynamic loading as the user scrolls, their aria-setsize and aria-posinset attributes are set appropriately.":
      { skip: "every option is in the page; there is no loading as the list scrolls" },
    "listbox › If options are arranged horizontally, the element with role listbox has aria-orientation set to horizontal. The default value of aria-orientation for listbox is vertical.":
      { skip: "the list is vertical only; a row of choices is a Toggle Group or a Segmented Control" },
    "listbox › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: Some design systems use aria-selected for single-select widgets and aria-checked for multi-select widgets. In the absence of factors that would make an alternative convention more appropriate, this is a recommended convention.":
      { skip: "advice on choosing aria-selected or aria-checked; ours uses aria-selected throughout, as Select and Combobox" },
    "listbox › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: The language of instructions and the appearance of the interface might suggest one attribute is more appropriate than the other. For instance, do instructions say to select items? Or, is the visual indicator of selection a check mark?":
      { skip: "advice on choosing aria-selected or aria-checked; ours uses aria-selected throughout, as Select and Combobox" },
    "listbox › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: It is important to adopt a consistent convention for selection models across a site or app.":
      { skip: "advice on choosing aria-selected or aria-checked; ours uses aria-selected throughout, as Select and Combobox" },
    "listbox › Note › Conditions that would permit a listbox to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a listbox widget that would have the need for more than one type of state. If both states were to be used within a listbox, all the following conditions need to be satisfied: The meaning and purpose of aria-selected is different from the meaning and purpose of aria-checked in the user interface.":
      { skip: "ours never mixes the two: aria-selected only" },
    "listbox › Note › Conditions that would permit a listbox to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a listbox widget that would have the need for more than one type of state. If both states were to be used within a listbox, all the following conditions need to be satisfied: The user interface makes the meaning and purpose of each state apparent.":
      { skip: "ours never mixes the two: aria-selected only" },
    "listbox › Note › Conditions that would permit a listbox to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a listbox widget that would have the need for more than one type of state. If both states were to be used within a listbox, all the following conditions need to be satisfied: The user interface provides a separate method for controlling each state.":
      { skip: "ours never mixes the two: aria-selected only" },
    "listbox › Note › If aria-owns is set on the listbox element to include elements that are not DOM children of the container, those elements will appear in the reading order in the sequence they are referenced and after any items that are DOM children. Scripts that manage focus need to ensure the visual focus order matches this assistive technology reading order.":
      { skip: "aria-owns is not used: every option is a DOM child of the list or of its group" },
  },
  resizable: {
    "windowsplitter › Left Arrow: Moves a vertical splitter to the left.":
      { tests: [[unit("resizable"), "moves the line with the arrow keys along its axis"]] },
    "windowsplitter › Right Arrow: Moves a vertical splitter to the right.":
      { tests: [[unit("resizable"), "moves the line with the arrow keys along its axis"]] },
    "windowsplitter › Up Arrow: Moves a horizontal splitter up.":
      { tests: [[unit("resizable"), "moves a stacked line with ArrowUp and ArrowDown"]] },
    "windowsplitter › Down Arrow: Moves a horizontal splitter down.":
      { tests: [[unit("resizable"), "moves a stacked line with ArrowUp and ArrowDown"]] },
    "windowsplitter › Enter: If the primary pane is not collapsed, collapses the pane. If the pane is collapsed, restores the splitter to its previous position.":
      { tests: [[unit("resizable"), "closes a collapsible panel on Enter and opens it again"]] },
    "windowsplitter › Home (Optional): Moves splitter to the position that gives the primary pane its smallest allowed size. This may completely collapse the primary pane.":
      { tests: [[unit("resizable"), "takes the panel to its smallest size on Home and its largest on End"]] },
    "windowsplitter › End (Optional): Moves splitter to the position that gives the primary pane its largest allowed size. This may completely collapse the secondary pane.":
      { tests: [[unit("resizable"), "takes the panel to its smallest size on Home and its largest on End"]] },
    "windowsplitter › F6 (Optional): Cycle through window panes.":
      { tests: [["e2e/resizable.spec.ts", "moves focus to the next line with F6, round from the last to the first"]] },
    "windowsplitter › Note › A fixed size splitter omits implementation of the arrow keys.":
      { skip: "every handle of ours moves; a line that never moves is a Separator" },
    "windowsplitter › The element that serves as the focusable splitter has role separator.":
      { tests: [[unit("resizable"), "is a named separator with a value between the first panel's smallest and largest size"]] },
    "windowsplitter › The separator element has the aria-valuenow property set to a decimal value representing the current position of the separator.":
      { tests: [[unit("resizable"), "is a named separator with a value between the first panel's smallest and largest size"]] },
    "windowsplitter › The separator element has the aria-valuemin property set to a decimal value that represents the position where the primary pane has its minimum size. This is typically 0.":
      { tests: [[unit("resizable"), "is a named separator with a value between the first panel's smallest and largest size"]] },
    "windowsplitter › The separator element has the aria-valuemax property set to a decimal value that represents the position where the primary pane has its maximum size. This is typically 100.":
      { tests: [[unit("resizable"), "is a named separator with a value between the first panel's smallest and largest size"]] },
    "windowsplitter › If the primary pane has a visible label, it is referenced by aria-labelledby on the separator element. Otherwise, the separator element has a label provided by aria-label.":
      { tests: [[unit("resizable"), "warns when nothing names a handle, and not when aria-label or aria-labelledby does"], [unit("resizable"), "is a named separator with a value between the first panel's smallest and largest size"]] },
    "windowsplitter › The separator element has aria-controls referring to the primary pane.":
      { tests: [["e2e/resizable.spec.ts", "points each line at the panel before it with aria-controls"]] },
  },
  rating: {
    "radio-group › For Radio Groups Not Contained in a Toolbar › This section describes the keyboard interaction implemented for most radio groups. For the special case of a radio group nested inside a toolbar, use the keyboard interaction described in the following section.":
      { skip: "introduces the lines under it, each mapped on its own" },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Tab and Shift + Tab: Move focus into and out of the radio group. When focus moves into a radio group: If a radio button is checked, focus is set on the checked button.":
      { tests: [[unit("rating"), "is one Tab stop, on the checked star"]] },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Tab and Shift + Tab: Move focus into and out of the radio group. When focus moves into a radio group: If none of the radio buttons are checked, focus is set on the first radio button in the group.":
      { tests: [[unit("rating"), "enters on the first star when there is no score, and Shift+Tab comes back to the star left"]] },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Space: checks the focused radio button if it is not already checked.":
      { tests: [[unit("rating"), "checks the focused star with Space when there is no score"]] },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Right Arrow and Down Arrow: move focus to the next radio button in the group, uncheck the previously focused button, and check the newly focused button. If focus is on the last button, focus moves to the first button.":
      { tests: [[unit("rating"), "raises and lowers the score with the arrow keys"], [unit("rating"), "goes round at the ends: past the last star to the first, and back from the first to the last"]] },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Left Arrow and Up Arrow: move focus to the previous radio button in the group, uncheck the previously focused button, and check the newly focused button. If focus is on the first button, focus moves to the last button.":
      { tests: [[unit("rating"), "raises and lowers the score with the arrow keys"], [unit("rating"), "goes round at the ends: past the last star to the first, and back from the first to the last"]] },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Note › The initial focus behavior described above differs slightly from the behavior provided by some browsers for native HTML radio groups. In some browsers, if none of the radio buttons are selected, moving focus into the radio group with Shift + Tab will place focus on the last radio button instead of the first radio button.":
      { tests: [[unit("rating"), "enters on the first star when there is no score, and Shift+Tab comes back to the star left"]] },
    "radio-group › For Radio Group Contained in a Toolbar › Because arrow keys are used to navigate among elements of a toolbar and the Tab key moves focus in and out of a toolbar, when a radio group is nested inside a toolbar, the keyboard interaction of the radio group is slightly different from that of a radio group that is not inside of a toolbar. For instance, users need to be able to navigate among all toolbar elements, including the radio buttons, without changing which radio button is checked. So, when navigating through a radio group in a toolbar with arrow keys, the button that is checked does not change. The keyboard interaction of a radio group nested in a toolbar is as follows.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Space: If the focused radio button is not checked, unchecks the currently checked radio button and checks the focused radio button. Otherwise, does nothing.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Enter (optional): If the focused radio button is not checked, unchecks the currently checked radio button and checks the focused radio button. Otherwise, does nothing.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Right Arrow: When focus is on a radio button and that radio button is not the last radio button in the radio group, moves focus to the next radio button.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Right Arrow: When focus is on the last radio button in the radio group and that radio button is not the last element in the toolbar, moves focus to the next element in the toolbar.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Right Arrow: When focus is on the last radio button in the radio group and that radio button is also the last element in the toolbar, moves focus to the first element in the toolbar.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Left Arrow: When focus is on a radio button and that radio button is not the first radio button in the radio group, moves focus to the previous radio button.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Left Arrow: When focus is on the first radio button in the radio group and that radio button is not the first element in the toolbar, moves focus to the previous element in the toolbar.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Left Arrow: When focus is on the first radio button in the radio group and that radio button is also the first element in the toolbar, moves focus to the last element in the toolbar.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Down Arrow (optional): Moves focus to the next radio button in the radio group. If focus is on the last radio button in the radio group, moves focus to the first radio button in the group.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Up Arrow (optional): Moves focus to the previous radio button in the radio group. If focus is on the first radio button in the radio group, moves focus to the last radio button in the group.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Note › Radio buttons in a toolbar are frequently styled in a manner that appears more like toggle buttons. For an example, See the Simple Editor Toolbar Example.":
      { skip: "Rating is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › The radio buttons are contained in or owned by an element with role radiogroup.":
      { tests: [[unit("rating"), "is a named radio group with one radio per star, named by its score"]] },
    "radio-group › Each radio button element has role radio.":
      { tests: [[unit("rating"), "is a named radio group with one radio per star, named by its score"]] },
    "radio-group › If a radio button is checked, the radio element has aria-checked set to true. If it is not checked, it has aria-checked set to false.":
      { tests: [[unit("rating"), "fills every star up to the score and marks them"], [unit("rating"), "starts with nothing checked when there is no score"]] },
    "radio-group › Each radio element is labelled by its content, has a visible label referenced by aria-labelledby, or has a label specified with aria-label.":
      { tests: [[unit("rating"), "is a named radio group with one radio per star, named by its score"], [unit("rating"), "splits each star into two radios, named by their scores"]] },
    "radio-group › The radiogroup element has a visible label referenced by aria-labelledby or has a label specified with aria-label.":
      { tests: [[unit("rating"), "takes its name from a FieldLabel"], [unit("rating"), "warns when nothing names it, and never for a read-only rating, which names itself"]] },
    "radio-group › If elements providing additional information about either the radio group or each radio button are present, those elements are referenced by the radiogroup element or radio elements with the aria-describedby property.":
      { skip: "a rating has no description part of its own; a Field around it describes the group, which is Field's to test" },
  },
  "date-input": {
    "spinbutton › Up Arrow: Increases the value.":
      { tests: [[unit("date-input"), "steps a part with ArrowUp and ArrowDown and wraps around"]] },
    "spinbutton › Down Arrow: Decreases the value.":
      { tests: [[unit("date-input"), "steps a part with ArrowUp and ArrowDown and wraps around"]] },
    "spinbutton › Home: If the spinbutton has a minimum value, sets the value to its minimum.":
      { tests: [[unit("date-input"), "goes to a part's first and last values with Home and End"]] },
    "spinbutton › End: If the spinbutton has a maximum value, sets the value to its maximum.":
      { tests: [[unit("date-input"), "goes to a part's first and last values with Home and End"]] },
    "spinbutton › Page Up (Optional): Increases the value by a larger step than Up Arrow.":
      { tests: [[unit("date-input"), "takes bigger steps with PageUp and PageDown"]] },
    "spinbutton › Page Down (Optional): Decreases the value by a larger step than Down Arrow.":
      { tests: [[unit("date-input"), "takes bigger steps with PageUp and PageDown"]] },
    "spinbutton › If the spinbutton text field allows directly editing the value, the following keys are supported: Standard single line text editing keys appropriate for the device platform (see note below).":
      { skip: "a part is not free text: it takes digits only, as a native date field's parts do, so there is no caret to move or text to select" },
    "spinbutton › If the spinbutton text field allows directly editing the value, the following keys are supported: Printable Characters: Type characters in the textbox. Note that many implementations allow only certain characters as part of the value and prevent input of any other characters. For example, an hour-and-minute spinner would allow only integer values from 0 to 59, the colon ':', and the letters 'AM' and 'PM'. Any other character input does not change the contents of the text field nor the value of the spinbutton.":
      { tests: [[unit("date-input"), "fills each part, moves on and reports the date once"], [unit("date-input"), "fills a part from digits an input method commits"]] },
    "spinbutton › Note › Focus remains on the text field during operation.":
      { tests: [[unit("date-input"), "shows a part as typed until it is done"], [unit("date-input"), "steps a part with ArrowUp and ArrowDown and wraps around"]] },
    "spinbutton › Note › Standard single line text editing keys appropriate for the device platform: include keys for input, cursor movement, selection, and text manipulation.":
      { skip: "describes text editing keys; a part has no free text to edit" },
    "spinbutton › Note › Standard single line text editing keys appropriate for the device platform: Standard key assignments for editing functions depend on the device operating system.":
      { skip: "describes text editing keys; a part has no free text to edit" },
    "spinbutton › Note › Standard single line text editing keys appropriate for the device platform: The most robust approach for providing text editing functions is to rely on browsers, which supply them for HTML inputs with type text and for elements with the contenteditable HTML attribute.":
      { tests: [[unit("date-input"), "shows each unit as a spinbutton in the locale's order"]] },
    "spinbutton › Note › Standard single line text editing keys appropriate for the device platform: IMPORTANT: Be sure that JavaScript does not interfere with browser-provided text editing functions by capturing key events for the keys used to perform them.":
      { skip: "every edit is ours on purpose: the browser never writes a part's text, so a date can never hold letters; Backspace, Delete, paste and an input method's digits are each handled and tested" },
    "spinbutton › The focusable element serving as the spinbutton has role spinbutton. This is typically an element that supports text input.":
      { tests: [[unit("date-input"), "shows each unit as a spinbutton in the locale's order"]] },
    "spinbutton › The spinbutton element has the aria-valuenow property set to a decimal value representing the current value of the spinbutton.":
      { tests: [[unit("date-input"), "names each part and gives its value, range and text"]] },
    "spinbutton › The spinbutton element has the aria-valuemin property set to a decimal value representing the minimum allowed value of the spinbutton if it has a known minimum value.":
      { tests: [[unit("date-input"), "names each part and gives its value, range and text"]] },
    "spinbutton › The spinbutton element has the aria-valuemax property set to a decimal value representing the maximum allowed value of the spinbutton if it has a known maximum value.":
      { tests: [[unit("date-input"), "names each part and gives its value, range and text"]] },
    "spinbutton › If the value of aria-valuenow is not user-friendly, e.g., the day of the week is represented by a number, the aria-valuetext property is set on the spinbutton element to a string that makes the spinbutton value understandable, e.g., \"Monday\".":
      { tests: [[unit("date-input"), "names each part and gives its value, range and text"], [unit("date-input"), "says an empty part is empty and shows the locale's letters for it"], [unit("date-input"), "reads a month by its name too"]] },
    "spinbutton › If the spinbutton has a visible label, it is referenced by aria-labelledby on the spinbutton element. Otherwise, the spinbutton element has a label provided by aria-label.":
      { tests: [[unit("date-input"), "shows each unit as a spinbutton in the locale's order"], [unit("date-input"), "takes its name from the label, which focuses the first part"]] },
    "spinbutton › The spinbutton element has aria-invalid set to true if the value is outside the allowed range. Note that most implementations prevent input of invalid values, but in some scenarios, blocking all invalid input may not be practical.":
      { tests: [[unit("date-input"), "turns invalid with the Field and shows its error"]] },
  },
  calendar: {
    "grid \u203a A grid can be used to present tabular information that has column titles, row titles, or both. The grid pattern is particularly useful if the tabular information is editable or interactive. For example, when data elements are links to more information, rather than presenting them in a static table and including the links in the tab sequence, implementing the grid pattern provides users with intuitive and efficient keyboard navigation of the grid contents as well as a shorter tab sequence for the page. A grid may also offer functions, such as cell content editing, selection, cut, copy, and paste.":
      { skip: "introduces the pattern" },
    "grid \u203a In a grid, every cell contains a focusable element or is itself focusable, regardless of whether the cell content is editable or interactive. There is one exception: if column or row header cells do not provide functions, such as sort or filter, they do not need to be focusable. One reason it is important for all cells to be able to receive or contain keyboard focus is that screen readers will typically be in their application reading mode, rather than their document reading mode, when users are interacting with the grid. While in application mode, a screen reader user hears only focusable elements and content that labels focusable elements. So, screen reader users may unknowingly overlook elements contained in a grid that are either not focusable or not used to label a column or row.":
      { tests: [[unit("calendar"), "is a table of rows and gridcells, the month's grid, every day in a cell"]] },
    "grid \u203a Keyboard Interaction For Data Grids \u203a The following keys provide grid navigation by moving focus among cells of the grid. Implementations of grid make these key commands available when an element in the grid has received focus, e.g., after a user has moved focus to the grid with Tab.":
      { skip: "introduces the lines under it, each mapped on its own" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Right Arrow: Moves focus one cell to the right. If focus is on the right-most cell in the row, focus does not move.":
      { tests: [[unit("calendar"), "Right and Left move a day, and past the month's edge into the next month"]] },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Left Arrow: Moves focus one cell to the left. If focus is on the left-most cell in the row, focus does not move.":
      { tests: [[unit("calendar"), "Right and Left move a day, and past the month's edge into the next month"]] },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Down Arrow: Moves focus one cell down. If focus is on the bottom cell in the column, focus does not move.":
      { tests: [[unit("calendar"), "Down and Up move a week"]] },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Up Arrow: Moves focus one cell up. If focus is on the top cell in the column, focus does not move.":
      { tests: [[unit("calendar"), "Down and Up move a week"]] },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Page Down: Moves focus down an author-determined number of rows, typically scrolling so the bottom row in the currently visible set of rows becomes one of the first visible rows. If focus is in the last row of the grid, focus does not move.":
      { tests: [[unit("calendar"), "Page Down and Page Up move a month, and with Shift a year"]] },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Page Up: Moves focus up an author-determined number of rows, typically scrolling so the top row in the currently visible set of rows becomes one of the last visible rows. If focus is in the first row of the grid, focus does not move.":
      { tests: [[unit("calendar"), "Page Down and Page Up move a month, and with Shift a year"]] },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Home: moves focus to the first cell in the row that contains focus.":
      { tests: [[unit("calendar"), "Home and End go to the first and last day of the week"]] },
    "grid \u203a Keyboard Interaction For Data Grids \u203a End: moves focus to the last cell in the row that contains focus.":
      { tests: [[unit("calendar"), "Home and End go to the first and last day of the week"]] },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Control + Home: moves focus to the first cell in the first row.":
      { skip: "not bound: a month is one short grid, Home and End reach the week's ends and the Page keys the months, as the WAI-ARIA date picker dialog example" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Control + End: moves focus to the last cell in the last row.":
      { skip: "not bound: a month is one short grid, Home and End reach the week's ends and the Page keys the months, as the WAI-ARIA date picker dialog example" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Note \u203a When the above grid navigation keys move focus, whether the focus is set on an element inside the cell or the grid cell depends on cell content. See Whether to Focus on a Cell or an Element Inside It.":
      { tests: [[unit("calendar"), "is a table of rows and gridcells, the month's grid, every day in a cell"], [unit("calendar"), "moves with the arrow keys and picks with Enter"]] },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Note \u203a While navigation keys, such as arrow keys, are moving focus from cell to cell, they are not available to do something like operate a combobox or move an editing caret inside of a cell. If this functionality is needed, see Editing and Navigating Inside a Cell.":
      { skip: "a day holds one button and nothing to operate inside it" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Note \u203a If navigation functions can dynamically add more rows or columns to the DOM, key events that move focus to the beginning or end of the grid, such as Control + End, may move focus to the last row in the DOM rather than the last available row in the back-end data.":
      { skip: "not bound: a month is one short grid, Home and End reach the week's ends and the Page keys the months, as the WAI-ARIA date picker dialog example" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a If a grid supports selection of cells, rows, or columns, the following keys are commonly used for these functions.":
      { skip: "introduces the selection keys below" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Control + Space: selects the column that contains the focus.":
      { skip: "cell, row and column selection are a data grid's; days are picked with Space or Enter, a range by its two ends (tested)" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Shift + Space: Selects the row that contains the focus. If the grid includes a column with checkboxes for selecting rows, this key can serve as a shortcut for checking the box when focus is not on the checkbox.":
      { skip: "cell, row and column selection are a data grid's; days are picked with Space or Enter, a range by its two ends (tested)" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Control + A: Selects all cells.":
      { skip: "cell, row and column selection are a data grid's; days are picked with Space or Enter, a range by its two ends (tested)" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Shift + Right Arrow: Extends selection one cell to the right.":
      { skip: "cell, row and column selection are a data grid's; days are picked with Space or Enter, a range by its two ends (tested)" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Shift + Left Arrow: Extends selection one cell to the left.":
      { skip: "cell, row and column selection are a data grid's; days are picked with Space or Enter, a range by its two ends (tested)" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Shift + Down Arrow: Extends selection one cell down.":
      { skip: "cell, row and column selection are a data grid's; days are picked with Space or Enter, a range by its two ends (tested)" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Shift + Up Arrow: Extends selection one cell up.":
      { skip: "cell, row and column selection are a data grid's; days are picked with Space or Enter, a range by its two ends (tested)" },
    "grid \u203a Keyboard Interaction For Data Grids \u203a Note \u203a See Key Assignment Conventions for Common Functions for cut, copy, and paste key assignments.":
      { skip: "nothing to cut, copy or paste in a calendar" },
    "grid \u203a This section describes two important aspects of keyboard interaction design shared by both data and layout grid patterns:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "grid \u203a Choosing whether a cell or an element inside a cell receives focus in response to grid navigation key events.":
      { tests: [[unit("calendar"), "is a table of rows and gridcells, the month's grid, every day in a cell"]] },
    "grid \u203a Enabling grid navigation keys to be used to interact with elements inside of a cell.":
      { skip: "a day holds one button; nothing inside a cell takes keys" },
    "grid \u203a Whether to Focus on a Cell Or an Element Inside It \u203a For assistive technology users, the quality of experience when navigating a grid heavily depends on both what a cell contains and on where keyboard focus is set. For example, if a cell contains a button and a grid navigation key places focus on the cell instead of the button, screen readers announce the button label but do not tell users a button is present.":
      { skip: "the guidance's choice is made here: each cell holds one button, which takes the focus (tested)" },
    "grid \u203a Whether to Focus on a Cell Or an Element Inside It \u203a There are two optimal cell design and focus behavior combinations:":
      { skip: "the guidance's choice is made here: each cell holds one button, which takes the focus (tested)" },
    "grid \u203a Whether to Focus on a Cell Or an Element Inside It \u203a A cell contains one widget whose operation does not require arrow keys and grid navigation keys set focus on that widget. Examples of such widgets include link, button, menubutton, toggle button, radio button (not radio group), switch, and checkbox.":
      { tests: [[unit("calendar"), "is a table of rows and gridcells, the month's grid, every day in a cell"], [unit("calendar"), "Space and Enter pick the focused day, and the cell says it is selected"]] },
    "grid \u203a Whether to Focus on a Cell Or an Element Inside It \u203a A cell contains text or a single graphic and grid navigation keys set focus on the cell.":
      { skip: "the guidance's choice is made here: each cell holds one button, which takes the focus (tested)" },
    "grid \u203a Whether to Focus on a Cell Or an Element Inside It \u203a While any combination of widgets, text, and graphics may be included in a single cell, grids that do not follow one of these two cell design and focus movement patterns add complexity for authors or users or both. The reference implementations included in the example section below demonstrate some strategies for making other cell designs as accessible as possible, but the most widely accessible experiences are likely to come by applying the above two patterns.":
      { skip: "the guidance's choice is made here: each cell holds one button, which takes the focus (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a While navigation keys, such as arrow keys, are moving focus from cell to cell, they are not available to perform actions like operate a combobox or move an editing caret inside of a cell. The user may need keys that are used for grid navigation to operate elements inside a cell if a cell contains:":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Editable content.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Multiple widgets.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a A widget that utilizes arrow keys in its interaction model, such as a radio group or slider.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Following are common keyboard conventions for disabling and restoring grid navigation functions.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Enter: Disables grid navigation and: If the cell contains editable content, places focus in an input field, such as a textbox. If the input is a single-line text field, a subsequent press of Enter may either restore grid navigation functions or move focus to an input field in a neighboring cell.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Enter: Disables grid navigation and: If the cell contains one or more widgets, places focus on the first widget.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a F2: If the cell contains editable content, places focus in an input field, such as a textbox. A subsequent press of F2 restores grid navigation functions.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a F2: If the cell contains one or more widgets, places focus on the first widget. A subsequent press of F2 restores grid navigation functions.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Alphanumeric keys: If the cell contains editable content, places focus in an input field, such as a textbox.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a When grid navigation is disabled, conventional changes to navigation behaviors include:":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Escape: restores grid navigation. If content was being edited, it may also undo edits.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Right Arrow or Down Arrow: If the cell contains multiple widgets, moves focus to the next widget inside the cell, optionally wrapping to the first widget if focus is on the last widget. Otherwise, passes the key event to the focused widget.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Left Arrow or Up Arrow: If the cell contains multiple widgets, moves focus to the previous widget inside the cell, optionally wrapping to the last widget if focus is on the first widget. Otherwise, passes the key event to the focused widget.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Tab: moves focus to the next widget in the grid. Optionally, the focus movement may wrap inside a single cell or within the grid itself.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a Editing and Navigating Inside a Cell \u203a Shift + Tab: moves focus to the previous widget in the grid. Optionally, the focus movement may wrap inside a single cell or within the grid itself.":
      { skip: "nothing in a day is editable or holds several widgets; Enter and Space pick the day (tested)" },
    "grid \u203a The grid container has role grid.":
      { tests: [[unit("calendar"), "is a grid named by its month, each day a button named by its date"], [unit("calendar"), "is a table of rows and gridcells, the month's grid, every day in a cell"]] },
    "grid \u203a Each row container has role row and is either a DOM descendant of or owned by the grid element or an element with role rowgroup.":
      { tests: [[unit("calendar"), "is a table of rows and gridcells, the month's grid, every day in a cell"]] },
    "grid \u203a Each cell is either a DOM descendant of or owned by a row element and has one of the following roles: columnheader if the cell contains a title or header information for the column.":
      { skip: "the weekday row is hidden from readers on purpose: each day's name says its weekday (tested in 'is a grid named by its month\u2026')" },
    "grid \u203a Each cell is either a DOM descendant of or owned by a row element and has one of the following roles: rowheader if the cell contains title or header information for the row.":
      { skip: "no row titles; a week number, when shown, is plain text" },
    "grid \u203a Each cell is either a DOM descendant of or owned by a row element and has one of the following roles: gridcell if the cell does not contain column or row header information.":
      { tests: [[unit("calendar"), "is a table of rows and gridcells, the month's grid, every day in a cell"]] },
    "grid \u203a If there is an element in the user interface that serves as a label for the grid, aria-labelledby is set on the grid element with a value that refers to the labelling element. Otherwise, a label is specified for the grid element using aria-label.":
      { tests: [[unit("calendar"), "is a grid named by its month, each day a button named by its date"]] },
    "grid \u203a If the grid has a caption or description, aria-describedby is set on the grid element with a value referring to the element containing the description.":
      { skip: "the grid has no caption or description beyond its month name" },
    "grid \u203a If the grid provides sort functions, aria-sort is set to an appropriate value on the header cell element for the sorted column or row as described in the Grid and Table Properties Practice.":
      { skip: "no sorting" },
    "grid \u203a If the grid supports selection, when a cell or row is selected, the selected element has aria-selected set true. If the grid supports column selection and a column is selected, all cells in the column have aria-selected set to true.":
      { tests: [[unit("calendar"), "Space and Enter pick the focused day, and the cell says it is selected"]] },
    "grid \u203a If the grid provides content editing functionality and contains cells that may have edit capabilities disabled in certain conditions, aria-readonly may be set true on cells where editing is disabled. If edit functions are disabled for all cells, aria-readonly may be set true on the grid element. Grids that do not provide editing functions do not include the aria-readonly attribute on any of their elements.":
      { skip: "nothing to edit" },
    "grid \u203a If there are conditions where some rows or columns are hidden or not present in the DOM, e.g., data is dynamically loaded when scrolling or the grid provides functions for hiding rows or columns, the following properties are applied as described in the Grid and Table Properties Practice.":
      { skip: "every row and column of the month is in the DOM" },
    "grid \u203a aria-colcount or aria-rowcount is set to the total number of columns or rows, respectively.":
      { skip: "every row and column of the month is in the DOM" },
    "grid \u203a aria-colindex or aria-rowindex is set to the position of a cell within a row or column, respectively.":
      { skip: "every row and column of the month is in the DOM" },
    "grid \u203a If the grid includes cells that span multiple rows or multiple columns, and if the grid role is NOT applied to an HTML table element, then aria-rowspan or aria-colspan is applied as described in the Grid and Table Properties Practice.":
      { skip: "no cell spans rows or columns" },
    "grid \u203a Note \u203a If the element with the grid role is an HTML table element, then it is not necessary to use ARIA roles for rows and cells because the HTML elements have implied ARIA semantics. For example, an HTML <TR> has an implied ARIA role of row. A grid built from an HTML table that includes cells that span multiple rows or columns must use HTML rowspan and colspan and must not use aria-rowspan or aria-colspan.":
      { skip: "no cell spans rows or columns" },
    "grid \u203a Note \u203a If rows or cells are included in a grid via aria-owns, they will be presented to assistive technologies after the DOM descendants of the grid element unless the DOM descendants are also included in the aria-owns attribute.":
      { skip: "no aria-owns" },
  },
  alert: {
    "alert \u203a Not applicable.":
      { skip: "an alert takes no keyboard of its own; its close button and actions are Buttons (tested: closes from the keyboard)" },
    "alert \u203a The widget has a role of alert.":
      { tests: [[unit("alert"), "warning and destructive interrupt as role alert; neutral, info and success wait as role status"], [unit("alert"), "takes a role of its own"]] },
  },
  pagination: {
    "link \u203a Enter: Executes the link and moves focus to the link target.":
      { tests: [["e2e/pagination.spec.ts", "Enter on a page link follows it to that page"], [unit("pagination"), "moves through the pages and keeps focus on the page that was clicked"]] },
    "link \u203a Shift + F10 (Optional): Opens a context menu for the link.":
      { skip: "the browser's own context menu on a real link; the page links are <a href>" },
    "link \u203a The element containing the link text or graphic has role of link.":
      { tests: [[unit("pagination"), "makes every page a link from an href template or function"], [unit("pagination"), "draws Previous on the first page as inactive: focusable, no address, no action"]] },
  },
  breadcrumb: {
    "breadcrumb \u203a Not applicable.":
      { tests: [[unit("breadcrumb"), "Tab moves through the links and the three dots, and skips the current page"]] },
    "breadcrumb \u203a Breadcrumb trail is contained within a navigation landmark region.":
      { tests: [[unit("breadcrumb"), "is a nav landmark named Breadcrumb, holding an ordered list"]] },
    "breadcrumb \u203a The landmark region is labelled via aria-label or aria-labelledby.":
      { tests: [[unit("breadcrumb"), "is a nav landmark named Breadcrumb, holding an ordered list"], [unit("breadcrumb"), "takes a translated name"]] },
    "breadcrumb \u203a The link to the current page has aria-current set to page. If the element representing the current page is not a link, aria-current is optional.":
      { tests: [[unit("breadcrumb"), "marks the last step as the current page, not a link that goes anywhere"]] },
  },
  tabs: {
    "tabs \u203a For the tab list:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "tabs \u203a Tab: When focus moves into the tab list, places focus on the active tab element.":
      { tests: [[unit("tabs"), "Tab enters on the selected tab, then moves into the panel, which takes focus"]] },
    "tabs \u203a Tab: When the tab list contains the focus, moves focus to the next element in the page tab sequence outside the tablist, which is the tabpanel unless the first element containing meaningful content inside the tabpanel is focusable.":
      { tests: [[unit("tabs"), "Tab enters on the selected tab, then moves into the panel, which takes focus"]] },
    "tabs \u203a When focus is on a tab element in a horizontal tab list: Left Arrow: moves focus to the previous tab. If focus is on the first tab, moves focus to the last tab. Optionally, activates the newly focused tab (See note below).":
      { tests: [[unit("tabs"), "the arrows wrap from the last tab to the first and back, opening each"], [unit("tabs"), "loopFocus={false} stops the arrows at the ends"], [unit("tabs"), "arrow keys switch the panel at once (activateOnFocus)"]] },
    "tabs \u203a When focus is on a tab element in a horizontal tab list: Right Arrow: Moves focus to the next tab. If focus is on the last tab element, moves focus to the first tab. Optionally, activates the newly focused tab (See note below).":
      { tests: [[unit("tabs"), "the arrows wrap from the last tab to the first and back, opening each"], [unit("tabs"), "loopFocus={false} stops the arrows at the ends"], [unit("tabs"), "arrow keys switch the panel at once (activateOnFocus)"]] },
    "tabs \u203a When focus is on a tab in a tablist with either horizontal or vertical orientation: Space or Enter: Activates the tab if it was not activated automatically on focus.":
      { tests: [[unit("tabs"), "with activateOnFocus off, the arrows only move focus and Space or Enter open the tab"]] },
    "tabs \u203a When focus is on a tab in a tablist with either horizontal or vertical orientation: Home (Optional): Moves focus to the first tab. Optionally, activates the newly focused tab (See note below).":
      { tests: [[unit("tabs"), "Home and End go to the first and last tab and open them"]] },
    "tabs \u203a When focus is on a tab in a tablist with either horizontal or vertical orientation: End (Optional): Moves focus to the last tab. Optionally, activates the newly focused tab (See note below).":
      { tests: [[unit("tabs"), "Home and End go to the first and last tab and open them"]] },
    "tabs \u203a When focus is on a tab in a tablist with either horizontal or vertical orientation: Shift + F10: If the tab has an associated popup menu, opens the menu.":
      { skip: "Tabs has no popup menu on a tab; an app that adds one binds it" },
    "tabs \u203a When focus is on a tab in a tablist with either horizontal or vertical orientation: Delete (Optional): If deletion is allowed, deletes (closes) the current tab element and its associated tab panel, sets focus on the tab following the tab that was closed, and optionally activates the newly focused tab. If there is not a tab that followed the tab that was deleted, e.g., the deleted tab was the right-most tab in a left-to-right horizontal tab list, sets focus on and optionally activates the tab that preceded the deleted tab. If the application allows all tabs to be deleted, and the user deletes the last remaining tab in the tab list, the application moves focus to another element that provides a logical work flow. As an alternative to Delete, or in addition to supporting Delete, the delete function is available in a context menu.":
      { skip: "Tabs has no closable tabs" },
    "tabs \u203a Note \u203a It is recommended that tabs activate automatically when they receive focus as long as their associated tab panels are displayed without noticeable latency. This typically requires tab panel content to be preloaded. Otherwise, automatic activation slows focus movement, which significantly hampers users' ability to navigate efficiently across the tab list. For additional guidance, see Deciding When to Make Selection Automatically Follow Focus.":
      { tests: [[unit("tabs"), "arrow keys switch the panel at once (activateOnFocus)"], [unit("tabs"), "with activateOnFocus off, the arrows only move focus and Space or Enter open the tab"]] },
    "tabs \u203a Note \u203a When a tab list has its aria-orientation set to vertical: Down Arrow performs as Right Arrow is described above.":
      { tests: [[unit("tabs"), "a vertical list says so and moves with Down and Up, wrapping"]] },
    "tabs \u203a Note \u203a When a tab list has its aria-orientation set to vertical: Up Arrow performs as Left Arrow is described above.":
      { tests: [[unit("tabs"), "a vertical list says so and moves with Down and Up, wrapping"]] },
    "tabs \u203a Note \u203a If the tab list is horizontal, it does not listen for Down Arrow or Up Arrow so those keys can provide their normal browser scrolling functions even when focus is inside the tab list.":
      { tests: [[unit("tabs"), "Up and Down do nothing in a horizontal list"]] },
    "tabs \u203a Note \u203a When the tabpanel does not contain any focusable elements or the first element with content is not focusable, the tabpanel should set tabindex=\"0\" to include it in the tab sequence of the page.":
      { tests: [[unit("tabs"), "Tab enters on the selected tab, then moves into the panel, which takes focus"]] },
    "tabs \u203a The element that serves as the container for the set of tabs has role tablist.":
      { tests: [[unit("tabs"), "is a named tab list of tabs, each controlling a panel labelled by it"]] },
    "tabs \u203a Each element that serves as a tab has role tab and is contained within the element with role tablist.":
      { tests: [[unit("tabs"), "is a named tab list of tabs, each controlling a panel labelled by it"]] },
    "tabs \u203a Each element that contains the content panel for a tab has role tabpanel.":
      { tests: [[unit("tabs"), "is a named tab list of tabs, each controlling a panel labelled by it"]] },
    "tabs \u203a If the tab list has a visible label, the element with role tablist has aria-labelledby set to a value that refers to the labelling element. Otherwise, the tablist element has a label provided by aria-label.":
      { tests: [[unit("tabs"), "is a named tab list of tabs, each controlling a panel labelled by it"], [unit("tabs"), "warns in development when the tab list has no name"], [unit("tabs"), "every docs example names its tab list, so none warns"]] },
    "tabs \u203a Each element with role tab has the property aria-controls referring to its associated tabpanel element.":
      { tests: [[unit("tabs"), "is a named tab list of tabs, each controlling a panel labelled by it"]] },
    "tabs \u203a The active tab element has the state aria-selected set to true and all other tab elements have it set to false.":
      { tests: [[unit("tabs"), "is a named tab list of tabs, each controlling a panel labelled by it"], [unit("tabs"), "switches the panel on click"]] },
    "tabs \u203a Each element with role tabpanel has the property aria-labelledby referring to its associated tab element.":
      { tests: [[unit("tabs"), "is a named tab list of tabs, each controlling a panel labelled by it"]] },
    "tabs \u203a If a tab element has a popup menu, it has the property aria-haspopup set to either menu or true.":
      { skip: "Tabs has no popup menu on a tab" },
    "tabs \u203a If the tablist element is vertically oriented, it has the property aria-orientation set to vertical. The default value of aria-orientation for a tablist element is horizontal.":
      { tests: [[unit("tabs"), "a vertical list says so and moves with Down and Up, wrapping"]] },
  },
  "segmented-control": {
    "radio-group \u203a For Radio Groups Not Contained in a Toolbar \u203a This section describes the keyboard interaction implemented for most radio groups. For the special case of a radio group nested inside a toolbar, use the keyboard interaction described in the following section.":
      { skip: "introduces the lines under it, each mapped on its own" },
    "radio-group \u203a For Radio Groups Not Contained in a Toolbar \u203a Tab and Shift + Tab: Move focus into and out of the radio group. When focus moves into a radio group: If a radio button is checked, focus is set on the checked button.":
      { tests: [[unit("segmented-control"), "Tab enters on the selected item and Shift+Tab leaves the group"]] },
    "radio-group \u203a For Radio Groups Not Contained in a Toolbar \u203a Tab and Shift + Tab: Move focus into and out of the radio group. When focus moves into a radio group: If none of the radio buttons are checked, focus is set on the first radio button in the group.":
      { tests: [[unit("segmented-control"), "with a value no item has, Tab enters on the first item"], [unit("segmented-control"), "selects the first item when given no value"]] },
    "radio-group \u203a For Radio Groups Not Contained in a Toolbar \u203a Space: checks the focused radio button if it is not already checked.":
      { tests: [[unit("segmented-control"), "Space selects the focused item when it is not selected"], [unit("segmented-control"), "is never empty: clicking the selected item keeps it selected"]] },
    "radio-group \u203a For Radio Groups Not Contained in a Toolbar \u203a Right Arrow and Down Arrow: move focus to the next radio button in the group, uncheck the previously focused button, and check the newly focused button. If focus is on the last button, focus moves to the first button.":
      { tests: [[unit("segmented-control"), "arrow keys move and select"], [unit("segmented-control"), "Down and Up move and select as Right and Left do, looping"], [unit("segmented-control"), "arrow keys follow DirectionProvider in right to left"], [unit("segmented-control"), "a disabled item stays focusable: arrows land on it, never select it, and move on"]] },
    "radio-group \u203a For Radio Groups Not Contained in a Toolbar \u203a Left Arrow and Up Arrow: move focus to the previous radio button in the group, uncheck the previously focused button, and check the newly focused button. If focus is on the first button, focus moves to the last button.":
      { tests: [[unit("segmented-control"), "arrow keys move and select"], [unit("segmented-control"), "Down and Up move and select as Right and Left do, looping"], [unit("segmented-control"), "arrow keys follow DirectionProvider in right to left"], [unit("segmented-control"), "a disabled item stays focusable: arrows land on it, never select it, and move on"]] },
    "radio-group \u203a For Radio Groups Not Contained in a Toolbar \u203a Note \u203a The initial focus behavior described above differs slightly from the behavior provided by some browsers for native HTML radio groups. In some browsers, if none of the radio buttons are selected, moving focus into the radio group with Shift + Tab will place focus on the last radio button instead of the first radio button.":
      { skip: "a note on browsers' native radios; the Tab entry is tested on its own lines" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Because arrow keys are used to navigate among elements of a toolbar and the Tab key moves focus in and out of a toolbar, when a radio group is nested inside a toolbar, the keyboard interaction of the radio group is slightly different from that of a radio group that is not inside of a toolbar. For instance, users need to be able to navigate among all toolbar elements, including the radio buttons, without changing which radio button is checked. So, when navigating through a radio group in a toolbar with arrow keys, the button that is checked does not change. The keyboard interaction of a radio group nested in a toolbar is as follows.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Space: If the focused radio button is not checked, unchecks the currently checked radio button and checks the focused radio button. Otherwise, does nothing.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Enter (optional): If the focused radio button is not checked, unchecks the currently checked radio button and checks the focused radio button. Otherwise, does nothing.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Right Arrow: When focus is on a radio button and that radio button is not the last radio button in the radio group, moves focus to the next radio button.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Right Arrow: When focus is on the last radio button in the radio group and that radio button is not the last element in the toolbar, moves focus to the next element in the toolbar.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Right Arrow: When focus is on the last radio button in the radio group and that radio button is also the last element in the toolbar, moves focus to the first element in the toolbar.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Left Arrow: When focus is on a radio button and that radio button is not the first radio button in the radio group, moves focus to the previous radio button.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Left Arrow: When focus is on the first radio button in the radio group and that radio button is not the first element in the toolbar, moves focus to the previous element in the toolbar.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Left Arrow: When focus is on the first radio button in the radio group and that radio button is also the first element in the toolbar, moves focus to the last element in the toolbar.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Down Arrow (optional): Moves focus to the next radio button in the radio group. If focus is on the last radio button in the radio group, moves focus to the first radio button in the group.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Up Arrow (optional): Moves focus to the previous radio button in the radio group. If focus is on the first radio button in the radio group, moves focus to the last radio button in the group.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a For Radio Group Contained in a Toolbar \u203a Note \u203a Radio buttons in a toolbar are frequently styled in a manner that appears more like toggle buttons. For an example, See the Simple Editor Toolbar Example.":
      { skip: "SegmentedControl has no toolbar part; in a toolbar a set of toggles is ToolbarToggleGroup, tested against the toolbar pattern" },
    "radio-group \u203a The radio buttons are contained in or owned by an element with role radiogroup.":
      { tests: [[unit("segmented-control"), "is a named radio group with one radio per item"]] },
    "radio-group \u203a Each radio button element has role radio.":
      { tests: [[unit("segmented-control"), "is a named radio group with one radio per item"]] },
    "radio-group \u203a If a radio button is checked, the radio element has aria-checked set to true. If it is not checked, it has aria-checked set to false.":
      { tests: [[unit("segmented-control"), "is a named radio group with one radio per item"], [unit("segmented-control"), "arrow keys move and select"], [unit("segmented-control"), "follows a controlled value"]] },
    "radio-group \u203a Each radio element is labelled by its content, has a visible label referenced by aria-labelledby, or has a label specified with aria-label.":
      { tests: [[unit("segmented-control"), "each item is named by its text or its aria-label"]] },
    "radio-group \u203a The radiogroup element has a visible label referenced by aria-labelledby or has a label specified with aria-label.":
      { tests: [[unit("segmented-control"), "is a named radio group with one radio per item"], [unit("segmented-control"), "every docs example names its group"], [unit("segmented-control"), "warns in development when the group has no name"], [unit("segmented-control"), "stays quiet when named, or inside a FieldSet with a legend"]] },
    "radio-group \u203a If elements providing additional information about either the radio group or each radio button are present, those elements are referenced by the radiogroup element or radio elements with the aria-describedby property.":
      { tests: [[unit("segmented-control"), "a disabled item in a Tooltip is described by it"]] },
  },
  toolbar: {
    "toolbar \u203a Tab and Shift + Tab: Move focus into and out of the toolbar. When focus moves into a toolbar: If focus is moving into the toolbar for the first time, focus is set on the first control that is not disabled.":
      { tests: [[unit("toolbar"), "Tab enters on the first item that is not disabled"], [unit("toolbar"), "is one tab stop, with the arrow keys across every item, groups included"]] },
    "toolbar \u203a Tab and Shift + Tab: Move focus into and out of the toolbar. When focus moves into a toolbar: If the toolbar has previously contained focus, focus is optionally set on the control that last had focus. Otherwise, it is set on the first control that is not disabled.":
      { tests: [[unit("toolbar"), "Tab comes back to the item focused last"]] },
    "toolbar \u203a For a horizontal toolbar (the default): Left Arrow: Moves focus to the previous control. Optionally, focus movement may wrap from the first element to the last element.":
      { tests: [[unit("toolbar"), "is one tab stop, with the arrow keys across every item, groups included"], [unit("toolbar"), "loopFocus={false} stops the arrows at the ends"]] },
    "toolbar \u203a For a horizontal toolbar (the default): Right Arrow: Moves focus to the next control. Optionally, focus movement may wrap from the last element to the first element.":
      { tests: [[unit("toolbar"), "is one tab stop, with the arrow keys across every item, groups included"], [unit("toolbar"), "loopFocus={false} stops the arrows at the ends"]] },
    "toolbar \u203a Home (Optional): Moves focus to first element.":
      { tests: [[unit("toolbar"), "Home and End go to the first and last item"], [unit("toolbar"), "Home and End work from a disabled item too"]] },
    "toolbar \u203a End (Optional): Moves focus to last element.":
      { tests: [[unit("toolbar"), "Home and End go to the first and last item"], [unit("toolbar"), "Home and End work from a disabled item too"]] },
    "toolbar \u203a Note \u203a If the items in a toolbar are arranged vertically: Down Arrow performs as Right Arrow is described above.":
      { tests: [[unit("toolbar"), "vertical: up and down arrows, horizontal separators"]] },
    "toolbar \u203a Note \u203a If the items in a toolbar are arranged vertically: Up Arrow performs as Left Arrow is described above.":
      { tests: [[unit("toolbar"), "vertical: up and down arrows, horizontal separators"]] },
    "toolbar \u203a Note \u203a Typically, disabled elements are not focusable when navigating with a keyboard. However, in circumstances where discoverability of a function is crucial, it may be helpful if disabled controls are focusable so screen reader users are more likely to be aware of their presence. For additional guidance, see Focusability of disabled controls.":
      { tests: [[unit("toolbar"), "a disabled item stays in the arrow order but does nothing"], [unit("toolbar"), "a disabled toolbar keeps every item focusable and unchanged"], [unit("toolbar"), "the disabled example's tooltip describes the button"]] },
    "toolbar \u203a Note \u203a In applications where quick access to a toolbar is important, such as accessing an editor's toolbar from its text area, a documented shortcut key for moving focus from the relevant context to its corresponding toolbar is recommended.":
      { skip: "the shortcut belongs to the app that owns the text area; Toolbar binds none" },
    "toolbar \u203a The element that serves as the toolbar container has role toolbar.":
      { tests: [[unit("toolbar"), "is a named toolbar holding groups, buttons and separators"]] },
    "toolbar \u203a If the toolbar has a visible label, it is referenced by aria-labelledby on the toolbar element. Otherwise, the toolbar element has a label provided by aria-label.":
      { tests: [[unit("toolbar"), "is a named toolbar holding groups, buttons and separators"], [unit("toolbar"), "warns in development when it has no name"]] },
    "toolbar \u203a If the controls are arranged vertically, the toolbar element has aria-orientation set to vertical. The default orientation is horizontal.":
      { tests: [[unit("toolbar"), "vertical: up and down arrows, horizontal separators"], [unit("toolbar"), "is a named toolbar holding groups, buttons and separators"]] },
  },
  "toggle-group": {
    "toolbar \u203a Tab and Shift + Tab: Move focus into and out of the toolbar. When focus moves into a toolbar: If focus is moving into the toolbar for the first time, focus is set on the first control that is not disabled.":
      { tests: [[unit("toggle-group"), "Tab enters on the first item that is not disabled"], [unit("toggle-group"), "is one tab stop, with the arrow keys between items"]] },
    "toolbar \u203a Tab and Shift + Tab: Move focus into and out of the toolbar. When focus moves into a toolbar: If the toolbar has previously contained focus, focus is optionally set on the control that last had focus. Otherwise, it is set on the first control that is not disabled.":
      { tests: [[unit("toggle-group"), "Tab enters on the first item, then on the one focused last"]] },
    "toolbar \u203a For a horizontal toolbar (the default): Left Arrow: Moves focus to the previous control. Optionally, focus movement may wrap from the first element to the last element.":
      { tests: [[unit("toggle-group"), "the arrows wrap from the last item to the first and back, and only move focus"], [unit("toggle-group"), "loopFocus={false} stops the arrows at the ends"], [unit("toggle-group"), "in a right-to-left group the arrows follow the reading direction"]] },
    "toolbar \u203a For a horizontal toolbar (the default): Right Arrow: Moves focus to the next control. Optionally, focus movement may wrap from the last element to the first element.":
      { tests: [[unit("toggle-group"), "the arrows wrap from the last item to the first and back, and only move focus"], [unit("toggle-group"), "loopFocus={false} stops the arrows at the ends"], [unit("toggle-group"), "is one tab stop, with the arrow keys between items"]] },
    "toolbar \u203a Home (Optional): Moves focus to first element.":
      { tests: [[unit("toggle-group"), "Home and End go to the first and last item"]] },
    "toolbar \u203a End (Optional): Moves focus to last element.":
      { tests: [[unit("toggle-group"), "Home and End go to the first and last item"]] },
    "toolbar \u203a Note \u203a If the items in a toolbar are arranged vertically: Down Arrow performs as Right Arrow is described above.":
      { tests: [[unit("toggle-group"), "in a vertical group Down and Up move between items, Left and Right do not"]] },
    "toolbar \u203a Note \u203a If the items in a toolbar are arranged vertically: Up Arrow performs as Left Arrow is described above.":
      { tests: [[unit("toggle-group"), "in a vertical group Down and Up move between items, Left and Right do not"]] },
    "toolbar \u203a Note \u203a Typically, disabled elements are not focusable when navigating with a keyboard. However, in circumstances where discoverability of a function is crucial, it may be helpful if disabled controls are focusable so screen reader users are more likely to be aware of their presence. For additional guidance, see Focusability of disabled controls.":
      { tests: [[unit("toggle-group"), "a disabled item is reachable by the arrows but never changes"], [unit("toggle-group"), "a disabled group keeps its items focusable, and none of them changes"], [unit("toggle-group"), "the disabled example's item is described by its tooltip and never changes"]] },
    "toolbar \u203a Note \u203a In applications where quick access to a toolbar is important, such as accessing an editor's toolbar from its text area, a documented shortcut key for moving focus from the relevant context to its corresponding toolbar is recommended.":
      { skip: "shortcut keys are the app's; ToggleGroup binds none" },
    "toolbar \u203a The element that serves as the toolbar container has role toolbar.":
      { skip: "a ToggleGroup is role=group, as Base UI's and shadcn's, and keeps the toolbar's keyboard; a row of controls with role=toolbar is Toolbar, which holds groups (tested there)" },
    "toolbar \u203a If the toolbar has a visible label, it is referenced by aria-labelledby on the toolbar element. Otherwise, the toolbar element has a label provided by aria-label.":
      { tests: [[unit("toggle-group"), "is a named group of toggle buttons"], [unit("toggle-group"), "warns in development when the group has no name"], [unit("toggle-group"), "does not warn inside a Toolbar, which names the row"]] },
    "toolbar \u203a If the controls are arranged vertically, the toolbar element has aria-orientation set to vertical. The default orientation is horizontal.":
      { skip: "ARIA allows aria-orientation on a toolbar, not on a group; a vertical ToggleGroup carries data-orientation and moves with Up and Down (tested), as Base UI's" },
  },
  toggle: {
    "button › When the button has focus:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "button › Space: Activates the button.":
      { tests: [[unit("toggle"), "toggles on a click, Space and Enter, and reports each change"]] },
    "button › Enter: Activates the button.":
      { tests: [[unit("toggle"), "toggles on a click, Space and Enter, and reports each change"]] },
    "button › Following button activation, focus is set depending on the type of action the button performs. For example: If activating the button opens a dialog, the focus moves inside the dialog. (see dialog pattern)":
      { skip: "a toggle opens nothing; Button's and Dialog's tests cover a button that opens a dialog" },
    "button › Following button activation, focus is set depending on the type of action the button performs. For example: If activating the button closes a dialog, focus typically returns to the button that opened the dialog unless the function performed in the dialog context logically leads to a different element. For example, activating a cancel button in a dialog returns focus to the button that opened the dialog. However, if the dialog were confirming the action of deleting the page from which it was opened, the focus would logically move to a new context.":
      { skip: "a toggle closes nothing; Dialog's tests cover it" },
    "button › Following button activation, focus is set depending on the type of action the button performs. For example: If activating the button does not dismiss the current context, then focus typically remains on the button after activation, e.g., an Apply or Recalculate button.":
      { tests: [[unit("toggle"), "keeps focus on itself after each press"]] },
    "button › Following button activation, focus is set depending on the type of action the button performs. For example: If the button action indicates a context change, such as move to next step in a wizard or add another search criteria, then it is often appropriate to move focus to the starting point for that action.":
      { skip: "a toggle changes no context" },
    "button › Following button activation, focus is set depending on the type of action the button performs. For example: If the button is activated with a shortcut key, the focus usually remains in the context from which the shortcut key was activated. For example, if Alt + U were assigned to an \"Up\" button that moves the currently focused item in a list one position higher in the list, pressing Alt + U when the focus is in the list would not move the focus from the list.":
      { skip: "shortcut keys are the app's; Toggle binds none" },
    "button › The button has role of button.":
      { tests: [[unit("toggle"), "is a button with aria-pressed, off by default"]] },
    "button › The button has an accessible label. By default, the accessible name is computed from any text content inside the button element. However, it can also be provided with aria-labelledby or aria-label.":
      { tests: [[unit("toggle"), "does not warn when the toggle has text or a label"], [unit("toggle"), "warns in development when an icon-only toggle has no name"]] },
    "button › If a description of the button's function is present, the button element has aria-describedby set to the ID of the element containing the description.":
      { tests: [[unit("toggle"), "the disabled example is described by its tooltip and stays inactive"]] },
    "button › When the action associated with a button is unavailable, the button has aria-disabled set to true.":
      { tests: [[unit("toggle"), "stays focusable when disabled, and never changes"]] },
    "button › If the button is a toggle button, it has an aria-pressed state. When the button is toggled on, the value of this state is true, and when toggled off, the state is false.":
      { tests: [[unit("toggle"), "is a button with aria-pressed, off by default"], [unit("toggle"), "toggles on a click, Space and Enter, and reports each change"], [unit("toggle"), "the item-state example keeps one name in both states"]] },
  },
  button: {
    "button › When the button has focus:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "button › Space: Activates the button.":
      { tests: [[unit("button"), "is a button, activated by Enter and by Space"]] },
    "button › Enter: Activates the button.":
      { tests: [[unit("button"), "is a button, activated by Enter and by Space"]] },
    "button › Following button activation, focus is set depending on the type of action the button performs. For example: If activating the button opens a dialog, the focus moves inside the dialog. (see dialog pattern)":
      { tests: [[unit("dialog"), "moves focus to the first control when it opens, never to the ×"]] },
    "button › Following button activation, focus is set depending on the type of action the button performs. For example: If activating the button closes a dialog, focus typically returns to the button that opened the dialog unless the function performed in the dialog context logically leads to a different element. For example, activating a cancel button in a dialog returns focus to the button that opened the dialog. However, if the dialog were confirming the action of deleting the page from which it was opened, the focus would logically move to a new context.":
      { tests: [[unit("dialog"), "closes on Escape and returns focus to the button that opened it"], [unit("dialog"), "sends focus where initialFocus and finalFocus say"]] },
    "button › Following button activation, focus is set depending on the type of action the button performs. For example: If activating the button does not dismiss the current context, then focus typically remains on the button after activation, e.g., an Apply or Recalculate button.":
      { tests: [[unit("button"), "keeps focus on itself after an action that stays in place"]] },
    "button › Following button activation, focus is set depending on the type of action the button performs. For example: If the button action indicates a context change, such as move to next step in a wizard or add another search criteria, then it is often appropriate to move focus to the starting point for that action.":
      { skip: "the page's job: where a new step starts is the app's to say; Button keeps no focus of its own" },
    "button › Following button activation, focus is set depending on the type of action the button performs. For example: If the button is activated with a shortcut key, the focus usually remains in the context from which the shortcut key was activated. For example, if Alt + U were assigned to an \"Up\" button that moves the currently focused item in a list one position higher in the list, pressing Alt + U when the focus is in the list would not move the focus from the list.":
      { skip: "shortcut keys are the app's; Button binds none and moves no focus" },
    "button › The button has role of button.":
      { tests: [[unit("button"), "is a button, activated by Enter and by Space"], [unit("button"), "defaults to type=button so it never submits a form by accident"]] },
    "button › The button has an accessible label. By default, the accessible name is computed from any text content inside the button element. However, it can also be provided with aria-labelledby or aria-label.":
      { tests: [[unit("button"), "is named by its text, or by aria-label and aria-labelledby"], [unit("button"), "warns in development when an icon-only button has no label"]] },
    "button › If a description of the button's function is present, the button element has aria-describedby set to the ID of the element containing the description.":
      { tests: [[unit("button"), "is described by the element aria-describedby points at"]] },
    "button › When the action associated with a button is unavailable, the button has aria-disabled set to true.":
      { tests: [[unit("button"), "stays focusable while disabled but does not activate"]] },
    "button › If the button is a toggle button, it has an aria-pressed state. When the button is toggled on, the value of this state is true, and when toggled off, the state is false.":
      { tests: [[unit("button"), "says aria-pressed on a toggle, true when on and false when off"]] },
  },
  slider: {
    "slider › Right Arrow: Increase the value of the slider by one step.":
      { tests: [[unit("slider"), "moves with the keys: a step, ten with Shift, the ends with Home and End"]] },
    "slider › Up Arrow: Increase the value of the slider by one step.":
      { tests: [[unit("slider"), "Up raises the value a step and Down and Left lower it"]] },
    "slider › Left Arrow: Decrease the value of the slider by one step.":
      { tests: [[unit("slider"), "Up raises the value a step and Down and Left lower it"], [unit("slider"), "follows the direction: in right to left ArrowLeft raises the value, the digits are the page's"]] },
    "slider › Down Arrow: Decrease the value of the slider by one step.":
      { tests: [[unit("slider"), "Up raises the value a step and Down and Left lower it"]] },
    "slider › Home: Set the slider to the first allowed value in its range.":
      { tests: [[unit("slider"), "moves with the keys: a step, ten with Shift, the ends with Home and End"]] },
    "slider › End: Set the slider to the last allowed value in its range.":
      { tests: [[unit("slider"), "moves with the keys: a step, ten with Shift, the ends with Home and End"]] },
    "slider › Page Up (Optional): Increase the slider value by an amount larger than the step change made by Up Arrow.":
      { tests: [[unit("slider"), "Page Up and Page Down move ten steps"]] },
    "slider › Page Down (Optional): Decrease the slider value by an amount larger than the step change made by Down Arrow.":
      { tests: [[unit("slider"), "Page Up and Page Down move ten steps"]] },
    "slider › Note › Focus is placed on the slider (the visual object that the mouse user would move, also known as the thumb.":
      { tests: [[unit("slider"), "puts focus on the thumb, the slider itself"]] },
    "slider › Note › In some circumstances, reversing the direction of the value change for the keys specified above, e.g., having Up Arrow decrease the value, could create a more intuitive experience.":
      { skip: "advice; the keys keep the pattern's directions, and right to left mirrors Left and Right (tested)" },
    "slider › The element serving as the focusable slider control has role slider.":
      { tests: [[unit("slider"), "is a slider named by its label, with its value and range"]] },
    "slider › The slider element has the aria-valuenow property set to a decimal value representing the current value of the slider.":
      { tests: [[unit("slider"), "states its value, least and greatest: aria-valuenow, and min and max on the range input"]] },
    "slider › The slider element has the aria-valuemin property set to a decimal value representing the minimum allowed value of the slider.":
      { tests: [[unit("slider"), "states its value, least and greatest: aria-valuenow, and min and max on the range input"]] },
    "slider › The slider element has the aria-valuemax property set to a decimal value representing the maximum allowed value of the slider.":
      { tests: [[unit("slider"), "states its value, least and greatest: aria-valuenow, and min and max on the range input"]] },
    "slider › If the value of aria-valuenow is not user-friendly, e.g., the day of the week is represented by a number, the aria-valuetext property is set to a string that makes the slider value understandable, e.g., \"Monday\".":
      { tests: [[unit("slider"), "takes words for its marks, and says them to a screen reader"], [unit("slider"), "says the unit to a screen reader as SliderValue writes it"]] },
    "slider › If the slider has a visible label, it is referenced by aria-labelledby on the slider element. Otherwise, the slider element has a label provided by aria-label.":
      { tests: [[unit("slider"), "is named by its visible label through aria-labelledby"], [unit("slider"), "names a thumb with aria-label, and leaves Base UI's attributes alone when none is given"]] },
    "slider › If the slider is vertically oriented, it has aria-orientation set to vertical. The default value of aria-orientation for a slider is horizontal.":
      { tests: [[unit("slider"), "says aria-orientation vertical when vertical, horizontal otherwise"]] },
    "slider-multithumb › Each thumb is in the page tab sequence and has the keyboard interactions described in the Slider Pattern.":
      { tests: [[unit("slider"), "has a thumb per value and keeps them in their own Tab stops"], [unit("slider"), "keeps a range's Tab order, start thumb then end thumb, whatever their values"]] },
    "slider-multithumb › The tab order remains constant regardless of thumb value and visual position within the slider. For example, if the value of a thumb changes such that it moves past one of the other thumbs, the tab order does not change.":
      { tests: [[unit("slider"), "keeps a range's Tab order, start thumb then end thumb, whatever their values"]] },
    "slider-multithumb › Each element serving as a focusable slider thumb has role slider.":
      { tests: [[unit("slider"), "is a range with two thumbs, each named, the value written by format"]] },
    "slider-multithumb › Each slider element has the aria-valuenow property set to a decimal value representing the current value of the slider.":
      { tests: [[unit("slider"), "states its value, least and greatest: aria-valuenow, and min and max on the range input"], [unit("slider"), "narrows each range thumb's least and greatest value to the thumb beside it"]] },
    "slider-multithumb › Each slider element has the aria-valuemin property set to a decimal value representing the minimum allowed value of the slider.":
      { tests: [[unit("slider"), "narrows each range thumb's least and greatest value to the thumb beside it"]] },
    "slider-multithumb › Each slider element has the aria-valuemax property set to a decimal value representing the maximum allowed value of the slider.":
      { tests: [[unit("slider"), "narrows each range thumb's least and greatest value to the thumb beside it"]] },
    "slider-multithumb › When the range (e.g. minimum and/or maximum value) of another slider is dependent on the current value of a slider, the values of aria-valuemin or aria-valuemax of the dependent sliders are updated when the value changes.":
      { tests: [[unit("slider"), "narrows each range thumb's least and greatest value to the thumb beside it"]] },
    "slider-multithumb › If a value of aria-valuenow is not user-friendly, e.g., the day of the week is represented by a number, the aria-valuetext property is set to a string that makes the slider value understandable, e.g., \"Monday\".":
      { tests: [[unit("slider"), "is a range with two thumbs, each named, the value written by format"]] },
    "slider-multithumb › If a slider has a visible label, it is referenced by aria-labelledby on the slider element. Otherwise, the slider element has a label provided by aria-label.":
      { tests: [[unit("slider"), "is a range with two thumbs, each named, the value written by format"]] },
    "slider-multithumb › If a slider is vertically oriented, it has aria-orientation set to vertical. The default value of aria-orientation for a slider is horizontal.":
      { tests: [[unit("slider"), "says aria-orientation vertical when vertical, horizontal otherwise"]] },
  },
  switch: {
    "switch › Space: When focus is on the switch, changes the state of the switch.":
      { tests: [[unit("switch"), "toggles on a click, on its label and with Space"]] },
    "switch › Enter (Optional): When focus is on the switch, changes the state of the switch.":
      { tests: [[unit("switch"), "toggles with Enter too, the pattern's optional key"]] },
    "switch › The switch has role switch.":
      { tests: [[unit("switch"), "is a switch named by its label and described by the description"]] },
    "switch › The switch has an accessible label provided by one of the following: Visible text content contained within the element with role switch.":
      { skip: "the switch holds only its thumb; its visible text is the label around or beside it, which names it (\"is a switch named by its label and described by the description\")" },
    "switch › The switch has an accessible label provided by one of the following: A visible label referenced by the value of aria-labelledby set on the element with role switch.":
      { tests: [[unit("switch"), "takes its name from aria-label, or from visible text through aria-labelledby"], [unit("switch"), "a label beside it in a settings row names it, and the description describes it"]] },
    "switch › The switch has an accessible label provided by one of the following: aria-label set on the element with role switch.":
      { tests: [[unit("switch"), "takes its name from aria-label, or from visible text through aria-labelledby"]] },
    "switch › When on, the switch element has state aria-checked set to true.":
      { tests: [[unit("switch"), "says aria-checked true when on and false when off"]] },
    "switch › When off, the switch element has state aria-checked set to false.":
      { tests: [[unit("switch"), "says aria-checked true when on and false when off"]] },
    "switch › If the switch element is an HTML input[type=\"checkbox\"], it uses the HTML checked attribute instead of the aria-checked property.":
      { skip: "the switch is a span with aria-checked (\"is a span with role switch and aria-checked, its checkbox input hidden from readers\"); the input is only for the form" },
    "switch › If a set of switches is presented as a logical group with a visible label, either: The switches are included in an element with role group that has the property aria-labelledby set to the ID of the element containing the group label.":
      { skip: "the other way of the two, a fieldset with a legend, is ours (next line)" },
    "switch › If a set of switches is presented as a logical group with a visible label, either: The set is contained in an HTML fieldset and the label for the set is contained in an HTML legend element.":
      { tests: [[unit("switch"), "a set of switches in a FieldSet is a group named by its legend"]] },
    "switch › If the presentation includes additional descriptive static text relevant to a switch or switch group, the switch or switch group has the property aria-describedby set to the ID of the element containing the description.":
      { tests: [[unit("switch"), "is a switch named by its label and described by the description"], [unit("switch"), "a label beside it in a settings row names it, and the description describes it"]] },
  },
  "radio-group": {
    "radio-group › For Radio Groups Not Contained in a Toolbar › This section describes the keyboard interaction implemented for most radio groups. For the special case of a radio group nested inside a toolbar, use the keyboard interaction described in the following section.":
      { skip: "introduces the lines under it, each mapped on its own" },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Tab and Shift + Tab: Move focus into and out of the radio group. When focus moves into a radio group: If a radio button is checked, focus is set on the checked button.":
      { tests: [[unit("radio-group"), "is one Tab stop: Tab enters on the checked radio and leaves the group, Shift+Tab comes back to it"]] },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Tab and Shift + Tab: Move focus into and out of the radio group. When focus moves into a radio group: If none of the radio buttons are checked, focus is set on the first radio button in the group.":
      { tests: [[unit("radio-group"), "enters on the first radio when none is checked, from either side"]] },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Space: checks the focused radio button if it is not already checked.":
      { tests: [[unit("radio-group"), "checks the focused radio with Space when none is checked"]] },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Right Arrow and Down Arrow: move focus to the next radio button in the group, uncheck the previously focused button, and check the newly focused button. If focus is on the last button, focus moves to the first button.":
      { tests: [[unit("radio-group"), "Down and Right Arrow move to the next radio and check it, from the last to the first"], [unit("radio-group"), "in RTL, Left Arrow moves to the next radio and Right Arrow to the previous"]] },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Left Arrow and Up Arrow: move focus to the previous radio button in the group, uncheck the previously focused button, and check the newly focused button. If focus is on the first button, focus moves to the last button.":
      { tests: [[unit("radio-group"), "Up and Left Arrow move to the previous radio and check it, from the first to the last"], [unit("radio-group"), "in RTL, Left Arrow moves to the next radio and Right Arrow to the previous"]] },
    "radio-group › For Radio Groups Not Contained in a Toolbar › Note › The initial focus behavior described above differs slightly from the behavior provided by some browsers for native HTML radio groups. In some browsers, if none of the radio buttons are selected, moving focus into the radio group with Shift + Tab will place focus on the last radio button instead of the first radio button.":
      { tests: [[unit("radio-group"), "enters on the first radio when none is checked, from either side"]] },
    "radio-group › For Radio Group Contained in a Toolbar › Because arrow keys are used to navigate among elements of a toolbar and the Tab key moves focus in and out of a toolbar, when a radio group is nested inside a toolbar, the keyboard interaction of the radio group is slightly different from that of a radio group that is not inside of a toolbar. For instance, users need to be able to navigate among all toolbar elements, including the radio buttons, without changing which radio button is checked. So, when navigating through a radio group in a toolbar with arrow keys, the button that is checked does not change. The keyboard interaction of a radio group nested in a toolbar is as follows.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Space: If the focused radio button is not checked, unchecks the currently checked radio button and checks the focused radio button. Otherwise, does nothing.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Enter (optional): If the focused radio button is not checked, unchecks the currently checked radio button and checks the focused radio button. Otherwise, does nothing.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Right Arrow: When focus is on a radio button and that radio button is not the last radio button in the radio group, moves focus to the next radio button.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Right Arrow: When focus is on the last radio button in the radio group and that radio button is not the last element in the toolbar, moves focus to the next element in the toolbar.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Right Arrow: When focus is on the last radio button in the radio group and that radio button is also the last element in the toolbar, moves focus to the first element in the toolbar.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Left Arrow: When focus is on a radio button and that radio button is not the first radio button in the radio group, moves focus to the previous radio button.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Left Arrow: When focus is on the first radio button in the radio group and that radio button is not the first element in the toolbar, moves focus to the previous element in the toolbar.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Left Arrow: When focus is on the first radio button in the radio group and that radio button is also the first element in the toolbar, moves focus to the last element in the toolbar.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Down Arrow (optional): Moves focus to the next radio button in the radio group. If focus is on the last radio button in the radio group, moves focus to the first radio button in the group.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Up Arrow (optional): Moves focus to the previous radio button in the radio group. If focus is on the first radio button in the radio group, moves focus to the last radio button in the group.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › For Radio Group Contained in a Toolbar › Note › Radio buttons in a toolbar are frequently styled in a manner that appears more like toggle buttons. For an example, See the Simple Editor Toolbar Example.":
      { skip: "RadioGroup is never placed in a Toolbar; a set of toggles there is ToggleGroup, tested against the toolbar pattern" },
    "radio-group › The radio buttons are contained in or owned by an element with role radiogroup.":
      { tests: [[unit("radio-group"), "is one radiogroup named by its legend, each radio named by its label"]] },
    "radio-group › Each radio button element has role radio.":
      { tests: [[unit("radio-group"), "is one radiogroup named by its legend, each radio named by its label"]] },
    "radio-group › If a radio button is checked, the radio element has aria-checked set to true. If it is not checked, it has aria-checked set to false.":
      { tests: [[unit("radio-group"), "says aria-checked true on the checked radio and false on the others"]] },
    "radio-group › Each radio element is labelled by its content, has a visible label referenced by aria-labelledby, or has a label specified with aria-label.":
      { tests: [[unit("radio-group"), "is one radiogroup named by its legend, each radio named by its label"], [unit("radio-group"), "takes a group's name from aria-label, and a radio's from aria-label"]] },
    "radio-group › The radiogroup element has a visible label referenced by aria-labelledby or has a label specified with aria-label.":
      { tests: [[unit("radio-group"), "names the group by its legend through aria-labelledby"], [unit("radio-group"), "takes a group's name from aria-label, and a radio's from aria-label"]] },
    "radio-group › If elements providing additional information about either the radio group or each radio button are present, those elements are referenced by the radiogroup element or radio elements with the aria-describedby property.":
      { tests: [[unit("radio-group"), "a description is read after its label"], [unit("radio-group"), "the group keeps an aria-describedby passed to it"]] },
  },
  checkbox: {
    "checkbox › When the checkbox has focus, pressing the Space key changes the state of the checkbox.":
      { tests: [[unit("checkbox"), "toggles on a click, on its label and with Space"]] },
    "checkbox › The checkbox has role checkbox.":
      { tests: [[unit("checkbox"), "is a checkbox named by the label around it and described by the description"]] },
    "checkbox › The checkbox has an accessible label provided by one of the following: Visible text content contained within the element with role checkbox.":
      { skip: "the box holds only its tick and dash; its visible text is the label around it, which names it (\"is a checkbox named by the label around it and described by the description\")" },
    "checkbox › The checkbox has an accessible label provided by one of the following: A visible label referenced by the value of aria-labelledby set on the element with role checkbox.":
      { tests: [[unit("checkbox"), "takes its name from aria-label, or from visible text through aria-labelledby"]] },
    "checkbox › The checkbox has an accessible label provided by one of the following: aria-label set on the element with role checkbox.":
      { tests: [[unit("checkbox"), "takes its name from aria-label, or from visible text through aria-labelledby"]] },
    "checkbox › When checked, the checkbox element has state aria-checked set to true.":
      { tests: [[unit("checkbox"), "says aria-checked false when unchecked, true when checked and mixed when partly checked"]] },
    "checkbox › When not checked, it has state aria-checked set to false.":
      { tests: [[unit("checkbox"), "says aria-checked false when unchecked, true when checked and mixed when partly checked"]] },
    "checkbox › When partially checked, it has state aria-checked set to mixed.":
      {
        tests: [
          [unit("checkbox"), "says aria-checked false when unchecked, true when checked and mixed when partly checked"],
          [unit("checkbox"), "a parent checks every child and is mixed while only some are"],
        ],
      },
    "checkbox › If a set of checkboxes is presented as a logical group with a visible label, the checkboxes are included in an element with role group that has the property aria-labelledby set to the ID of the element containing the label.":
      { tests: [[unit("checkbox"), "is a group named by its legend through aria-labelledby"]] },
    "checkbox › If the presentation includes additional descriptive static text relevant to a checkbox or checkbox group, the checkbox or checkbox group has the property aria-describedby set to the ID of the element containing the description.":
      {
        tests: [
          [unit("checkbox"), "is a checkbox named by the label around it and described by the description"],
          [unit("checkbox"), "keeps a description passed to the group"],
        ],
      },
  },
  accordion: {
    "accordion › Enter or Space: When focus is on the accordion header for a collapsed panel, expands the associated panel. If the implementation allows only one panel to be expanded, and if another panel is expanded, collapses that panel.":
      {
        tests: [
          [unit("accordion"), "toggles the focused heading's section with Enter"],
          [unit("accordion"), "toggles the focused heading's section with Space"],
          [unit("accordion"), "opens a section with Enter and closes the one that was open"],
        ],
      },
    "accordion › Enter or Space: When focus is on the accordion header for an expanded panel, collapses the panel if the implementation supports collapsing. Some implementations require one panel to be expanded at all times and allow only one panel to be expanded; so, they do not support a collapse function.":
      {
        tests: [
          [unit("accordion"), "toggles the focused heading's section with Enter"],
          [unit("accordion"), "toggles the focused heading's section with Space"],
        ],
      },
    "accordion › Tab: Moves focus to the next focusable element; all focusable elements in the accordion are included in the page Tab sequence.":
      {
        tests: [
          [unit("accordion"), "moves Tab through every heading in order, a disabled one included"],
          [unit("accordion"), "moves Tab from an open heading into its section, then to the next heading"],
        ],
      },
    "accordion › Shift + Tab: Moves focus to the previous focusable element; all focusable elements in the accordion are included in the page Tab sequence.":
      { tests: [[unit("accordion"), "moves Shift+Tab back through the section's content and the headings"]] },
    "accordion › The title of each accordion header is contained in an element with role button.": {
      tests: [[unit("accordion"), "puts each heading's button in an h3, saying whether its section is open"]],
    },
    "accordion › Each accordion header button is wrapped in an element with role heading that has a value set for aria-level that is appropriate for the information architecture of the page.":
      {
        tests: [
          [unit("accordion"), "puts each heading's button in an h3, saying whether its section is open"],
          [unit("accordion"), "sets the heading level with headingLevel"],
        ],
      },
    "accordion › If the native host language has an element with an implicit heading and aria-level, such as an HTML heading tag, a native host language element may be used.":
      { tests: [[unit("accordion"), "puts each heading's button in an h3, saying whether its section is open"]] },
    "accordion › The button element is the only element inside the heading element. That is, if there are other visually persistent elements, they are not included inside the heading element.":
      { tests: [[unit("accordion"), "keeps the button the only thing inside the heading"]] },
    "accordion › If the accordion panel associated with an accordion header is visible, the header button element has aria-expanded set to true. If the panel is not visible, aria-expanded is set to false.":
      { tests: [[unit("accordion"), "puts each heading's button in an h3, saying whether its section is open"]] },
    "accordion › The accordion header button element has aria-controls set to the ID of the element containing the accordion panel content.":
      {
        tests: [
          [unit("accordion"), "lets the heading's button control its open section, and the section be named by it"],
          [unit("accordion"), "points a closed heading at its section only while the section is in the page"],
        ],
      },
    "accordion › If the accordion panel associated with an accordion header is visible, and if the accordion does not permit the panel to be collapsed, the header button element has aria-disabled set to true.":
      { skip: "every section can close: Base UI has no always-one-open mode" },
    "accordion › Optionally, each element that serves as a container for panel content has role region and aria-labelledby with a value that refers to the button that controls display of the panel.":
      { tests: [[unit("accordion"), "lets the heading's button control its open section, and the section be named by it"]] },
    "accordion › Avoid using the region role in circumstances that create landmark region proliferation, e.g., in an accordion that contains more than approximately 6 panels that can be expanded at the same time.":
      { tests: [[unit("accordion"), "lets a long accordion with multiple drop the region role, so it adds no landmarks"]] },
    "accordion › Role region is especially helpful to the perception of structure by screen reader users when panels contain heading elements or a nested accordion.":
      { skip: "advice on when region helps; sections keep it by default" },
  },
  "alert-dialog": {
    "alertdialog › See the keyboard interaction section for the modal dialog pattern.":
      { tests: [[unit("alert-dialog"), "moves Tab through the buttons and from the last back to the first"], [unit("alert-dialog"), "moves Shift+Tab from the first button to the last"], [unit("alert-dialog"), "keeps Tab inside: the page behind is never reached"], [unit("alert-dialog"), "closes on Escape and returns focus to the button that opened it"], [unit("alert-dialog"), "is an alertdialog named and described, with no ×, focus on Cancel"]] },
    "alertdialog › The element that contains all elements of the dialog, including the alert message and any dialog buttons, has role alertdialog.":
      { tests: [[unit("alert-dialog"), "keeps the message and both answers inside the alertdialog"]] },
    "alertdialog › The dialog container element has aria-modal set to true.":
      { skip: "Base UI marks the page behind aria-hidden instead (the legacy way the last two lines describe, tested there): aria-modal is still read unevenly, and the hidden page cannot be reached either way" },
    "alertdialog › The element with role alertdialog has either: A value for aria-labelledby that refers to the element containing the title of the dialog if the dialog has a visible label.":
      { tests: [[unit("alert-dialog"), "is named by its title and described by its message"], [unit("alert-dialog"), "warns in development when it has no title, and not when it has one"]] },
    "alertdialog › The element with role alertdialog has either: A value for aria-label if the dialog does not have a visible label.":
      { tests: [[unit("alert-dialog"), "is named by aria-label when the title should not show"]] },
    "alertdialog › The element with role alertdialog has a value set for aria-describedby that refers to the element containing the alert message.":
      { tests: [[unit("alert-dialog"), "is named by its title and described by its message"], [unit("alert-dialog"), "is named by aria-label when the title should not show"]] },
    "alertdialog › Note › Because marking a dialog modal by setting aria-modal to true can prevent users of some assistive technologies from perceiving content outside the dialog, users of those technologies will experience severe negative ramifications if a dialog is marked modal but does not behave as a modal for other users. So, mark a dialog modal only when both: Application code prevents all users from interacting in any way with content outside of it.":
      { tests: [[unit("alert-dialog"), "keeps Tab inside: the page behind is never reached"], [unit("alert-dialog"), "never closes on a click on the backdrop; Escape closes it"], ["e2e/alert-dialog.spec.ts", "stops a click from reaching the page behind, and stays open"]] },
    "alertdialog › Note › Because marking a dialog modal by setting aria-modal to true can prevent users of some assistive technologies from perceiving content outside the dialog, users of those technologies will experience severe negative ramifications if a dialog is marked modal but does not behave as a modal for other users. So, mark a dialog modal only when both: Visual styling obscures the content outside of it.":
      { tests: [["e2e/alert-dialog.spec.ts", "covers the page with Dialog's backdrop, darker in dark mode"]] },
    "alertdialog › Note › The aria-modal property introduced by ARIA 1.1 replaces aria-hidden for informing assistive technologies that content outside a dialog is inert. However, in legacy dialog implementations where aria-hidden is used to make content outside a dialog inert for assistive technology users, it is important that: aria-hidden is set to true on each element containing a portion of the inert layer.":
      { tests: [[unit("alert-dialog"), "hides the page behind from assistive technology while it is open, never the alert itself"]] },
    "alertdialog › Note › The aria-modal property introduced by ARIA 1.1 replaces aria-hidden for informing assistive technologies that content outside a dialog is inert. However, in legacy dialog implementations where aria-hidden is used to make content outside a dialog inert for assistive technology users, it is important that: The dialog element is not a descendant of any element that has aria-hidden set to true.":
      { tests: [[unit("alert-dialog"), "hides the page behind from assistive technology while it is open, never the alert itself"]] },
  },
  combobox: {
    "combobox › Tab: The combobox is in the page Tab sequence.":
      { tests: [[unit("combobox"), "keeps the × and the chevron out of the Tab order: the field is one stop"]] },
    "combobox › Note: The popup indicator icon or button (if present), the popup, and the popup descendants are excluded from the page Tab sequence.":
      { tests: [[unit("combobox"), "keeps the × and the chevron out of the Tab order: the field is one stop"]] },
    "combobox › Combobox Keyboard Interaction › When focus is in the combobox:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Combobox Keyboard Interaction › Down Arrow: If the popup is available, moves focus into the popup: If the autocomplete behavior automatically selected a suggestion before Down Arrow was pressed, focus is placed on the suggestion following the automatically selected suggestion.":
      { tests: [[unit("combobox"), "lights the first match as you type with autoHighlight, so Enter picks it"]] },
    "combobox › Combobox Keyboard Interaction › Down Arrow: If the popup is available, moves focus into the popup: Otherwise, places focus on the first focusable element in the popup.":
      { tests: [[unit("combobox"), "opens on Down Arrow with the first item lit, focus staying in the field"]] },
    "combobox › Combobox Keyboard Interaction › Up Arrow (Optional): If the popup is available, places focus on the last focusable element in the popup.":
      { tests: [[unit("combobox"), "opens on Up Arrow with the last item lit"]] },
    "combobox › Combobox Keyboard Interaction › Escape: Dismisses the popup if it is visible. Optionally, if the popup is hidden before Escape is pressed, clears the combobox.":
      { tests: [[unit("combobox"), "closes on Escape, the field back to the chosen value; a second Escape clears it"]] },
    "combobox › Combobox Keyboard Interaction › Enter: If the combobox is editable and an autocomplete suggestion is selected in the popup, accepts the suggestion either by placing the input cursor at the end of the accepted value in the combobox or by performing a default action on the value. For example, in a messaging application, the default action may be to add the accepted value to a list of message recipients and then clear the combobox so the user can add another recipient.":
      { tests: [[unit("combobox"), "picks the lit item with Enter: its label fills the field, the caret at the end, and the list closes"]] },
    "combobox › Combobox Keyboard Interaction › Printable Characters: If the combobox is editable, type characters in the combobox. Note that some implementations may regard certain characters as invalid and prevent their input.":
      { tests: [[unit("combobox"), "types into the field and filters the list by what is typed"]] },
    "combobox › Combobox Keyboard Interaction › Printable Characters: If the combobox is not editable, optionally moves focus to a value that starts with the typed characters.":
      { skip: "the field is editable" },
    "combobox › Combobox Keyboard Interaction › If the combobox is editable, it supports standard single line text editing keys appropriate for the device platform (see note below).":
      { tests: [[unit("combobox"), "moves the caret with Left and Right Arrow, the list staying open"], [unit("combobox"), "moves the caret to the start and the end with Home and End, the list staying open"]] },
    "combobox › Combobox Keyboard Interaction › Alt + Down Arrow (Optional): If the popup is available but not displayed, displays the popup without moving focus.":
      { skip: "optional; Alt+Down Arrow opens the list (tested in \"opens on Alt+Down Arrow\") and lights the first item, as Down Arrow does" },
    "combobox › Combobox Keyboard Interaction › Alt + Up Arrow (Optional): If the popup is displayed: If the popup contains focus, returns focus to the combobox.":
      { skip: "optional; focus never leaves the field (aria-activedescendant), and Base UI treats Alt+Up Arrow as Up Arrow; Escape closes" },
    "combobox › Combobox Keyboard Interaction › Alt + Up Arrow (Optional): If the popup is displayed: Closes the popup.":
      { skip: "optional; focus never leaves the field (aria-activedescendant), and Base UI treats Alt+Up Arrow as Up Arrow; Escape closes" },
    "combobox › Combobox Keyboard Interaction › Note › Standard single line text editing keys appropriate for the device platform:":
      { skip: "keys a browser's text field handles itself; Base UI leaves them to it (Left, Right, Home, End, Backspace and Delete tested)" },
    "combobox › Combobox Keyboard Interaction › Note › include keys for input, cursor movement, selection, and text manipulation.":
      { skip: "keys a browser's text field handles itself; Base UI leaves them to it (Left, Right, Home, End, Backspace and Delete tested)" },
    "combobox › Combobox Keyboard Interaction › Note › Standard key assignments for editing functions depend on the device operating system.":
      { skip: "keys a browser's text field handles itself; Base UI leaves them to it (Left, Right, Home, End, Backspace and Delete tested)" },
    "combobox › Combobox Keyboard Interaction › Note › The most robust approach for providing text editing functions is to rely on browsers, which supply them for HTML inputs with type text and for elements with the contenteditable HTML attribute.":
      { tests: [[unit("combobox"), "types into the field and filters the list by what is typed"]] },
    "combobox › Combobox Keyboard Interaction › Note › IMPORTANT: Ensure JavaScript does not interfere with browser-provided text editing functions by capturing key events for the keys used to perform them.":
      { tests: [[unit("combobox"), "moves the caret with Left and Right Arrow, the list staying open"], [unit("combobox"), "deletes with Backspace and Delete while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › When focus is in a listbox popup:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Listbox Popup Keyboard Interaction › Enter: Accepts the focused option in the listbox by closing the popup, placing the accepted value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { tests: [[unit("combobox"), "picks the lit item with Enter: its label fills the field, the caret at the end, and the list closes"]] },
    "combobox › Listbox Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, if the combobox is editable, clears the contents of the combobox.":
      { tests: [[unit("combobox"), "closes on Escape, the field back to the chosen value; a second Escape clears it"]] },
    "combobox › Listbox Popup Keyboard Interaction › Down Arrow: Moves focus to and selects the next option. If focus is on the last option, either returns focus to the combobox or does nothing.":
      { tests: [[unit("combobox"), "moves the lit item down and up with the arrow keys, back to the field past either end"]] },
    "combobox › Listbox Popup Keyboard Interaction › Up Arrow: Moves focus to and selects the previous option. If focus is on the first option, either returns focus to the combobox or does nothing.":
      { tests: [[unit("combobox"), "moves the lit item down and up with the arrow keys, back to the field past either end"]] },
    "combobox › Listbox Popup Keyboard Interaction › Right Arrow: If the combobox is editable, returns focus to the combobox without closing the popup and moves the input cursor one character to the right. If the input cursor is on the right-most character, the cursor does not move.":
      { tests: [[unit("combobox"), "moves the caret with Left and Right Arrow, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › Left Arrow: If the combobox is editable, returns focus to the combobox without closing the popup and moves the input cursor one character to the left. If the input cursor is on the left-most character, the cursor does not move.":
      { tests: [[unit("combobox"), "moves the caret with Left and Right Arrow, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › Home (Optional): Either moves focus to and selects the first option or, if the combobox is editable, returns focus to the combobox and places the cursor on the first character.":
      { tests: [[unit("combobox"), "moves the caret to the start and the end with Home and End, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › End (Optional): Either moves focus to the last option or, if the combobox is editable, returns focus to the combobox and places the cursor after the last character.":
      { tests: [[unit("combobox"), "moves the caret to the start and the end with Home and End, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { tests: [[unit("combobox"), "keeps typing in the field while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › Any printable character: Otherwise, moves focus to the next option with a name that starts with the characters typed.":
      { skip: "the field is editable: a typed character goes into it (tested in \"keeps typing in the field while an item is lit, filtering again\")" },
    "combobox › Listbox Popup Keyboard Interaction › Backspace (Optional): If the combobox is editable, returns focus to the combobox and deletes the character prior to the cursor.":
      { tests: [[unit("combobox"), "deletes with Backspace and Delete while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › Delete (Optional): If the combobox is editable, returns focus to the combobox, removes the selected state if a suggestion was selected, and removes the inline autocomplete string if present.":
      { tests: [[unit("combobox"), "deletes with Backspace and Delete while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the listbox using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { tests: [[unit("combobox"), "keeps DOM focus in the field and points at the lit item with aria-activedescendant"]] },
    "combobox › Listbox Popup Keyboard Interaction › Note › Selection follows focus in the listbox; the listbox allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the value changes on Enter, not as the highlight moves (tested in \"keeps the chosen item until Enter: lighting another changes nothing\"), so Escape can leave it as it was" },
    "combobox › Grid Popup Keyboard Interaction › In a grid popup, each suggested value may be represented by either a single cell or an entire row. See notes below for how this aspect of grid design effects the keyboard interaction design and the way that selection moves in response to focus movements.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Enter: Accepts the currently selected suggested value by closing the popup, placing the selected value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, if the combobox is editable, clears the contents of the combobox.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Right Arrow: Moves focus one cell to the right. Optionally, if focus is on the right-most cell in the row, focus may move to the first cell in the following row. If focus is on the last cell in the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Left Arrow: Moves focus one cell to the left. Optionally, if focus is on the left-most cell in the row, focus may move to the last cell in the previous row. If focus is on the first cell in the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Down Arrow: Moves focus one cell down. If focus is in the last row of the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Up Arrow: Moves focus one cell up. If focus is in the first row of the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Page Down (Optional): Moves focus down an author-determined number of rows, typically scrolling so the bottom row in the currently visible set of rows becomes one of the first visible rows. If focus is in the last row of the grid, focus does not move.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Page Up (Optional): Moves focus up an author-determined number of rows, typically scrolling so the top row in the currently visible set of rows becomes one of the last visible rows. If focus is in the first row of the grid, focus does not move.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Home (Optional): Either: Moves focus to the first cell in the row that contains focus. Or, if the grid has fewer than three cells per row or multiple suggested values per row, focus may move to the first cell in the grid.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Home (Optional): Either: If the combobox is editable, returns focus to the combobox and places the cursor on the first character.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › End (Optional): Either: Moves focus to the last cell in the row that contains focus. Or, if the grid has fewer than three cells per row or multiple suggested values per row, focus may move to the last cell in the grid.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › End (Optional): Either: If the combobox is editable, returns focus to the combobox and places the cursor after the last character.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Control + Home (optional): moves focus to the first row.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Control + End (Optional): moves focus to the last row.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Backspace (Optional): If the combobox is editable, returns focus to the combobox and deletes the character prior to the cursor.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Delete (Optional): If the combobox is editable, returns focus to the combobox, removes the selected state if a suggestion was selected, and removes the inline autocomplete string if present.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the grid using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › The grid allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Selection follows focus so that the cell containing focus is selected.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Horizontal arrow key navigation typically wraps from one row to another.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Vertical arrow key navigation typically wraps from one column to another.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Either the row containing focus is selected or a cell containing a suggested value is selected when any cell in the same row contains focus.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Horizontal key navigation may wrap from one row to another.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Vertical arrow key navigation does not wrap from one column to another.":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Tree Popup Keyboard Interaction › In some implementations of tree popups, some or all parent nodes may serve as suggestion category labels so may not be selectable values. See notes below for how this aspect of the design effects the way selection moves in response to focus movements.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › When focus is in a vertically oriented tree popup:":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Enter: Accepts the currently selected suggested value by closing the popup, placing the selected value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, clears the contents of the combobox.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on a closed node, opens the node; focus and selection do not move.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on a open node, moves focus to the first child node and selects it if it is selectable.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on an end node, does nothing.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on an open node, closes the node.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on a child node that is also either an end node or a closed node, moves focus to its parent node and selects it if it is selectable.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on a root node that is also either an end node or a closed node, does nothing.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Down Arrow: Moves focus to the next node that is focusable without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Up Arrow: Moves focus to the previous node that is focusable without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Home: Moves focus to the first focusable node in the tree without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › End: Moves focus to the last focusable node in the tree without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Any printable character: Otherwise, moves focus to the next suggested value with a name that starts with the characters typed.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the tree using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › The tree allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: The previously selected node, if any, remains selected until focus moves to a node that is selectable.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: There is no selected value.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: In either case, focus is visually distinct from selection so users can readily see if a value is selected or not.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › If nodes in the tree are arranged horizontally (aria-orientation is set to horizontal): Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › If nodes in the tree are arranged horizontally (aria-orientation is set to horizontal): Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Dialog Popup Keyboard Interaction › When focus is in a dialog popup:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Dialog Popup Keyboard Interaction › There are two ways to close the popup and return focus to the combobox: Perform an action in the dialog, such as activate a button, that specifies a value for the combobox.":
      { tests: [[unit("combobox"), "toggles the lit item with Enter or Space in the dialog and stays open; Space after a letter types into the search"]] },
    "combobox › Dialog Popup Keyboard Interaction › There are two ways to close the popup and return focus to the combobox: Cancel out of the dialog, e.g., press Escape or activate the cancel button in the dialog. Canceling either returns focus to the text box without changing the combobox value or returns focus to the combobox and clears the combobox.":
      { tests: [[unit("combobox"), "returns focus to the + button when Escape closes the list"]] },
    "combobox › Dialog Popup Keyboard Interaction › The dialog implements the keyboard interaction defined in the modal dialog pattern.":
      { skip: "Base UI's dialog popup is not modal: its only Tab stop is the search field, so Tab closes it and returns focus to the + button (tested in \"closes the dialog on Tab and returns focus to the + button\"); Escape closes as a modal dialog's does" },
    "combobox › Dialog Popup Keyboard Interaction › Note › Unlike other combobox popups, dialogs do not support aria-activedescendant so DOM focus moves into the dialog from the combobox.":
      { tests: [[unit("combobox"), "opens a dialog named by ComboboxContent from the + button, focus in its search field"]] },
    "combobox › The element that serves as an input and displays the combobox value has role combobox.":
      { tests: [[unit("combobox"), "is a combobox field on Input's surface, with the chevron and no × while empty"]] },
    "combobox › The combobox element has aria-controls set to a value that refers to the element that serves as the popup. Note that aria-controls only needs to be set when the popup is visible. However, it is valid to reference an element that is not visible.":
      { tests: [[unit("combobox"), "points the field at its open list with aria-controls, says it opens a listbox and whether it is open"]] },
    "combobox › The popup is an element that has role listbox, tree, grid, or dialog.":
      { tests: [[unit("combobox"), "points the field at its open list with aria-controls, says it opens a listbox and whether it is open"], [unit("combobox"), "opens a dialog named by ComboboxContent from the + button, focus in its search field"]] },
    "combobox › If the popup has a role other than listbox, the element with role combobox has aria-haspopup set to a value that corresponds to the popup type. That is, aria-haspopup is set to grid, tree, or dialog. Note that elements with role combobox have an implicit aria-haspopup value of listbox.":
      { tests: [[unit("combobox"), "opens a dialog named by ComboboxContent from the + button, focus in its search field"]] },
    "combobox › When the combobox popup is not visible, the element with role combobox has aria-expanded set to false. When the popup element is visible, aria-expanded is set to true. Note that elements with role combobox have a default value for aria-expanded of false.":
      { tests: [[unit("combobox"), "points the field at its open list with aria-controls, says it opens a listbox and whether it is open"]] },
    "combobox › When a combobox receives focus, DOM focus is placed on the combobox element.":
      { tests: [[unit("combobox"), "opens on Down Arrow with the first item lit, focus staying in the field"]] },
    "combobox › When a descendant of a listbox, grid, or tree popup is focused, DOM focus remains on the combobox and the combobox has aria-activedescendant set to a value that refers to the focused element within the popup.":
      { tests: [[unit("combobox"), "keeps DOM focus in the field and points at the lit item with aria-activedescendant"]] },
    "combobox › For a combobox that controls a listbox, grid, or tree popup, when a suggested value is visually indicated as the currently selected value, the option, gridcell, row, or treeitem containing that value has aria-selected set to true.":
      { tests: [[unit("combobox"), "marks the chosen option aria-selected and every other one not, never aria-checked"]] },
    "combobox › If the combobox has a visible label and the combobox element is an HTML element that can be labelled using the HTML label element (e.g., the input element), it is labeled using the label element. Otherwise, if it has a visible label, the combobox element has aria-labelledby set to a value that refers to the labelling element. Otherwise, the combobox element has a label provided by aria-label.":
      { tests: [[unit("combobox"), "is labelled by its FieldLabel, or by aria-label when it stands alone"]] },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: none: When the popup is displayed, the suggested values it contains are the same regardless of the characters typed in the combobox.":
      { skip: "the list changes with what is typed, so it is list, not none (tested in \"says the list autocompletes from what is typed, never inline\")" },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: list: When the popup is triggered, it presents suggested values. If the combobox is editable, the values complete or logically correspond to the characters typed in the combobox.":
      { tests: [[unit("combobox"), "says the list autocompletes from what is typed, never inline"]] },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: both: When the popup is triggered, it presents suggested values that complete or logically correspond to the characters typed in the combobox. In addition, the portion of the selected suggestion that has not been typed by the user, known as the completion string, appears inline after the input cursor in the combobox. The inline completion string is visually highlighted and has a selected state.":
      { skip: "no inline completion: the field holds only what is typed" },
    "combobox › Note › In ARIA 1.0, the combobox referenced its popup with aria-owns instead of aria-controls. While user agents might support comboboxes with aria-owns for backwards compatibility with legacy content, it is strongly recommended that authors use aria-controls.":
      { tests: [[unit("combobox"), "points the field at its open list with aria-controls, says it opens a listbox and whether it is open"]] },
    "combobox › Note › When referring to the roles, states, and properties documentation for the below list of patterns used for popups, keep in mind that a combobox is a single-select widget where selection follows focus in the popup.":
      { skip: "selection follows Enter, not the highlight: see the listbox popup's selection line" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Listbox Roles, States, and Properties":
      { skip: "the listbox lines below are mapped one by one" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Grid Roles, States, and Properties":
      { skip: "the popup is a listbox or, from the chips' + button, a dialog; never a grid" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Tree Roles, States, and Properties":
      { skip: "the popup is a listbox or a dialog; never a tree" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Dialog Roles, States, and Properties":
      { skip: "the dialog popup's lines above are mapped one by one" },
    "listbox › For a vertically oriented listbox:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "listbox › When a single-select listbox receives focus: If none of the options are selected before the listbox receives focus, the first option receives focus. Optionally, the first option may be automatically selected.":
      { skip: "focus stays in the field (aria-activedescendant); Down Arrow lights the first item (tested in \"opens on Down Arrow with the first item lit, focus staying in the field\")" },
    "listbox › When a single-select listbox receives focus: If an option is selected before the listbox receives focus, focus is set on the selected option.":
      { tests: [[unit("combobox"), "opens with the chosen item lit and marked selected"]] },
    "listbox › When a multi-select listbox receives focus: If none of the options are selected before the listbox receives focus, focus is set on the first option and there is no automatic change in the selection state.":
      { tests: [[unit("combobox"), "lights the first item as the dialog opens"]] },
    "listbox › When a multi-select listbox receives focus: If one or more options are selected before the listbox receives focus, focus is set on the first option in the list that is selected.":
      { skip: "Base UI lights the first item as the dialog opens, chosen or not (tested in \"lights the first item as the dialog opens\"); every chosen item is marked selected" },
    "listbox › Down Arrow: Moves focus to the next option. Optionally, in a single-select listbox, selection may also move with focus.":
      { tests: [[unit("combobox"), "moves the lit item down and up with the arrow keys, back to the field past either end"], [unit("combobox"), "lights a disabled item with the arrow keys and never picks it"]] },
    "listbox › Up Arrow: Moves focus to the previous option. Optionally, in a single-select listbox, selection may also move with focus.":
      { tests: [[unit("combobox"), "moves the lit item down and up with the arrow keys, back to the field past either end"]] },
    "listbox › Home (Optional): Moves focus to first option. Optionally, in a single-select listbox, selection may also move with focus. Supporting this key is strongly recommended for lists with more than five options.":
      { skip: "Home moves the caret in the field, as an editable combobox's Home does (tested in \"moves the caret to the start and the end with Home and End, the list staying open\")" },
    "listbox › End (Optional): Moves focus to last option. Optionally, in a single-select listbox, selection may also move with focus. Supporting this key is strongly recommended for lists with more than five options.":
      { skip: "Home moves the caret in the field, as an editable combobox's Home does (tested in \"moves the caret to the start and the end with Home and End, the list staying open\")" },
    "listbox › Type-ahead is recommended for all listboxes, especially those with more than seven options: Type a character: focus moves to the next item with a name that starts with the typed character.":
      { skip: "typing filters the list instead (tested in \"types into the field and filters the list by what is typed\")" },
    "listbox › Type-ahead is recommended for all listboxes, especially those with more than seven options: Type multiple characters in rapid succession: focus moves to the next item with a name that starts with the string of characters typed.":
      { skip: "typing filters the list instead (tested in \"types into the field and filters the list by what is typed\")" },
    "listbox › Multiple Selection: Authors may implement either of two interaction models to support multiple selection: a recommended model that does not require the user to hold a modifier key, such as Shift or Control, while navigating the list or an alternative model that does require modifier keys to be held while navigating in order to avoid losing selection states.":
      { tests: [[unit("combobox"), "toggles the lit item with Enter or Space in the dialog and stays open; Space after a letter types into the search"]] },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Space: changes the selection state of the focused option.":
      { tests: [[unit("combobox"), "toggles the lit item with Enter or Space in the dialog and stays open; Space after a letter types into the search"]] },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Shift + Down Arrow (Optional): Moves focus to and toggles the selected state of the next option.":
      { skip: "optional; Base UI has no range or select-all keys, and Shift and Control edit the search text" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Shift + Up Arrow (Optional): Moves focus to and toggles the selected state of the previous option.":
      { skip: "optional; Base UI has no range or select-all keys, and Shift and Control edit the search text" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Shift + Space (Optional): Selects contiguous items from the most recently selected item to the focused item.":
      { skip: "optional; Base UI has no range or select-all keys, and Shift and Control edit the search text" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Control + Shift + Home (Optional): Selects the focused option and all options up to the first option. Optionally, moves focus to the first option.":
      { skip: "optional; Base UI has no range or select-all keys, and Shift and Control edit the search text" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Control + Shift + End (Optional): Selects the focused option and all options down to the last option. Optionally, moves focus to the last option.":
      { skip: "optional; Base UI has no range or select-all keys, and Shift and Control edit the search text" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Control + A (Optional): Selects all options in the list. Optionally, if all options are selected, it may also unselect all options.":
      { skip: "optional; Base UI has no range or select-all keys, and Shift and Control edit the search text" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Shift + Down Arrow: Moves focus to and toggles the selection state of the next option.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Shift + Up Arrow: Moves focus to and toggles the selection state of the previous option.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Down Arrow: Moves focus to the next option without changing its selection state.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Up Arrow: Moves focus to the previous option without changing its selection state.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Space Changes the selection state of the focused option.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Shift + Space (Optional): Selects contiguous items from the most recently selected item to the focused item.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Shift + Home (Optional): Selects the focused option and all options up to the first option. Optionally, moves focus to the first option.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Shift + End (Optional): Selects the focused option and all options down to the last option. Optionally, moves focus to the last option.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + A (Optional): Selects all options in the list. Optionally, if all options are selected, it may also unselect all options.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Note › DOM focus (the active element) is functionally distinct from the selected state. For more details, see this description of differences between focus and selection.":
      { tests: [[unit("combobox"), "keeps the chosen item until Enter: lighting another changes nothing"]] },
    "listbox › Note › The listbox role supports the aria-activedescendant property, which provides an alternative to moving DOM focus among option elements when implementing keyboard navigation. For details, see Managing Focus in Composites Using aria-activedescendant.":
      { tests: [[unit("combobox"), "keeps DOM focus in the field and points at the lit item with aria-activedescendant"]] },
    "listbox › Note › In a single-select listbox, moving focus may optionally unselect the previously selected option and select the newly focused option. This model of selection is known as \"selection follows focus\". Having selection follow focus can be very helpful in some circumstances and can severely degrade accessibility in others. For additional guidance, see Deciding When to Make Selection Automatically Follow Focus.":
      { skip: "optional; selection follows Enter, not the highlight" },
    "listbox › Note › If selecting or unselecting all options is an important function, implementing separate controls for these actions, such as buttons for \"Select All\" and \"Unselect All\", significantly improves accessibility.":
      { skip: "advice for a list where selecting all matters; chips are removed one by one" },
    "listbox › Note › If the options in a listbox are arranged horizontally: Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "the list is vertical" },
    "listbox › Note › If the options in a listbox are arranged horizontally: Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "the list is vertical" },
    "listbox › An element that contains or owns all the listbox options has role listbox.":
      { tests: [[unit("combobox"), "holds every option in the listbox, directly or in a group named by its ComboboxLabel"]] },
    "listbox › Each option in the listbox has role option and is contained in or owned by either: The element with role listbox.":
      { tests: [[unit("combobox"), "holds every option in the listbox, directly or in a group named by its ComboboxLabel"]] },
    "listbox › Each option in the listbox has role option and is contained in or owned by either: An element with role group that is contained in or owned by the element with role listbox.":
      { tests: [[unit("combobox"), "holds every option in the listbox, directly or in a group named by its ComboboxLabel"]] },
    "listbox › Options contained in a group are referred to as grouped options and form what is called an option group. If a listbox contains grouped options, then: All option groups contain at least one option.":
      { tests: [[unit("combobox"), "holds every option in the listbox, directly or in a group named by its ComboboxLabel"]] },
    "listbox › Options contained in a group are referred to as grouped options and form what is called an option group. If a listbox contains grouped options, then: Each option group has an accessible name provided via aria-label or aria-labelledby.":
      { tests: [[unit("combobox"), "holds every option in the listbox, directly or in a group named by its ComboboxLabel"]] },
    "listbox › If the element with role listbox is not part of another widget, such as a combobox, then it has either a visible label referenced by aria-labelledby or a value specified for aria-label.":
      { skip: "the list is part of the combobox, which names it through aria-controls" },
    "listbox › If the listbox supports selection of more than one option, the element with role listbox has aria-multiselectable set to true. Otherwise, aria-multiselectable is either set to false or the default value of false is implied.":
      { tests: [[unit("combobox"), "opens a dialog named by ComboboxContent from the + button, focus in its search field"], [unit("combobox"), "marks the chosen option aria-selected and every other one not, never aria-checked"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: If the selection state is indicated with aria-selected, then aria-checked is not specified for any options. Alternatively, if the selection state is indicated with aria-checked, then aria-selected is not specified for any options. See notes below regarding considerations for which property to use and for details of the unusual conditions that might allow for both properties in the same listbox.":
      { tests: [[unit("combobox"), "marks the chosen option aria-selected and every other one not, never aria-checked"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: If any options are selected, each selected option has either aria-selected or aria-checked set to true. No more than one option is selected at a time if the element with role listbox does not have aria-multiselectable set to true.":
      { tests: [[unit("combobox"), "marks the chosen option aria-selected and every other one not, never aria-checked"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: All options that are selectable but not selected have either aria-selected or aria-checked set to false.":
      { tests: [[unit("combobox"), "marks the chosen option aria-selected and every other one not, never aria-checked"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: Note that except in listboxes where selection follows focus, the selected state is distinct from focus. For more details, see this description of differences between focus and selection and Deciding When to Make Selection Automatically Follow Focus.":
      { tests: [[unit("combobox"), "keeps the chosen item until Enter: lighting another changes nothing"]] },
    "listbox › If the complete set of available options is not present in the DOM due to dynamic loading as the user scrolls, their aria-setsize and aria-posinset attributes are set appropriately.":
      { skip: "every option is in the page; a filtered list holds only the matches, which are all there" },
    "listbox › If options are arranged horizontally, the element with role listbox has aria-orientation set to horizontal. The default value of aria-orientation for listbox is vertical.":
      { skip: "the list is vertical" },
    "listbox › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: Some design systems use aria-selected for single-select widgets and aria-checked for multi-select widgets. In the absence of factors that would make an alternative convention more appropriate, this is a recommended convention.":
      { skip: "Base UI uses aria-selected with multiple too, a convention the note allows" },
    "listbox › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: The language of instructions and the appearance of the interface might suggest one attribute is more appropriate than the other. For instance, do instructions say to select items? Or, is the visual indicator of selection a check mark?":
      { skip: "advice on choosing between aria-selected and aria-checked; the check mark sits beside aria-selected, as in Select" },
    "listbox › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: It is important to adopt a consistent convention for selection models across a site or app.":
      { skip: "advice; Select, Combobox and Native Select all use aria-selected" },
    "listbox › Note › Conditions that would permit a listbox to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a listbox widget that would have the need for more than one type of state. If both states were to be used within a listbox, all the following conditions need to be satisfied: The meaning and purpose of aria-selected is different from the meaning and purpose of aria-checked in the user interface.":
      { skip: "only aria-selected is used, never both" },
    "listbox › Note › Conditions that would permit a listbox to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a listbox widget that would have the need for more than one type of state. If both states were to be used within a listbox, all the following conditions need to be satisfied: The user interface makes the meaning and purpose of each state apparent.":
      { skip: "only aria-selected is used, never both" },
    "listbox › Note › Conditions that would permit a listbox to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a listbox widget that would have the need for more than one type of state. If both states were to be used within a listbox, all the following conditions need to be satisfied: The user interface provides a separate method for controlling each state.":
      { skip: "only aria-selected is used, never both" },
    "listbox › Note › If aria-owns is set on the listbox element to include elements that are not DOM children of the container, those elements will appear in the reading order in the sequence they are referenced and after any items that are DOM children. Scripts that manage focus need to ensure the visual focus order matches this assistive technology reading order.":
      { skip: "the list uses no aria-owns; its options are its children" },
  },
  dialog: {
    "dialog-modal › In the following description, the term tabbable element refers to any element with a tabindex value of zero or greater. Note that values greater than 0 are strongly discouraged.":
      { skip: "a definition for the lines below; no part of ours sets a tabindex above 0" },
    "dialog-modal › When a dialog opens, focus moves to an element inside the dialog. See notes below regarding initial focus placement.":
      { tests: [[unit("dialog"), "moves focus to the first control when it opens, never to the ×"], [unit("dialog"), "focuses the dialog itself when opened by touch, so no keyboard pops up"], [unit("dialog"), "focuses the dialog itself when opened by touch with scroll=\"outside\" too, never its field"]] },
    "dialog-modal › Tab: Moves focus to the next tabbable element inside the dialog.":
      { tests: [[unit("dialog"), "moves Tab through every control inside and from the last back to the first"]] },
    "dialog-modal › Tab: If focus is on the last tabbable element inside the dialog, moves focus to the first tabbable element inside the dialog.":
      { tests: [[unit("dialog"), "moves Tab through every control inside and from the last back to the first"], [unit("dialog"), "keeps Tab inside: the page behind is never reached"], ["e2e/dialog.spec.ts", "keeps Tab and Shift+Tab inside the dialog as the browser moves focus"]] },
    "dialog-modal › Shift + Tab: Moves focus to the previous tabbable element inside the dialog.":
      { tests: [[unit("dialog"), "moves Shift+Tab back through the controls and from the first to the last"]] },
    "dialog-modal › Shift + Tab: If focus is on the first tabbable element inside the dialog, moves focus to the last tabbable element inside the dialog.":
      { tests: [[unit("dialog"), "moves Shift+Tab back through the controls and from the first to the last"], ["e2e/dialog.spec.ts", "keeps Tab and Shift+Tab inside the dialog as the browser moves focus"]] },
    "dialog-modal › Escape: Closes the dialog.":
      { tests: [[unit("dialog"), "closes on Escape and returns focus to the button that opened it"]] },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If the dialog content includes semantic structures, such as lists, tables, or multiple paragraphs, that need to be perceived in order to easily understand the content, i.e., if the content would be difficult to understand when announced as a single unbroken string, then it is advisable to add tabindex=\"-1\" to a static element at the start of the content and initially focus that element. This makes it easier for assistive technology users to read the content by navigating the semantic structures. Additionally, it is advisable to omit applying aria-describedby to the dialog container in this scenario.":
      { tests: [[unit("dialog"), "focuses a static element at the start with initialFocus, for content read in order"], [unit("dialog"), "leaves aria-describedby off when it has no description"]] },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If content is large enough that focusing the first interactive element could cause the beginning of content to scroll out of view, it is advisable to add tabindex=\"-1\" to a static element at the top of the dialog, such as the dialog title or first paragraph, and initially focus that element.":
      { tests: [["e2e/dialog.spec.ts", "focuses the dialog itself when scroll=\"outside\" makes it taller than the screen, so it opens at the top"]] },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If a dialog contains the final step in a process that is not easily reversible, such as deleting data or completing a financial transaction, it may be advisable to set focus on the least destructive action, especially if undoing the action is difficult or impossible. The Alert Dialog Pattern is often employed in such circumstances.":
      { skip: "Alert Dialog's case: focus starts on its Cancel (tests/alert-dialog.test.tsx); a Dialog sends it there with initialFocus" },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If a dialog is limited to interactions that either provide additional information or continue processing, it may be advisable to set focus to the element that is likely to be most frequently used, such as an OK or Continue button.":
      { tests: [[unit("dialog"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: The invoking element no longer exists. Then, focus is set on another element that provides logical work flow.":
      { tests: [[unit("dialog"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: The work flow design includes the following conditions that can occasionally make focusing a different element a more logical choice: For example, a grid has an associated toolbar with a button for adding rows. The Add Rows button opens a dialog that prompts for the number of rows. After the dialog closes, focus is placed in the first cell of the first new row.":
      { tests: [[unit("dialog"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: It is very unlikely users need to immediately re-invoke the dialog.":
      { tests: [[unit("dialog"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: The task completed in the dialog is directly related to a subsequent step in the work flow.":
      { tests: [[unit("dialog"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › It is strongly recommended that the tab sequence of all dialogs include a visible element with role button that closes the dialog, such as a close icon or cancel button.":
      { tests: [[unit("dialog"), "draws an × last in the popup, a ghost icon button named Close, that closes it"], [unit("dialog"), "moves Tab through every control inside and from the last back to the first"], [unit("dialog"), "adds a Close button to the footer with showCloseButton, in place of the ×"]] },
    "dialog-modal › The element that serves as the dialog container has a role of dialog.":
      { tests: [[unit("dialog"), "opens from its trigger, named and described by its title and description"]] },
    "dialog-modal › All elements required to operate the dialog are descendants of the element that has role dialog.":
      { tests: [[unit("dialog"), "keeps every part inside the dialog, the × included"], [unit("dialog"), "keeps a part outside the edge reachable and working"]] },
    "dialog-modal › The dialog container element has aria-modal set to true.":
      { skip: "Base UI marks the page behind aria-hidden instead (the legacy way the last two lines describe, tested there): aria-modal is still read unevenly, and the hidden page cannot be reached either way" },
    "dialog-modal › The dialog has either: A value set for the aria-labelledby property that refers to a visible dialog title.":
      { tests: [[unit("dialog"), "opens from its trigger, named and described by its title and description"], [unit("dialog"), "warns in development when it has no title"]] },
    "dialog-modal › The dialog has either: A label specified by aria-label.":
      { tests: [[unit("dialog"), "is named by aria-label when the title should not show"]] },
    "dialog-modal › Optionally, the aria-describedby property is set on the element with the dialog role to indicate which element or elements in the dialog contain content that describes the primary purpose or message of the dialog. Specifying descriptive elements enables screen readers to announce the description along with the dialog title and initially focused element when the dialog opens, which is typically helpful only when the descriptive content is simple and can easily be understood without structural information. It is advisable to omit specifying aria-describedby if the dialog content includes semantic structures, such as lists, tables, or multiple paragraphs, that need to be perceived in order to easily understand the content, i.e., if the content would be difficult to understand when announced as a single unbroken string.":
      { tests: [[unit("dialog"), "opens from its trigger, named and described by its title and description"], [unit("dialog"), "leaves aria-describedby off when it has no description"]] },
    "dialog-modal › Note › Because marking a dialog modal by setting aria-modal to true can prevent users of some assistive technologies from perceiving content outside the dialog, users of those technologies will experience severe negative ramifications if a dialog is marked modal but does not behave as a modal for other users. So, mark a dialog modal only when both: Application code prevents all users from interacting in any way with content outside of it.":
      { tests: [[unit("dialog"), "keeps Tab inside: the page behind is never reached"], ["e2e/dialog.spec.ts", "stops a click from reaching the page behind: it lands on the backdrop and closes the dialog"]] },
    "dialog-modal › Note › Because marking a dialog modal by setting aria-modal to true can prevent users of some assistive technologies from perceiving content outside the dialog, users of those technologies will experience severe negative ramifications if a dialog is marked modal but does not behave as a modal for other users. So, mark a dialog modal only when both: Visual styling obscures the content outside of it.":
      { tests: [["e2e/dialog.spec.ts", "covers the page with a backdrop, darker in dark mode"]] },
    "dialog-modal › Note › The aria-modal property introduced by ARIA 1.1 replaces aria-hidden for informing assistive technologies that content outside a dialog is inert. However, in legacy dialog implementations where aria-hidden is used to make content outside a dialog inert for assistive technology users, it is important that: aria-hidden is set to true on each element containing a portion of the inert layer.":
      { tests: [[unit("dialog"), "hides the page behind from assistive technology while it is open, never the dialog itself"]] },
    "dialog-modal › Note › The aria-modal property introduced by ARIA 1.1 replaces aria-hidden for informing assistive technologies that content outside a dialog is inert. However, in legacy dialog implementations where aria-hidden is used to make content outside a dialog inert for assistive technology users, it is important that: The dialog element is not a descendant of any element that has aria-hidden set to true.":
      { tests: [[unit("dialog"), "hides the page behind from assistive technology while it is open, never the dialog itself"]] },
  },
  "dropdown-menu": {
    "menu-button › With focus on the button: Enter: opens the menu and places focus on the first menu item.":
      { tests: [[unit("dropdown-menu"), "opens with Enter on the first item"]] },
    "menu-button › With focus on the button: Space: Opens the menu and places focus on the first menu item.":
      { tests: [[unit("dropdown-menu"), "opens with Space on the first item"]] },
    "menu-button › With focus on the button: (Optional) Down Arrow: opens the menu and moves focus to the first menu item.":
      { tests: [[unit("dropdown-menu"), "opens with Down Arrow on the first item"]] },
    "menu-button › With focus on the button: (Optional) Up Arrow: opens the menu and moves focus to the last menu item.":
      { tests: [[unit("dropdown-menu"), "opens with Up Arrow on the last item"]] },
    "menu-button › The keyboard behaviors needed after the menu is open are described in the Menu and Menubar Pattern.":
      { skip: "points to the menu pattern, whose lines are mapped here too" },
    "menu-button › The element that opens the menu has role button.":
      { tests: [[unit("dropdown-menu"), "is a button that says it opens a menu, whether it is open, and which menu"]] },
    "menu-button › The element with role button has aria-haspopup set to either menu or true.":
      { tests: [[unit("dropdown-menu"), "is a button that says it opens a menu, whether it is open, and which menu"]] },
    "menu-button › When the menu is displayed, the element with role button has aria-expanded set to true. When the menu is hidden, aria-expanded is set to false.":
      { tests: [[unit("dropdown-menu"), "is a button that says it opens a menu, whether it is open, and which menu"]] },
    "menu-button › The element that contains the menu items displayed by activating the button has role menu.":
      { tests: [[unit("dropdown-menu"), "opens a vertical menu named by its trigger"]] },
    "menu-button › Optionally, the element with role button has a value specified for aria-controls that refers to the element with role menu.":
      { tests: [[unit("dropdown-menu"), "is a button that says it opens a menu, whether it is open, and which menu"]] },
    "menu-button › Additional roles, states, and properties needed for the menu element are described in the Menu and Menubar Pattern.":
      { skip: "points to the menu pattern, whose lines are mapped here too" },
    "menu-and-menubar › The following description of keyboard behaviors assumes:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "menu-and-menubar › A horizontal menubar containing several menuitem, menuitemradio, or menuitemcheckbox elements.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Some menuitem elements in the menubar have child submenus that contain vertically arranged items.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Some of the menuitem elements in the submenus have child submenus with items that are also vertically arranged.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › When reading the following descriptions, also keep in mind that:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "menu-and-menubar › Focusable elements, which may have role menuitem, menuitemradio, or menuitemcheckbox, are referred to as items.":
      { skip: "a definition the lines that follow use" },
    "menu-and-menubar › If a behavior applies to only certain types of items, e.g., menuitem elements, the specific role name is used.":
      { skip: "a definition the lines that follow use" },
    "menu-and-menubar › Submenus, also known as popup menus, are elements with role menu.":
      { tests: [[unit("dropdown-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › Except where noted, menus opened from a menubutton behave the same as menus opened from a menubar.":
      { skip: "a definition the lines that follow use" },
    "menu-and-menubar › When a menu opens, or when a menubar receives focus, keyboard focus is placed on the first item. Because menubar and menu elements are composite widgets as described in the practice for Keyboard Navigation Inside Components, Tab and Shift + Tab do not move focus among the items in the menu. Instead, the keyboard commands described in this section enable users to move focus among the elements in a menubar or menu.":
      { tests: [[unit("dropdown-menu"), "opens with Enter on the first item"], [unit("dropdown-menu"), "keeps its items out of the page's Tab order: one roving tabindex, the rest -1"]] },
    "menu-and-menubar › Tab and Shift + Tab: Move focus into a menubar: If focus is moving into the menubar for the first time, focus is set on the first menuitem.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Tab and Shift + Tab: Move focus into a menubar: If the menubar has previously contained focus, focus is optionally set on the menuitem that last had focus. Otherwise, it is set on the first menuitem that is not disabled.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Tab and Shift + Tab: When focus is on a menuitem in a menu or menubar, move focus out of the menu or menubar, and close all menus and submenus.":
      { tests: [[unit("dropdown-menu"), "closes on Tab, focus moving on to what follows the trigger"], [unit("dropdown-menu"), "closes on Shift+Tab, focus going back to the trigger"], [unit("dropdown-menu"), "closes every menu on Tab from a submenu"]] },
    "menu-and-menubar › Tab and Shift + Tab: Note that Tab and Shift + Tab do not move focus into a menu. Unlike a menubar, a menu is not visually persistent, and authors are responsible for ensuring focus moves to an item inside of a menu when the menu opens.":
      { tests: [[unit("dropdown-menu"), "opens with Enter on the first item"], [unit("dropdown-menu"), "opens with Space on the first item"]] },
    "menu-and-menubar › Enter: When focus is on a menuitem that has a submenu, opens the submenu and places focus on its first item.":
      { tests: [[unit("dropdown-menu"), "opens a submenu with Enter and with Space on its first item"]] },
    "menu-and-menubar › Enter: Otherwise, activates the item and closes the menu.":
      { tests: [[unit("dropdown-menu"), "runs the focused item with Enter, closes, and returns focus to the trigger"], [unit("dropdown-menu"), "runs a submenu's item and closes every menu"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitemcheckbox, changes the state without closing the menu.":
      { tests: [[unit("dropdown-menu"), "toggles the focused checkbox item with Space and stays open"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitemradio that is not checked, without closing the menu, checks the focused menuitemradio and unchecks any other checked menuitemradio element in the same group.":
      { tests: [[unit("dropdown-menu"), "checks the focused radio item with Space, unchecks the others, and stays open"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitem that has a submenu, opens the submenu and places focus on its first item.":
      { tests: [[unit("dropdown-menu"), "opens a submenu with Enter and with Space on its first item"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitem that does not have a submenu, activates the menuitem and closes the menu.":
      { tests: [[unit("dropdown-menu"), "runs the focused item with Space and closes"]] },
    "menu-and-menubar › Down Arrow: When focus is on a menuitem in a menubar, and that menuitem has a submenu, opens the submenu and places focus on the first item in the submenu.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Down Arrow: When focus is in a menu, moves focus to the next item, optionally wrapping from the last to the first.":
      { tests: [[unit("dropdown-menu"), "moves focus down and up with the arrow keys, wrapping at either end"]] },
    "menu-and-menubar › Up Arrow: When focus is in a menu, moves focus to the previous item, optionally wrapping from the first to the last.":
      { tests: [[unit("dropdown-menu"), "moves focus down and up with the arrow keys, wrapping at either end"]] },
    "menu-and-menubar › Up Arrow: (Optional): When focus is on a menuitem in a menubar, and that menuitem has a submenu, opens the submenu and places focus on the last item in the submenu.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Right Arrow: When focus is in a menubar, moves focus to the next item, optionally wrapping from the last to the first.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Right Arrow: When focus is in a menu and on a menuitem that has a submenu, opens the submenu and places focus on its first item.":
      { tests: [[unit("dropdown-menu"), "opens a submenu with ArrowRight, its row lit, and closes it with ArrowLeft"]] },
    "menu-and-menubar › Right Arrow: When focus is in a menu and on an item that does not have a submenu, performs the following 3 actions: Note that if the menubar were not present, e.g., the menus were opened from a menubutton, Right Arrow would not do anything when focus is on an item that does not have a submenu.":
      { tests: [[unit("dropdown-menu"), "does nothing on Right Arrow on an item with no submenu"]] },
    "menu-and-menubar › Right Arrow: Closes the submenu and any parent menus.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Right Arrow: Moves focus to the next item in the menubar.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Right Arrow: If focus is now on a menuitem with a submenu, either: (Recommended) opens the submenu of that menuitem without moving focus into the submenu, or opens the submenu of that menuitem and places focus on the first item in the submenu.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Left Arrow: When focus is in a menubar, moves focus to the previous item, optionally wrapping from the first to the last.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menu, closes the submenu and returns focus to the parent menuitem.":
      { tests: [[unit("dropdown-menu"), "opens a submenu with ArrowRight, its row lit, and closes it with ArrowLeft"]] },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menubar, performs the following 3 actions: Closes the submenu.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menubar, performs the following 3 actions: Moves focus to the previous item in the menubar.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menubar, performs the following 3 actions: If focus is now on a menuitem with a submenu, either: (Recommended) opens the submenu of that menuitem without moving focus into the submenu, or opens the submenu of that menuitem and places focus on the first item in the submenu.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › Home: If arrow key wrapping is not supported, moves focus to the first item in the current menu or menubar.":
      { tests: [[unit("dropdown-menu"), "moves focus to the first and last item with Home and End"]] },
    "menu-and-menubar › End: If arrow key wrapping is not supported, moves focus to the last item in the current menu or menubar.":
      { tests: [[unit("dropdown-menu"), "moves focus to the first and last item with Home and End"]] },
    "menu-and-menubar › Any key that corresponds to a printable character (Optional): Move focus to the next item in the current menu whose label begins with that printable character.":
      { tests: [[unit("dropdown-menu"), "jumps to the next item starting with a typed letter"]] },
    "menu-and-menubar › Escape: Close the menu that contains focus and return focus to the element or context, e.g., menu button or parent menuitem, from which the menu was opened.":
      { tests: [[unit("dropdown-menu"), "closes on Escape and returns focus to the trigger"], [unit("dropdown-menu"), "closes only the submenu on Escape, focus back on its row"]] },
    "menu-and-menubar › Note › Disabled menu items are focusable but cannot be activated.":
      { tests: [[unit("dropdown-menu"), "keeps a disabled item focusable but inert"], [unit("dropdown-menu"), "reaches a disabled item with the arrow keys"]] },
    "menu-and-menubar › Note › A separator in a menu is not focusable or interactive.":
      { tests: [[unit("dropdown-menu"), "never focuses a separator: the arrows pass over it"]] },
    "menu-and-menubar › Note › If a menu is opened or a menubar receives focus as a result of a context action, Escape or Enter may return focus to the invoking context. For example, a rich text editor may have a menubar that receives focus when a shortcut key, e.g., alt + F10, is pressed while editing. In this case, pressing Escape or activating a command from the menu may return focus to the editor.":
      { skip: "a menu opened by a shortcut from an editor; ours opens from its button, where Escape and an item return focus (tested)" },
    "menu-and-menubar › Note › Although it is recommended that authors avoid doing so, some implementations of navigation menubars may have menuitem elements that both perform a function and open a submenu. In such implementations, Enter and Space perform a navigation function, e.g., load new content, while Down Arrow, in a horizontal menubar, opens the submenu associated with that same menuitem.":
      { skip: "advises against items that both act and open a submenu; a DropdownMenuSubTrigger only opens its submenu" },
    "menu-and-menubar › Note › When items in a menubar are arranged vertically and items in menu containers are arranged horizontally: Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "a menubar arranged vertically with horizontal menus; ours is a vertical menu with no menubar" },
    "menu-and-menubar › Note › When items in a menubar are arranged vertically and items in menu containers are arranged horizontally: Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "a menubar arranged vertically with horizontal menus; ours is a vertical menu with no menubar" },
    "menu-and-menubar › A menu is a container of items that represent choices. The element serving as the menu has a role of either menu or menubar.":
      { tests: [[unit("dropdown-menu"), "opens a vertical menu named by its trigger"]] },
    "menu-and-menubar › The items contained in a menu are child elements of the containing menu or menubar and have any of the following roles: menuitem":
      { tests: [[unit("dropdown-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › The items contained in a menu are child elements of the containing menu or menubar and have any of the following roles: menuitemcheckbox":
      { tests: [[unit("dropdown-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › The items contained in a menu are child elements of the containing menu or menubar and have any of the following roles: menuitemradio":
      { tests: [[unit("dropdown-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › If activating a menuitem opens a submenu, the menuitem is known as a parent menuitem. A submenu's menu element is: Contained inside the same menu element as its parent menuitem.":
      { skip: "Base UI portals a submenu into <body>, so no menu's scroll or overflow clips it; its row says it opens a menu (aria-haspopup, aria-expanded), the submenu is named by its row, and focus moves into it, which readers follow (tested in tests/dropdown-menu.sr.test.tsx)" },
    "menu-and-menubar › If activating a menuitem opens a submenu, the menuitem is known as a parent menuitem. A submenu's menu element is: Is the sibling element immediately following its parent menuitem.":
      { skip: "the same as the line before: the submenu is portaled, not the row's next sibling" },
    "menu-and-menubar › A parent menuitem has aria-haspopup set to either menu or true.":
      { tests: [[unit("dropdown-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › A parent menuitem has aria-expanded set to false when its child menu is not visible and set to true when the child menu is visible.":
      { tests: [[unit("dropdown-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › One of the following approaches is used to enable scripts to move focus among items in a menu as described in the practice for Keyboard Navigation Inside Components: The menu container has tabindex set to -1 or 0 and aria-activedescendant set to the ID of the focused item.":
      { skip: "the other approach is used: focus moves to each item (the next line)" },
    "menu-and-menubar › One of the following approaches is used to enable scripts to move focus among items in a menu as described in the practice for Keyboard Navigation Inside Components: Each item in the menu has tabindex set to -1, except in a menubar, where the first item has tabindex set to 0.":
      { tests: [[unit("dropdown-menu"), "keeps its items out of the page's Tab order: one roving tabindex, the rest -1"]] },
    "menu-and-menubar › When a menuitemcheckbox or menuitemradio is checked, aria-checked is set to true.":
      { tests: [[unit("dropdown-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › When a menu item is disabled, aria-disabled is set to true.":
      { tests: [[unit("dropdown-menu"), "keeps a disabled item focusable but inert"]] },
    "menu-and-menubar › Items in a menu may be divided into groups by placing an element with a role of separator between groups. For example, this technique should be used when a menu contains a set of menuitemradio items.":
      { tests: [[unit("dropdown-menu"), "divides groups with a horizontal separator"]] },
    "menu-and-menubar › All separators should have aria-orientation consistent with the separator's orientation.":
      { tests: [[unit("dropdown-menu"), "divides groups with a horizontal separator"]] },
    "menu-and-menubar › If a menubar has a visible label, the element with role menubar has aria-labelledby set to a value that refers to the labelling element. Otherwise, the menubar element has a label provided by aria-label.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › If a menubar is vertically oriented, it has aria-orientation set to vertical. The default value of aria-orientation for a menubar is horizontal.":
      { skip: "describes a menubar; ours is a menu button's menu, and no Menubar is built" },
    "menu-and-menubar › An element with role menu either has: aria-labelledby set to a value that refers to the menuitem or button that controls its display.":
      { tests: [[unit("dropdown-menu"), "opens a vertical menu named by its trigger"], [unit("dropdown-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › An element with role menu either has: A label provided by aria-label.":
      { skip: "the other way: each menu is named by its trigger or row (the line before)" },
    "menu-and-menubar › If a menu is horizontally oriented, it has aria-orientation set to horizontal. The default value of aria-orientation for a menu is vertical.":
      { tests: [[unit("dropdown-menu"), "opens a vertical menu named by its trigger"]] },
    "menu-and-menubar › Note › If aria-owns is set on the menu container to include elements that are not DOM children of the container, those elements will appear in the reading order in the sequence they are referenced and after any items that are DOM children. Scripts that manage focus need to ensure the visual focus order matches this assistive technology reading order.":
      { skip: "no aria-owns: a submenu is portaled and reached by focus, never owned" },
  },
  "context-menu": {
    "menu-and-menubar › The following description of keyboard behaviors assumes:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "menu-and-menubar › A horizontal menubar containing several menuitem, menuitemradio, or menuitemcheckbox elements.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Some menuitem elements in the menubar have child submenus that contain vertically arranged items.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Some of the menuitem elements in the submenus have child submenus with items that are also vertically arranged.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › When reading the following descriptions, also keep in mind that:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "menu-and-menubar › Focusable elements, which may have role menuitem, menuitemradio, or menuitemcheckbox, are referred to as items.":
      { skip: "a definition the lines that follow use" },
    "menu-and-menubar › If a behavior applies to only certain types of items, e.g., menuitem elements, the specific role name is used.":
      { skip: "a definition the lines that follow use" },
    "menu-and-menubar › Submenus, also known as popup menus, are elements with role menu.":
      { tests: [[unit("context-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › Except where noted, menus opened from a menubutton behave the same as menus opened from a menubar.":
      { skip: "a definition the lines that follow use" },
    "menu-and-menubar › When a menu opens, or when a menubar receives focus, keyboard focus is placed on the first item. Because menubar and menu elements are composite widgets as described in the practice for Keyboard Navigation Inside Components, Tab and Shift + Tab do not move focus among the items in the menu. Instead, the keyboard commands described in this section enable users to move focus among the elements in a menubar or menu.":
      { tests: [[unit("context-menu"), "opens from the keyboard (Shift+F10, the Menu key) with focus on the first item"], [unit("context-menu"), "keeps its items out of the page's Tab order: one roving tabindex, the rest -1"]] },
    "menu-and-menubar › Tab and Shift + Tab: Move focus into a menubar: If focus is moving into the menubar for the first time, focus is set on the first menuitem.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Tab and Shift + Tab: Move focus into a menubar: If the menubar has previously contained focus, focus is optionally set on the menuitem that last had focus. Otherwise, it is set on the first menuitem that is not disabled.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Tab and Shift + Tab: When focus is on a menuitem in a menu or menubar, move focus out of the menu or menubar, and close all menus and submenus.":
      { tests: [[unit("context-menu"), "closes on Tab, focus going back to the area"], [unit("context-menu"), "closes on Shift+Tab, focus going back to the area"], [unit("context-menu"), "closes every menu on Tab from a submenu"]] },
    "menu-and-menubar › Tab and Shift + Tab: Note that Tab and Shift + Tab do not move focus into a menu. Unlike a menubar, a menu is not visually persistent, and authors are responsible for ensuring focus moves to an item inside of a menu when the menu opens.":
      { tests: [[unit("context-menu"), "opens from the keyboard (Shift+F10, the Menu key) with focus on the first item"]] },
    "menu-and-menubar › Enter: When focus is on a menuitem that has a submenu, opens the submenu and places focus on its first item.":
      { tests: [[unit("context-menu"), "opens a submenu with Enter and with Space on its first item"]] },
    "menu-and-menubar › Enter: Otherwise, activates the item and closes the menu.":
      { tests: [[unit("context-menu"), "runs the focused item with Enter, closes, and returns focus to the area"], [unit("context-menu"), "runs a submenu's item and closes every menu"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitemcheckbox, changes the state without closing the menu.":
      { tests: [[unit("context-menu"), "toggles the focused checkbox item with Space and stays open"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitemradio that is not checked, without closing the menu, checks the focused menuitemradio and unchecks any other checked menuitemradio element in the same group.":
      { tests: [[unit("context-menu"), "checks the focused radio item with Space, unchecks the others, and stays open"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitem that has a submenu, opens the submenu and places focus on its first item.":
      { tests: [[unit("context-menu"), "opens a submenu with Enter and with Space on its first item"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitem that does not have a submenu, activates the menuitem and closes the menu.":
      { tests: [[unit("context-menu"), "runs the focused item with Space and closes"]] },
    "menu-and-menubar › Down Arrow: When focus is on a menuitem in a menubar, and that menuitem has a submenu, opens the submenu and places focus on the first item in the submenu.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Down Arrow: When focus is in a menu, moves focus to the next item, optionally wrapping from the last to the first.":
      { tests: [[unit("context-menu"), "moves focus down and up with the arrow keys, wrapping at either end"]] },
    "menu-and-menubar › Up Arrow: When focus is in a menu, moves focus to the previous item, optionally wrapping from the first to the last.":
      { tests: [[unit("context-menu"), "moves focus down and up with the arrow keys, wrapping at either end"]] },
    "menu-and-menubar › Up Arrow: (Optional): When focus is on a menuitem in a menubar, and that menuitem has a submenu, opens the submenu and places focus on the last item in the submenu.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Right Arrow: When focus is in a menubar, moves focus to the next item, optionally wrapping from the last to the first.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Right Arrow: When focus is in a menu and on a menuitem that has a submenu, opens the submenu and places focus on its first item.":
      { tests: [[unit("context-menu"), "opens a submenu with ArrowRight on its first item, and closes it with ArrowLeft"]] },
    "menu-and-menubar › Right Arrow: When focus is in a menu and on an item that does not have a submenu, performs the following 3 actions: Note that if the menubar were not present, e.g., the menus were opened from a menubutton, Right Arrow would not do anything when focus is on an item that does not have a submenu.":
      { tests: [[unit("context-menu"), "does nothing on Right Arrow on an item with no submenu"]] },
    "menu-and-menubar › Right Arrow: Closes the submenu and any parent menus.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Right Arrow: Moves focus to the next item in the menubar.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Right Arrow: If focus is now on a menuitem with a submenu, either: (Recommended) opens the submenu of that menuitem without moving focus into the submenu, or opens the submenu of that menuitem and places focus on the first item in the submenu.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Left Arrow: When focus is in a menubar, moves focus to the previous item, optionally wrapping from the first to the last.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menu, closes the submenu and returns focus to the parent menuitem.":
      { tests: [[unit("context-menu"), "opens a submenu with ArrowRight on its first item, and closes it with ArrowLeft"]] },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menubar, performs the following 3 actions: Closes the submenu.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menubar, performs the following 3 actions: Moves focus to the previous item in the menubar.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menubar, performs the following 3 actions: If focus is now on a menuitem with a submenu, either: (Recommended) opens the submenu of that menuitem without moving focus into the submenu, or opens the submenu of that menuitem and places focus on the first item in the submenu.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › Home: If arrow key wrapping is not supported, moves focus to the first item in the current menu or menubar.":
      { tests: [[unit("context-menu"), "moves focus to the first and last item with Home and End"]] },
    "menu-and-menubar › End: If arrow key wrapping is not supported, moves focus to the last item in the current menu or menubar.":
      { tests: [[unit("context-menu"), "moves focus to the first and last item with Home and End"]] },
    "menu-and-menubar › Any key that corresponds to a printable character (Optional): Move focus to the next item in the current menu whose label begins with that printable character.":
      { tests: [[unit("context-menu"), "jumps to the next item starting with a typed letter"]] },
    "menu-and-menubar › Escape: Close the menu that contains focus and return focus to the element or context, e.g., menu button or parent menuitem, from which the menu was opened.":
      { tests: [[unit("context-menu"), "closes on Escape and returns focus to the area"], [unit("context-menu"), "closes only the submenu on Escape, focus back on its row"]] },
    "menu-and-menubar › Note › Disabled menu items are focusable but cannot be activated.":
      { tests: [[unit("context-menu"), "keeps a disabled item focusable but inert"], [unit("context-menu"), "reaches a disabled item with the arrow keys"]] },
    "menu-and-menubar › Note › A separator in a menu is not focusable or interactive.":
      { tests: [[unit("context-menu"), "never focuses a separator: the arrows pass over it"]] },
    "menu-and-menubar › Note › If a menu is opened or a menubar receives focus as a result of a context action, Escape or Enter may return focus to the invoking context. For example, a rich text editor may have a menubar that receives focus when a shortcut key, e.g., alt + F10, is pressed while editing. In this case, pressing Escape or activating a command from the menu may return focus to the editor.":
      { tests: [[unit("context-menu"), "closes on Escape and returns focus to the area"], [unit("context-menu"), "runs the focused item with Enter, closes, and returns focus to the area"]] },
    "menu-and-menubar › Note › Although it is recommended that authors avoid doing so, some implementations of navigation menubars may have menuitem elements that both perform a function and open a submenu. In such implementations, Enter and Space perform a navigation function, e.g., load new content, while Down Arrow, in a horizontal menubar, opens the submenu associated with that same menuitem.":
      { skip: "advises against items that both act and open a submenu; a ContextMenuSubTrigger only opens its submenu" },
    "menu-and-menubar › Note › When items in a menubar are arranged vertically and items in menu containers are arranged horizontally: Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "a menubar arranged vertically with horizontal menus; ours is a vertical menu with no menubar" },
    "menu-and-menubar › Note › When items in a menubar are arranged vertically and items in menu containers are arranged horizontally: Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "a menubar arranged vertically with horizontal menus; ours is a vertical menu with no menubar" },
    "menu-and-menubar › A menu is a container of items that represent choices. The element serving as the menu has a role of either menu or menubar.":
      { tests: [[unit("context-menu"), "opens a vertical menu named by its aria-label"]] },
    "menu-and-menubar › The items contained in a menu are child elements of the containing menu or menubar and have any of the following roles: menuitem":
      { tests: [[unit("context-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › The items contained in a menu are child elements of the containing menu or menubar and have any of the following roles: menuitemcheckbox":
      { tests: [[unit("context-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › The items contained in a menu are child elements of the containing menu or menubar and have any of the following roles: menuitemradio":
      { tests: [[unit("context-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › If activating a menuitem opens a submenu, the menuitem is known as a parent menuitem. A submenu's menu element is: Contained inside the same menu element as its parent menuitem.":
      { skip: "Base UI portals a submenu into <body>, so no menu's scroll or overflow clips it; its row says it opens a menu (aria-haspopup, aria-expanded), the submenu is named by its row, and focus moves into it, which readers follow (tested in tests/dropdown-menu.sr.test.tsx)" },
    "menu-and-menubar › If activating a menuitem opens a submenu, the menuitem is known as a parent menuitem. A submenu's menu element is: Is the sibling element immediately following its parent menuitem.":
      { skip: "the same as the line before: the submenu is portaled, not the row's next sibling" },
    "menu-and-menubar › A parent menuitem has aria-haspopup set to either menu or true.":
      { tests: [[unit("context-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › A parent menuitem has aria-expanded set to false when its child menu is not visible and set to true when the child menu is visible.":
      { tests: [[unit("context-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › One of the following approaches is used to enable scripts to move focus among items in a menu as described in the practice for Keyboard Navigation Inside Components: The menu container has tabindex set to -1 or 0 and aria-activedescendant set to the ID of the focused item.":
      { skip: "the other approach is used: focus moves to each item (the next line)" },
    "menu-and-menubar › One of the following approaches is used to enable scripts to move focus among items in a menu as described in the practice for Keyboard Navigation Inside Components: Each item in the menu has tabindex set to -1, except in a menubar, where the first item has tabindex set to 0.":
      { tests: [[unit("context-menu"), "keeps its items out of the page's Tab order: one roving tabindex, the rest -1"]] },
    "menu-and-menubar › When a menuitemcheckbox or menuitemradio is checked, aria-checked is set to true.":
      { tests: [[unit("context-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › When a menu item is disabled, aria-disabled is set to true.":
      { tests: [[unit("context-menu"), "keeps a disabled item focusable but inert"]] },
    "menu-and-menubar › Items in a menu may be divided into groups by placing an element with a role of separator between groups. For example, this technique should be used when a menu contains a set of menuitemradio items.":
      { tests: [[unit("context-menu"), "divides groups with a horizontal separator"]] },
    "menu-and-menubar › All separators should have aria-orientation consistent with the separator's orientation.":
      { tests: [[unit("context-menu"), "divides groups with a horizontal separator"]] },
    "menu-and-menubar › If a menubar has a visible label, the element with role menubar has aria-labelledby set to a value that refers to the labelling element. Otherwise, the menubar element has a label provided by aria-label.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › If a menubar is vertically oriented, it has aria-orientation set to vertical. The default value of aria-orientation for a menubar is horizontal.":
      { skip: "describes a menubar; ours is a context menu, and no Menubar is built" },
    "menu-and-menubar › An element with role menu either has: aria-labelledby set to a value that refers to the menuitem or button that controls its display.":
      { tests: [[unit("context-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › An element with role menu either has: A label provided by aria-label.":
      { tests: [[unit("context-menu"), "opens a vertical menu named by its aria-label"], [unit("context-menu"), "warns in development, once, when nothing names the menu"]] },
    "menu-and-menubar › If a menu is horizontally oriented, it has aria-orientation set to horizontal. The default value of aria-orientation for a menu is vertical.":
      { tests: [[unit("context-menu"), "opens a vertical menu named by its aria-label"]] },
    "menu-and-menubar › Note › If aria-owns is set on the menu container to include elements that are not DOM children of the container, those elements will appear in the reading order in the sequence they are referenced and after any items that are DOM children. Scripts that manage focus need to ensure the visual focus order matches this assistive technology reading order.":
      { skip: "no aria-owns: a submenu is portaled and reached by focus, never owned" },
  },
  "navigation-menu": {
    "disclosure › When the disclosure control has focus:":
      { skip: "the lead-in to the Enter and Space lines that follow" },
    "disclosure › Enter: activates the disclosure control and toggles the visibility of the disclosure content.":
      { tests: [[unit("navigation-menu"), "toggles the focused trigger's panel with Enter, keeping focus on the trigger"], ["e2e/navigation-menu.spec.ts", "opens and closes a panel with Enter and Space, focus staying on the trigger"]] },
    "disclosure › Space: activates the disclosure control and toggles the visibility of the disclosure content.":
      { tests: [[unit("navigation-menu"), "toggles the focused trigger's panel with Space, keeping focus on the trigger"], ["e2e/navigation-menu.spec.ts", "opens and closes a panel with Enter and Space, focus staying on the trigger"]] },
    "disclosure › The element that shows and hides the content has role button.":
      { tests: [[unit("navigation-menu"), "makes each trigger a native button that says whether its panel is shown"], [unit("navigation-menu"), "is a nav landmark named Main, holding a list of triggers and links"]] },
    "disclosure › When the content is visible, the element with role button has aria-expanded set to true. When the content area is hidden, it is set to false.":
      { tests: [[unit("navigation-menu"), "makes each trigger a native button that says whether its panel is shown"], [unit("navigation-menu"), "toggles the focused trigger's panel with Enter, keeping focus on the trigger"]] },
    "disclosure › Optionally, the element with role button has a value specified for aria-controls that refers to the element that contains all the content that is shown or hidden.":
      { tests: [[unit("navigation-menu"), "points the open trigger at its panel with aria-controls"]] },
  },
  collapsible: {
    "disclosure › When the disclosure control has focus:":
      { skip: "the lead-in to the Enter and Space lines that follow" },
    "disclosure › Enter: activates the disclosure control and toggles the visibility of the disclosure content.":
      { tests: [[unit("collapsible"), "shows and hides the content with Enter, focus staying on the trigger"]] },
    "disclosure › Space: activates the disclosure control and toggles the visibility of the disclosure content.":
      { tests: [[unit("collapsible"), "shows and hides the content with Space, focus staying on the trigger"]] },
    "disclosure › The element that shows and hides the content has role button.":
      { tests: [[unit("collapsible"), "makes the trigger a native button that says whether the content shows"]] },
    "disclosure › When the content is visible, the element with role button has aria-expanded set to true. When the content area is hidden, it is set to false.":
      { tests: [[unit("collapsible"), "makes the trigger a native button that says whether the content shows"], [unit("collapsible"), "shows the content on click and hides it on the next"]] },
    "disclosure › Optionally, the element with role button has a value specified for aria-controls that refers to the element that contains all the content that is shown or hidden.":
      { tests: [[unit("collapsible"), "points the trigger at the content with aria-controls while it shows"]] },
  },
  drawer: {
    "dialog-modal › In the following description, the term tabbable element refers to any element with a tabindex value of zero or greater. Note that values greater than 0 are strongly discouraged.":
      { skip: "a definition for the lines below; no part of ours sets a tabindex above 0" },
    "dialog-modal › When a dialog opens, focus moves to an element inside the dialog. See notes below regarding initial focus placement.":
      { tests: [[unit("drawer"), "moves focus to the drawer itself when it opens, and Tab from there to the first control"]] },
    "dialog-modal › Tab: Moves focus to the next tabbable element inside the dialog.":
      { tests: [[unit("drawer"), "moves Tab through every control inside and from the last back to the first"]] },
    "dialog-modal › Tab: If focus is on the last tabbable element inside the dialog, moves focus to the first tabbable element inside the dialog.":
      { tests: [[unit("drawer"), "moves Tab through every control inside and from the last back to the first"], [unit("drawer"), "keeps Tab inside: the page behind is never reached"]] },
    "dialog-modal › Shift + Tab: Moves focus to the previous tabbable element inside the dialog.":
      { tests: [[unit("drawer"), "moves Shift+Tab back through the controls and from the first to the last"]] },
    "dialog-modal › Shift + Tab: If focus is on the first tabbable element inside the dialog, moves focus to the last tabbable element inside the dialog.":
      { tests: [[unit("drawer"), "moves Shift+Tab back through the controls and from the first to the last"]] },
    "dialog-modal › Escape: Closes the dialog.":
      { tests: [[unit("drawer"), "closes on Escape and returns focus to the button that opened it"]] },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If the dialog content includes semantic structures, such as lists, tables, or multiple paragraphs, that need to be perceived in order to easily understand the content, i.e., if the content would be difficult to understand when announced as a single unbroken string, then it is advisable to add tabindex=\"-1\" to a static element at the start of the content and initially focus that element. This makes it easier for assistive technology users to read the content by navigating the semantic structures. Additionally, it is advisable to omit applying aria-describedby to the dialog container in this scenario.":
      { tests: [[unit("drawer"), "moves focus to the drawer itself when it opens, and Tab from there to the first control"], [unit("drawer"), "leaves aria-describedby off when it has no description"]] },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If content is large enough that focusing the first interactive element could cause the beginning of content to scroll out of view, it is advisable to add tabindex=\"-1\" to a static element at the top of the dialog, such as the dialog title or first paragraph, and initially focus that element.":
      { tests: [[unit("drawer"), "moves focus to the drawer itself when it opens, and Tab from there to the first control"]] },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If a dialog contains the final step in a process that is not easily reversible, such as deleting data or completing a financial transaction, it may be advisable to set focus on the least destructive action, especially if undoing the action is difficult or impossible. The Alert Dialog Pattern is often employed in such circumstances.":
      { skip: "Alert Dialog's case; a Drawer sends focus to its least destructive button with initialFocus (the next line's test)" },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If a dialog is limited to interactions that either provide additional information or continue processing, it may be advisable to set focus to the element that is likely to be most frequently used, such as an OK or Continue button.":
      { tests: [[unit("drawer"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: The invoking element no longer exists. Then, focus is set on another element that provides logical work flow.":
      { tests: [[unit("drawer"), "closes on Escape and returns focus to the button that opened it"], [unit("drawer"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: The work flow design includes the following conditions that can occasionally make focusing a different element a more logical choice: For example, a grid has an associated toolbar with a button for adding rows. The Add Rows button opens a dialog that prompts for the number of rows. After the dialog closes, focus is placed in the first cell of the first new row.":
      { tests: [[unit("drawer"), "closes on Escape and returns focus to the button that opened it"], [unit("drawer"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: It is very unlikely users need to immediately re-invoke the dialog.":
      { tests: [[unit("drawer"), "closes on Escape and returns focus to the button that opened it"], [unit("drawer"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: The task completed in the dialog is directly related to a subsequent step in the work flow.":
      { tests: [[unit("drawer"), "closes on Escape and returns focus to the button that opened it"], [unit("drawer"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › It is strongly recommended that the tab sequence of all dialogs include a visible element with role button that closes the dialog, such as a close icon or cancel button.":
      { tests: [[unit("drawer"), "closes from a DrawerClose inside, a button in the Tab order"]] },
    "dialog-modal › The element that serves as the dialog container has a role of dialog.":
      { tests: [[unit("drawer"), "opens from its trigger, named and described by its title and description"]] },
    "dialog-modal › All elements required to operate the dialog are descendants of the element that has role dialog.":
      { tests: [[unit("drawer"), "keeps every part inside the dialog"]] },
    "dialog-modal › The dialog container element has aria-modal set to true.":
      { skip: "Base UI marks the page behind aria-hidden instead (the legacy way the last two lines describe, tested there): aria-modal is still read unevenly, and the hidden page cannot be reached either way" },
    "dialog-modal › The dialog has either: A value set for the aria-labelledby property that refers to a visible dialog title.":
      { tests: [[unit("drawer"), "opens from its trigger, named and described by its title and description"], [unit("drawer"), "warns in development when it has no title"]] },
    "dialog-modal › The dialog has either: A label specified by aria-label.":
      { tests: [[unit("drawer"), "is named by aria-label when the title should not show"]] },
    "dialog-modal › Optionally, the aria-describedby property is set on the element with the dialog role to indicate which element or elements in the dialog contain content that describes the primary purpose or message of the dialog. Specifying descriptive elements enables screen readers to announce the description along with the dialog title and initially focused element when the dialog opens, which is typically helpful only when the descriptive content is simple and can easily be understood without structural information. It is advisable to omit specifying aria-describedby if the dialog content includes semantic structures, such as lists, tables, or multiple paragraphs, that need to be perceived in order to easily understand the content, i.e., if the content would be difficult to understand when announced as a single unbroken string.":
      { tests: [[unit("drawer"), "opens from its trigger, named and described by its title and description"], [unit("drawer"), "leaves aria-describedby off when it has no description"]] },
    "dialog-modal › Note › Because marking a dialog modal by setting aria-modal to true can prevent users of some assistive technologies from perceiving content outside the dialog, users of those technologies will experience severe negative ramifications if a dialog is marked modal but does not behave as a modal for other users. So, mark a dialog modal only when both: Application code prevents all users from interacting in any way with content outside of it.":
      { tests: [[unit("drawer"), "keeps Tab inside: the page behind is never reached"], [unit("drawer"), "covers the page with a backdrop when modal, and with none when not"], [unit("drawer"), "closes when the backdrop is pressed, and stays open with disablePointerDismissal"]] },
    "dialog-modal › Note › Because marking a dialog modal by setting aria-modal to true can prevent users of some assistive technologies from perceiving content outside the dialog, users of those technologies will experience severe negative ramifications if a dialog is marked modal but does not behave as a modal for other users. So, mark a dialog modal only when both: Visual styling obscures the content outside of it.":
      { tests: [[unit("drawer"), "keeps Tab inside: the page behind is never reached"], [unit("drawer"), "covers the page with a backdrop when modal, and with none when not"], [unit("drawer"), "closes when the backdrop is pressed, and stays open with disablePointerDismissal"]] },
    "dialog-modal › Note › The aria-modal property introduced by ARIA 1.1 replaces aria-hidden for informing assistive technologies that content outside a dialog is inert. However, in legacy dialog implementations where aria-hidden is used to make content outside a dialog inert for assistive technology users, it is important that: aria-hidden is set to true on each element containing a portion of the inert layer.":
      { tests: [[unit("drawer"), "hides the page behind from assistive technology while it is open, never the drawer itself"]] },
    "dialog-modal › Note › The aria-modal property introduced by ARIA 1.1 replaces aria-hidden for informing assistive technologies that content outside a dialog is inert. However, in legacy dialog implementations where aria-hidden is used to make content outside a dialog inert for assistive technology users, it is important that: The dialog element is not a descendant of any element that has aria-hidden set to true.":
      { tests: [[unit("drawer"), "hides the page behind from assistive technology while it is open, never the drawer itself"]] },
  },
  sheet: {
    "dialog-modal › In the following description, the term tabbable element refers to any element with a tabindex value of zero or greater. Note that values greater than 0 are strongly discouraged.":
      { skip: "a definition for the lines below; no part of ours sets a tabindex above 0" },
    "dialog-modal › When a dialog opens, focus moves to an element inside the dialog. See notes below regarding initial focus placement.":
      { tests: [[unit("sheet"), "moves focus to the first control when it opens, never to the \u00d7"]] },
    "dialog-modal › Tab: Moves focus to the next tabbable element inside the dialog.":
      { tests: [[unit("sheet"), "moves Tab through every control inside and from the last back to the first"]] },
    "dialog-modal › Tab: If focus is on the last tabbable element inside the dialog, moves focus to the first tabbable element inside the dialog.":
      { tests: [[unit("sheet"), "moves Tab through every control inside and from the last back to the first"], [unit("sheet"), "keeps Tab inside: the page behind is never reached"]] },
    "dialog-modal › Shift + Tab: Moves focus to the previous tabbable element inside the dialog.":
      { tests: [[unit("sheet"), "moves Shift+Tab back through the controls and from the first to the last"]] },
    "dialog-modal › Shift + Tab: If focus is on the first tabbable element inside the dialog, moves focus to the last tabbable element inside the dialog.":
      { tests: [[unit("sheet"), "moves Shift+Tab back through the controls and from the first to the last"]] },
    "dialog-modal › Escape: Closes the dialog.":
      { tests: [[unit("sheet"), "closes on Escape and returns focus to the button that opened it"]] },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If the dialog content includes semantic structures, such as lists, tables, or multiple paragraphs, that need to be perceived in order to easily understand the content, i.e., if the content would be difficult to understand when announced as a single unbroken string, then it is advisable to add tabindex=\"-1\" to a static element at the start of the content and initially focus that element. This makes it easier for assistive technology users to read the content by navigating the semantic structures. Additionally, it is advisable to omit applying aria-describedby to the dialog container in this scenario.":
      { tests: [[unit("sheet"), "sends focus where initialFocus and finalFocus say"], [unit("sheet"), "leaves aria-describedby off when it has no description"]] },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If content is large enough that focusing the first interactive element could cause the beginning of content to scroll out of view, it is advisable to add tabindex=\"-1\" to a static element at the top of the dialog, such as the dialog title or first paragraph, and initially focus that element.":
      { tests: [[unit("sheet"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If a dialog contains the final step in a process that is not easily reversible, such as deleting data or completing a financial transaction, it may be advisable to set focus on the least destructive action, especially if undoing the action is difficult or impossible. The Alert Dialog Pattern is often employed in such circumstances.":
      { skip: "Alert Dialog's case; a Sheet sends focus to its least destructive button with initialFocus (the next line's test)" },
    "dialog-modal › Note › When a dialog opens, focus moves to an element contained in the dialog. Generally, focus is initially set on the first focusable element. However, the most appropriate focus placement will depend on the nature and size of the content. Examples include: If a dialog is limited to interactions that either provide additional information or continue processing, it may be advisable to set focus to the element that is likely to be most frequently used, such as an OK or Continue button.":
      { tests: [[unit("sheet"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: The invoking element no longer exists. Then, focus is set on another element that provides logical work flow.":
      { tests: [[unit("sheet"), "closes on Escape and returns focus to the button that opened it"], [unit("sheet"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: The work flow design includes the following conditions that can occasionally make focusing a different element a more logical choice: For example, a grid has an associated toolbar with a button for adding rows. The Add Rows button opens a dialog that prompts for the number of rows. After the dialog closes, focus is placed in the first cell of the first new row.":
      { tests: [[unit("sheet"), "closes on Escape and returns focus to the button that opened it"], [unit("sheet"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: It is very unlikely users need to immediately re-invoke the dialog.":
      { tests: [[unit("sheet"), "closes on Escape and returns focus to the button that opened it"], [unit("sheet"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › When a dialog closes, focus returns to the element that invoked the dialog unless either: The task completed in the dialog is directly related to a subsequent step in the work flow.":
      { tests: [[unit("sheet"), "closes on Escape and returns focus to the button that opened it"], [unit("sheet"), "sends focus where initialFocus and finalFocus say"]] },
    "dialog-modal › Note › It is strongly recommended that the tab sequence of all dialogs include a visible element with role button that closes the dialog, such as a close icon or cancel button.":
      { tests: [[unit("sheet"), "draws an \u00d7 last in the sheet, a ghost icon button named Close, that closes it"], [unit("sheet"), "moves Tab through every control inside and from the last back to the first"]] },
    "dialog-modal › The element that serves as the dialog container has a role of dialog.":
      { tests: [[unit("sheet"), "opens from its trigger, named and described by its title and description"]] },
    "dialog-modal › All elements required to operate the dialog are descendants of the element that has role dialog.":
      { tests: [[unit("sheet"), "keeps every part inside the dialog, the \u00d7 included, under shadcn's data-slots"]] },
    "dialog-modal › The dialog container element has aria-modal set to true.":
      { skip: "Base UI marks the page behind aria-hidden instead (the legacy way the last two lines describe, tested there): aria-modal is still read unevenly, and the hidden page cannot be reached either way" },
    "dialog-modal › The dialog has either: A value set for the aria-labelledby property that refers to a visible dialog title.":
      { tests: [[unit("sheet"), "opens from its trigger, named and described by its title and description"], [unit("sheet"), "warns in development when it has no title"]] },
    "dialog-modal › The dialog has either: A label specified by aria-label.":
      { tests: [[unit("sheet"), "is named by aria-label when the title should not show"]] },
    "dialog-modal › Optionally, the aria-describedby property is set on the element with the dialog role to indicate which element or elements in the dialog contain content that describes the primary purpose or message of the dialog. Specifying descriptive elements enables screen readers to announce the description along with the dialog title and initially focused element when the dialog opens, which is typically helpful only when the descriptive content is simple and can easily be understood without structural information. It is advisable to omit specifying aria-describedby if the dialog content includes semantic structures, such as lists, tables, or multiple paragraphs, that need to be perceived in order to easily understand the content, i.e., if the content would be difficult to understand when announced as a single unbroken string.":
      { tests: [[unit("sheet"), "opens from its trigger, named and described by its title and description"], [unit("sheet"), "leaves aria-describedby off when it has no description"]] },
    "dialog-modal › Note › Because marking a dialog modal by setting aria-modal to true can prevent users of some assistive technologies from perceiving content outside the dialog, users of those technologies will experience severe negative ramifications if a dialog is marked modal but does not behave as a modal for other users. So, mark a dialog modal only when both: Application code prevents all users from interacting in any way with content outside of it.":
      { tests: [[unit("sheet"), "keeps Tab inside: the page behind is never reached"], [unit("sheet"), "covers the page with Dialog's backdrop when modal, and with none when not"], [unit("sheet"), "closes when the backdrop is pressed"]] },
    "dialog-modal › Note › Because marking a dialog modal by setting aria-modal to true can prevent users of some assistive technologies from perceiving content outside the dialog, users of those technologies will experience severe negative ramifications if a dialog is marked modal but does not behave as a modal for other users. So, mark a dialog modal only when both: Visual styling obscures the content outside of it.":
      { tests: [[unit("sheet"), "keeps Tab inside: the page behind is never reached"], [unit("sheet"), "covers the page with Dialog's backdrop when modal, and with none when not"], [unit("sheet"), "closes when the backdrop is pressed"]] },
    "dialog-modal › Note › The aria-modal property introduced by ARIA 1.1 replaces aria-hidden for informing assistive technologies that content outside a dialog is inert. However, in legacy dialog implementations where aria-hidden is used to make content outside a dialog inert for assistive technology users, it is important that: aria-hidden is set to true on each element containing a portion of the inert layer.":
      { tests: [[unit("sheet"), "hides the page behind from assistive technology while it is open, never the sheet itself"]] },
    "dialog-modal › Note › The aria-modal property introduced by ARIA 1.1 replaces aria-hidden for informing assistive technologies that content outside a dialog is inert. However, in legacy dialog implementations where aria-hidden is used to make content outside a dialog inert for assistive technology users, it is important that: The dialog element is not a descendant of any element that has aria-hidden set to true.":
      { tests: [[unit("sheet"), "hides the page behind from assistive technology while it is open, never the sheet itself"]] },
  },
  "number-field": {
    "spinbutton › Up Arrow: Increases the value.":
      { tests: [[unit("number-field"), "steps the value up with Arrow Up and down with Arrow Down, focus staying on the field"]] },
    "spinbutton › Down Arrow: Decreases the value.":
      { tests: [[unit("number-field"), "steps the value up with Arrow Up and down with Arrow Down, focus staying on the field"]] },
    "spinbutton › Home: If the spinbutton has a minimum value, sets the value to its minimum.":
      { tests: [[unit("number-field"), "goes to min with Home and to max with End"]] },
    "spinbutton › End: If the spinbutton has a maximum value, sets the value to its maximum.":
      { tests: [[unit("number-field"), "goes to min with Home and to max with End"]] },
    "spinbutton › Page Up (Optional): Increases the value by a larger step than Up Arrow.":
      { skip: "optional in the APG, and Base UI leaves the key to the browser; Shift with an arrow takes the larger step (\"steps by largeStep with Shift and by smallStep with Alt\")" },
    "spinbutton › Page Down (Optional): Decreases the value by a larger step than Down Arrow.":
      { skip: "optional in the APG, and Base UI leaves the key to the browser; Shift with an arrow takes the larger step (\"steps by largeStep with Shift and by smallStep with Alt\")" },
    "spinbutton › If the spinbutton text field allows directly editing the value, the following keys are supported: Standard single line text editing keys appropriate for the device platform (see note below).":
      { tests: [[unit("number-field"), "takes typed digits and keeps the text editing keys"]] },
    "spinbutton › If the spinbutton text field allows directly editing the value, the following keys are supported: Printable Characters: Type characters in the textbox. Note that many implementations allow only certain characters as part of the value and prevent input of any other characters. For example, an hour-and-minute spinner would allow only integer values from 0 to 59, the colon ':', and the letters 'AM' and 'PM'. Any other character input does not change the contents of the text field nor the value of the spinbutton.":
      { tests: [[unit("number-field"), "takes typed digits and keeps the text editing keys"], [unit("number-field"), "refuses letters"]] },
    "spinbutton › Note › Focus remains on the text field during operation.":
      { tests: [[unit("number-field"), "steps the value up with Arrow Up and down with Arrow Down, focus staying on the field"]] },
    "spinbutton › Note › Standard single line text editing keys appropriate for the device platform: include keys for input, cursor movement, selection, and text manipulation.":
      { tests: [[unit("number-field"), "takes typed digits and keeps the text editing keys"]] },
    "spinbutton › Note › Standard single line text editing keys appropriate for the device platform: Standard key assignments for editing functions depend on the device operating system.":
      { skip: "a note about platforms; the field is a native input, so the keys are the platform's" },
    "spinbutton › Note › Standard single line text editing keys appropriate for the device platform: The most robust approach for providing text editing functions is to rely on browsers, which supply them for HTML inputs with type text and for elements with the contenteditable HTML attribute.":
      { tests: [[unit("number-field"), "is a text field a screen reader calls a number field, named by its label"]] },
    "spinbutton › Note › Standard single line text editing keys appropriate for the device platform: IMPORTANT: Be sure that JavaScript does not interfere with browser-provided text editing functions by capturing key events for the keys used to perform them.":
      { tests: [[unit("number-field"), "takes typed digits and keeps the text editing keys"]] },
    "spinbutton › The focusable element serving as the spinbutton has role spinbutton. This is typically an element that supports text input.":
      { skip: "Base UI keeps a native text input, which a screen reader calls a number field (aria-roledescription), with the formatted value as its text (\"$49.00\"); a spinbutton's aria-valuenow could only say the bare number. Tested as it is: \"is a text field a screen reader calls a number field, named by its label\"" },
    "spinbutton › The spinbutton element has the aria-valuenow property set to a decimal value representing the current value of the spinbutton.":
      { skip: "Base UI keeps a native text input, which a screen reader calls a number field (aria-roledescription), with the formatted value as its text (\"$49.00\"); a spinbutton's aria-valuenow could only say the bare number. Tested as it is: \"is a text field a screen reader calls a number field, named by its label\"" },
    "spinbutton › The spinbutton element has the aria-valuemin property set to a decimal value representing the minimum allowed value of the spinbutton if it has a known minimum value.":
      { skip: "Base UI keeps a native text input, which a screen reader calls a number field (aria-roledescription), with the formatted value as its text (\"$49.00\"); a spinbutton's aria-valuenow could only say the bare number. Tested as it is: \"is a text field a screen reader calls a number field, named by its label\"; min is enforced (\"stops at min and max with the keys\")" },
    "spinbutton › The spinbutton element has the aria-valuemax property set to a decimal value representing the maximum allowed value of the spinbutton if it has a known maximum value.":
      { skip: "Base UI keeps a native text input, which a screen reader calls a number field (aria-roledescription), with the formatted value as its text (\"$49.00\"); a spinbutton's aria-valuenow could only say the bare number. Tested as it is: \"is a text field a screen reader calls a number field, named by its label\"; max is enforced (\"stops at min and max with the keys\")" },
    "spinbutton › If the value of aria-valuenow is not user-friendly, e.g., the day of the week is represented by a number, the aria-valuetext property is set on the spinbutton element to a string that makes the spinbutton value understandable, e.g., \"Monday\".":
      { tests: [[unit("number-field"), "writes the value as format says, and still holds a plain number"]] },
    "spinbutton › If the spinbutton has a visible label, it is referenced by aria-labelledby on the spinbutton element. Otherwise, the spinbutton element has a label provided by aria-label.":
      { tests: [[unit("number-field"), "is a text field a screen reader calls a number field, named by its label"], [unit("number-field"), "warns in development when nothing names the field"]] },
    "spinbutton › The spinbutton element has aria-invalid set to true if the value is outside the allowed range. Note that most implementations prevent input of invalid values, but in some scenarios, blocking all invalid input may not be practical.":
      { tests: [[unit("number-field"), "marks the field invalid inside an invalid Field"], [unit("number-field"), "clamps a typed value to the range when the field loses focus"]] },
  },
  meter: {
    "meter › Not applicable.":
      { skip: "the pattern's keyboard section: a meter takes no keys and no focus (\"takes no focus and no keys\")" },
    "meter › The element serving as the meter has a role of meter.":
      { tests: [[unit("meter"), "is a meter with its value, minimum and maximum"]] },
    "meter › The meter has aria-valuenow set to a decimal value between aria-valuemin and aria-valuemax representing the current value of the meter.":
      { tests: [[unit("meter"), "is a meter with its value, minimum and maximum"]] },
    "meter › The meter has aria-valuemin set to a decimal value less than aria-valuemax.":
      { tests: [[unit("meter"), "is a meter with its value, minimum and maximum"], [unit("meter"), "takes its own range from min and max"]] },
    "meter › The meter has aria-valuemax set to a decimal value greater than aria-valuemin.":
      { tests: [[unit("meter"), "is a meter with its value, minimum and maximum"], [unit("meter"), "takes its own range from min and max"]] },
    "meter › Assistive technologies often present aria-valuenow as a percentage. If conveying the value of the meter only in terms of a percentage would not be user friendly, the aria-valuetext property is set to a string that makes the meter value understandable. For example, a battery meter value might be conveyed as aria-valuetext=\"50% (6 hours) remaining\".":
      { tests: [[unit("meter"), "says the value as a percentage, or in the words getAriaValueText gives"]] },
    "meter › If the meter has a visible label, it is referenced by aria-labelledby on the element with role meter. Otherwise, the element with role meter has a label provided by aria-label.":
      { tests: [[unit("meter"), "is named by its MeterLabel, or by aria-label without one"], [unit("meter"), "warns in development when nothing names it"]] },
  },
  menubar: {
    "menu-and-menubar › The following description of keyboard behaviors assumes:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "menu-and-menubar › A horizontal menubar containing several menuitem, menuitemradio, or menuitemcheckbox elements.":
      { tests: [[unit("menubar"), "is a menubar of menu items, named by aria-label, horizontal by default"]] },
    "menu-and-menubar › Some menuitem elements in the menubar have child submenus that contain vertically arranged items.":
      { tests: [[unit("menubar"), "opens a menu with Arrow Down and puts focus on its first item"]] },
    "menu-and-menubar › Some of the menuitem elements in the submenus have child submenus with items that are also vertically arranged.":
      { tests: [[unit("menubar"), "opens a submenu with Arrow Right on its row, and Arrow Left closes only that submenu"]] },
    "menu-and-menubar › When reading the following descriptions, also keep in mind that:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "menu-and-menubar › Focusable elements, which may have role menuitem, menuitemradio, or menuitemcheckbox, are referred to as items.":
      { skip: "a definition the lines that follow use" },
    "menu-and-menubar › If a behavior applies to only certain types of items, e.g., menuitem elements, the specific role name is used.":
      { skip: "a definition the lines that follow use" },
    "menu-and-menubar › Submenus, also known as popup menus, are elements with role menu.":
      { tests: [[unit("dropdown-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › Except where noted, menus opened from a menubutton behave the same as menus opened from a menubar.":
      { skip: "a definition the lines that follow use" },
    "menu-and-menubar › When a menu opens, or when a menubar receives focus, keyboard focus is placed on the first item. Because menubar and menu elements are composite widgets as described in the practice for Keyboard Navigation Inside Components, Tab and Shift + Tab do not move focus among the items in the menu. Instead, the keyboard commands described in this section enable users to move focus among the elements in a menubar or menu.":
      { tests: [[unit("dropdown-menu"), "opens with Enter on the first item"], [unit("dropdown-menu"), "keeps its items out of the page's Tab order: one roving tabindex, the rest -1"]] },
    "menu-and-menubar › Tab and Shift + Tab: Move focus into a menubar: If focus is moving into the menubar for the first time, focus is set on the first menuitem.":
      { tests: [[unit("menubar"), "takes one Tab stop: Tab reaches the first menu and the next Tab leaves the bar"]] },
    "menu-and-menubar › Tab and Shift + Tab: Move focus into a menubar: If the menubar has previously contained focus, focus is optionally set on the menuitem that last had focus. Otherwise, it is set on the first menuitem that is not disabled.":
      { tests: [[unit("menubar"), "comes back to the menu that last had focus"]] },
    "menu-and-menubar › Tab and Shift + Tab: When focus is on a menuitem in a menu or menubar, move focus out of the menu or menubar, and close all menus and submenus.":
      { tests: [[unit("dropdown-menu"), "closes on Tab, focus moving on to what follows the trigger"], [unit("dropdown-menu"), "closes on Shift+Tab, focus going back to the trigger"], [unit("dropdown-menu"), "closes every menu on Tab from a submenu"]] },
    "menu-and-menubar › Tab and Shift + Tab: Note that Tab and Shift + Tab do not move focus into a menu. Unlike a menubar, a menu is not visually persistent, and authors are responsible for ensuring focus moves to an item inside of a menu when the menu opens.":
      { tests: [[unit("dropdown-menu"), "opens with Enter on the first item"], [unit("dropdown-menu"), "opens with Space on the first item"]] },
    "menu-and-menubar › Enter: When focus is on a menuitem that has a submenu, opens the submenu and places focus on its first item.":
      { tests: [[unit("dropdown-menu"), "opens a submenu with Enter and with Space on its first item"]] },
    "menu-and-menubar › Enter: Otherwise, activates the item and closes the menu.":
      { tests: [[unit("dropdown-menu"), "runs the focused item with Enter, closes, and returns focus to the trigger"], [unit("dropdown-menu"), "runs a submenu's item and closes every menu"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitemcheckbox, changes the state without closing the menu.":
      { tests: [[unit("dropdown-menu"), "toggles the focused checkbox item with Space and stays open"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitemradio that is not checked, without closing the menu, checks the focused menuitemradio and unchecks any other checked menuitemradio element in the same group.":
      { tests: [[unit("dropdown-menu"), "checks the focused radio item with Space, unchecks the others, and stays open"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitem that has a submenu, opens the submenu and places focus on its first item.":
      { tests: [[unit("dropdown-menu"), "opens a submenu with Enter and with Space on its first item"]] },
    "menu-and-menubar › Space: (Optional): When focus is on a menuitem that does not have a submenu, activates the menuitem and closes the menu.":
      { tests: [[unit("dropdown-menu"), "runs the focused item with Space and closes"]] },
    "menu-and-menubar › Down Arrow: When focus is on a menuitem in a menubar, and that menuitem has a submenu, opens the submenu and places focus on the first item in the submenu.":
      { tests: [[unit("menubar"), "opens a menu with Arrow Down and puts focus on its first item"]] },
    "menu-and-menubar › Down Arrow: When focus is in a menu, moves focus to the next item, optionally wrapping from the last to the first.":
      { tests: [[unit("dropdown-menu"), "moves focus down and up with the arrow keys, wrapping at either end"]] },
    "menu-and-menubar › Up Arrow: When focus is in a menu, moves focus to the previous item, optionally wrapping from the first to the last.":
      { tests: [[unit("dropdown-menu"), "moves focus down and up with the arrow keys, wrapping at either end"]] },
    "menu-and-menubar › Up Arrow: (Optional): When focus is on a menuitem in a menubar, and that menuitem has a submenu, opens the submenu and places focus on the last item in the submenu.":
      { skip: "optional in the APG; not tested here: Base UI's Menubar decides it, and Arrow Down, Enter and Space open the menu (tested)" },
    "menu-and-menubar › Right Arrow: When focus is in a menubar, moves focus to the next item, optionally wrapping from the last to the first.":
      { tests: [[unit("menubar"), "moves between the menus with Arrow Right and Arrow Left, round at the ends"]] },
    "menu-and-menubar › Right Arrow: When focus is in a menu and on a menuitem that has a submenu, opens the submenu and places focus on its first item.":
      { tests: [[unit("dropdown-menu"), "opens a submenu with ArrowRight, its row lit, and closes it with ArrowLeft"]] },
    "menu-and-menubar › Right Arrow: When focus is in a menu and on an item that does not have a submenu, performs the following 3 actions: Note that if the menubar were not present, e.g., the menus were opened from a menubutton, Right Arrow would not do anything when focus is on an item that does not have a submenu.":
      { tests: [[unit("dropdown-menu"), "does nothing on Right Arrow on an item with no submenu"]] },
    "menu-and-menubar › Right Arrow: Closes the submenu and any parent menus.":
      { tests: [[unit("menubar"), "moves from an open menu to the next one with Arrow Right"]] },
    "menu-and-menubar › Right Arrow: Moves focus to the next item in the menubar.":
      { tests: [[unit("menubar"), "moves from an open menu to the next one with Arrow Right"]] },
    "menu-and-menubar › Right Arrow: If focus is now on a menuitem with a submenu, either: (Recommended) opens the submenu of that menuitem without moving focus into the submenu, or opens the submenu of that menuitem and places focus on the first item in the submenu.":
      { tests: [[unit("menubar"), "moves from an open menu to the next one with Arrow Right"]] },
    "menu-and-menubar › Left Arrow: When focus is in a menubar, moves focus to the previous item, optionally wrapping from the first to the last.":
      { tests: [[unit("menubar"), "moves between the menus with Arrow Right and Arrow Left, round at the ends"]] },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menu, closes the submenu and returns focus to the parent menuitem.":
      { tests: [[unit("dropdown-menu"), "opens a submenu with ArrowRight, its row lit, and closes it with ArrowLeft"]] },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menubar, performs the following 3 actions: Closes the submenu.":
      { tests: [["e2e/menubar.spec.ts", "opens a menu with Arrow Down on its first item, and Arrow Right and Arrow Left go to the next and the previous menu"]] },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menubar, performs the following 3 actions: Moves focus to the previous item in the menubar.":
      { tests: [["e2e/menubar.spec.ts", "opens a menu with Arrow Down on its first item, and Arrow Right and Arrow Left go to the next and the previous menu"]] },
    "menu-and-menubar › Left Arrow: When focus is in a submenu of an item in a menubar, performs the following 3 actions: If focus is now on a menuitem with a submenu, either: (Recommended) opens the submenu of that menuitem without moving focus into the submenu, or opens the submenu of that menuitem and places focus on the first item in the submenu.":
      { tests: [["e2e/menubar.spec.ts", "opens a menu with Arrow Down on its first item, and Arrow Right and Arrow Left go to the next and the previous menu"]] },
    "menu-and-menubar › Home: If arrow key wrapping is not supported, moves focus to the first item in the current menu or menubar.":
      { tests: [[unit("menubar"), "goes to the first and the last menu with Home and End"]] },
    "menu-and-menubar › End: If arrow key wrapping is not supported, moves focus to the last item in the current menu or menubar.":
      { tests: [[unit("menubar"), "goes to the first and the last menu with Home and End"]] },
    "menu-and-menubar › Any key that corresponds to a printable character (Optional): Move focus to the next item in the current menu whose label begins with that printable character.":
      { tests: [[unit("dropdown-menu"), "jumps to the next item starting with a typed letter"]] },
    "menu-and-menubar › Escape: Close the menu that contains focus and return focus to the element or context, e.g., menu button or parent menuitem, from which the menu was opened.":
      { tests: [[unit("dropdown-menu"), "closes on Escape and returns focus to the trigger"], [unit("dropdown-menu"), "closes only the submenu on Escape, focus back on its row"]] },
    "menu-and-menubar › Note › Disabled menu items are focusable but cannot be activated.":
      { tests: [[unit("dropdown-menu"), "keeps a disabled item focusable but inert"], [unit("dropdown-menu"), "reaches a disabled item with the arrow keys"]] },
    "menu-and-menubar › Note › A separator in a menu is not focusable or interactive.":
      { tests: [[unit("dropdown-menu"), "never focuses a separator: the arrows pass over it"]] },
    "menu-and-menubar › Note › If a menu is opened or a menubar receives focus as a result of a context action, Escape or Enter may return focus to the invoking context. For example, a rich text editor may have a menubar that receives focus when a shortcut key, e.g., alt + F10, is pressed while editing. In this case, pressing Escape or activating a command from the menu may return focus to the editor.":
      { skip: "a menu opened by a shortcut from an editor; ours opens from its button, where Escape and an item return focus (tested)" },
    "menu-and-menubar › Note › Although it is recommended that authors avoid doing so, some implementations of navigation menubars may have menuitem elements that both perform a function and open a submenu. In such implementations, Enter and Space perform a navigation function, e.g., load new content, while Down Arrow, in a horizontal menubar, opens the submenu associated with that same menuitem.":
      { skip: "advises against items that both act and open a submenu; a DropdownMenuSubTrigger only opens its submenu" },
    "menu-and-menubar › Note › When items in a menubar are arranged vertically and items in menu containers are arranged horizontally: Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "a vertical bar is Base UI's orientation=\"vertical\" (its aria-orientation is tested); the docs and examples show the horizontal bar only" },
    "menu-and-menubar › Note › When items in a menubar are arranged vertically and items in menu containers are arranged horizontally: Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "a vertical bar is Base UI's orientation=\"vertical\" (its aria-orientation is tested); the docs and examples show the horizontal bar only" },
    "menu-and-menubar › A menu is a container of items that represent choices. The element serving as the menu has a role of either menu or menubar.":
      { tests: [[unit("dropdown-menu"), "opens a vertical menu named by its trigger"]] },
    "menu-and-menubar › The items contained in a menu are child elements of the containing menu or menubar and have any of the following roles: menuitem":
      { tests: [[unit("dropdown-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › The items contained in a menu are child elements of the containing menu or menubar and have any of the following roles: menuitemcheckbox":
      { tests: [[unit("dropdown-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › The items contained in a menu are child elements of the containing menu or menubar and have any of the following roles: menuitemradio":
      { tests: [[unit("dropdown-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › If activating a menuitem opens a submenu, the menuitem is known as a parent menuitem. A submenu's menu element is: Contained inside the same menu element as its parent menuitem.":
      { skip: "Base UI portals a submenu into <body>, so no menu's scroll or overflow clips it; its row says it opens a menu (aria-haspopup, aria-expanded), the submenu is named by its row, and focus moves into it, which readers follow (tested in tests/dropdown-menu.sr.test.tsx)" },
    "menu-and-menubar › If activating a menuitem opens a submenu, the menuitem is known as a parent menuitem. A submenu's menu element is: Is the sibling element immediately following its parent menuitem.":
      { skip: "the same as the line before: the submenu is portaled, not the row's next sibling" },
    "menu-and-menubar › A parent menuitem has aria-haspopup set to either menu or true.":
      { tests: [[unit("dropdown-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › A parent menuitem has aria-expanded set to false when its child menu is not visible and set to true when the child menu is visible.":
      { tests: [[unit("dropdown-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › One of the following approaches is used to enable scripts to move focus among items in a menu as described in the practice for Keyboard Navigation Inside Components: The menu container has tabindex set to -1 or 0 and aria-activedescendant set to the ID of the focused item.":
      { skip: "the other approach is used: focus moves to each item (the next line)" },
    "menu-and-menubar › One of the following approaches is used to enable scripts to move focus among items in a menu as described in the practice for Keyboard Navigation Inside Components: Each item in the menu has tabindex set to -1, except in a menubar, where the first item has tabindex set to 0.":
      { tests: [[unit("dropdown-menu"), "keeps its items out of the page's Tab order: one roving tabindex, the rest -1"]] },
    "menu-and-menubar › When a menuitemcheckbox or menuitemradio is checked, aria-checked is set to true.":
      { tests: [[unit("dropdown-menu"), "holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked"]] },
    "menu-and-menubar › When a menu item is disabled, aria-disabled is set to true.":
      { tests: [[unit("dropdown-menu"), "keeps a disabled item focusable but inert"]] },
    "menu-and-menubar › Items in a menu may be divided into groups by placing an element with a role of separator between groups. For example, this technique should be used when a menu contains a set of menuitemradio items.":
      { tests: [[unit("dropdown-menu"), "divides groups with a horizontal separator"]] },
    "menu-and-menubar › All separators should have aria-orientation consistent with the separator's orientation.":
      { tests: [[unit("dropdown-menu"), "divides groups with a horizontal separator"]] },
    "menu-and-menubar › If a menubar has a visible label, the element with role menubar has aria-labelledby set to a value that refers to the labelling element. Otherwise, the menubar element has a label provided by aria-label.":
      { tests: [[unit("menubar"), "is a menubar of menu items, named by aria-label, horizontal by default"], [unit("menubar"), "warns in development when nothing names the bar"]] },
    "menu-and-menubar › If a menubar is vertically oriented, it has aria-orientation set to vertical. The default value of aria-orientation for a menubar is horizontal.":
      { tests: [[unit("menubar"), "says vertical when the bar is a column"]] },
    "menu-and-menubar › An element with role menu either has: aria-labelledby set to a value that refers to the menuitem or button that controls its display.":
      { tests: [[unit("dropdown-menu"), "opens a vertical menu named by its trigger"], [unit("dropdown-menu"), "says its row opens a menu and whether it is open"]] },
    "menu-and-menubar › An element with role menu either has: A label provided by aria-label.":
      { skip: "the other way: each menu is named by its trigger or row (the line before)" },
    "menu-and-menubar › If a menu is horizontally oriented, it has aria-orientation set to horizontal. The default value of aria-orientation for a menu is vertical.":
      { tests: [[unit("dropdown-menu"), "opens a vertical menu named by its trigger"]] },
    "menu-and-menubar › Note › If aria-owns is set on the menu container to include elements that are not DOM children of the container, those elements will appear in the reading order in the sequence they are referenced and after any items that are DOM children. Scripts that manage focus need to ensure the visual focus order matches this assistive technology reading order.":
      { skip: "no aria-owns: a submenu is portaled and reached by focus, never owned" },
  },
  autocomplete: {
    "combobox › Tab: The combobox is in the page Tab sequence.":
      { tests: [[unit("autocomplete"), "keeps the × out of the Tab order: the field is one stop"]] },
    "combobox › Note: The popup indicator icon or button (if present), the popup, and the popup descendants are excluded from the page Tab sequence.":
      { tests: [[unit("autocomplete"), "keeps the × out of the Tab order: the field is one stop"]] },
    "combobox › Combobox Keyboard Interaction › When focus is in the combobox:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Combobox Keyboard Interaction › Down Arrow: If the popup is available, moves focus into the popup: If the autocomplete behavior automatically selected a suggestion before Down Arrow was pressed, focus is placed on the suggestion following the automatically selected suggestion.":
      { tests: [[unit("autocomplete"), "lights the first match as you type with autoHighlight, so Enter picks it"]] },
    "combobox › Combobox Keyboard Interaction › Down Arrow: If the popup is available, moves focus into the popup: Otherwise, places focus on the first focusable element in the popup.":
      { tests: [[unit("autocomplete"), "lights the first item on Down Arrow, focus staying in the field"]] },
    "combobox › Combobox Keyboard Interaction › Up Arrow (Optional): If the popup is available, places focus on the last focusable element in the popup.":
      { tests: [[unit("autocomplete"), "lights the last item on Up Arrow"]] },
    "combobox › Combobox Keyboard Interaction › Escape: Dismisses the popup if it is visible. Optionally, if the popup is hidden before Escape is pressed, clears the combobox.":
      { tests: [[unit("autocomplete"), "closes on Escape and keeps what was typed"]] },
    "combobox › Combobox Keyboard Interaction › Enter: If the combobox is editable and an autocomplete suggestion is selected in the popup, accepts the suggestion either by placing the input cursor at the end of the accepted value in the combobox or by performing a default action on the value. For example, in a messaging application, the default action may be to add the accepted value to a list of message recipients and then clear the combobox so the user can add another recipient.":
      { tests: [[unit("autocomplete"), "picks the lit item with Enter: its text fills the field and the list closes"]] },
    "combobox › Combobox Keyboard Interaction › Printable Characters: If the combobox is editable, type characters in the combobox. Note that some implementations may regard certain characters as invalid and prevent their input.":
      { tests: [[unit("autocomplete"), "types into the field and filters the list by what is typed"]] },
    "combobox › Combobox Keyboard Interaction › Printable Characters: If the combobox is not editable, optionally moves focus to a value that starts with the typed characters.":
      { skip: "the field is editable" },
    "combobox › Combobox Keyboard Interaction › If the combobox is editable, it supports standard single line text editing keys appropriate for the device platform (see note below).":
      { tests: [[unit("autocomplete"), "moves the caret with Left and Right Arrow, the list staying open"], [unit("autocomplete"), "moves the caret to the start and the end with Home and End, the list staying open"]] },
    "combobox › Combobox Keyboard Interaction › Alt + Down Arrow (Optional): If the popup is available but not displayed, displays the popup without moving focus.":
      { skip: "optional and not tested here: the list opens as text is typed, and Down Arrow lights its first item (tested)" },
    "combobox › Combobox Keyboard Interaction › Alt + Up Arrow (Optional): If the popup is displayed: If the popup contains focus, returns focus to the combobox.":
      { skip: "optional; focus never leaves the field (aria-activedescendant), and Base UI treats Alt+Up Arrow as Up Arrow; Escape closes" },
    "combobox › Combobox Keyboard Interaction › Alt + Up Arrow (Optional): If the popup is displayed: Closes the popup.":
      { skip: "optional; focus never leaves the field (aria-activedescendant), and Base UI treats Alt+Up Arrow as Up Arrow; Escape closes" },
    "combobox › Combobox Keyboard Interaction › Note › Standard single line text editing keys appropriate for the device platform:":
      { skip: "keys a browser's text field handles itself; Base UI leaves them to it (Left, Right, Home, End, Backspace and Delete tested)" },
    "combobox › Combobox Keyboard Interaction › Note › include keys for input, cursor movement, selection, and text manipulation.":
      { skip: "keys a browser's text field handles itself; Base UI leaves them to it (Left, Right, Home, End, Backspace and Delete tested)" },
    "combobox › Combobox Keyboard Interaction › Note › Standard key assignments for editing functions depend on the device operating system.":
      { skip: "keys a browser's text field handles itself; Base UI leaves them to it (Left, Right, Home, End, Backspace and Delete tested)" },
    "combobox › Combobox Keyboard Interaction › Note › The most robust approach for providing text editing functions is to rely on browsers, which supply them for HTML inputs with type text and for elements with the contenteditable HTML attribute.":
      { tests: [[unit("autocomplete"), "types into the field and filters the list by what is typed"]] },
    "combobox › Combobox Keyboard Interaction › Note › IMPORTANT: Ensure JavaScript does not interfere with browser-provided text editing functions by capturing key events for the keys used to perform them.":
      { tests: [[unit("autocomplete"), "moves the caret with Left and Right Arrow, the list staying open"], [unit("autocomplete"), "deletes with Backspace and Delete while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › When focus is in a listbox popup:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Listbox Popup Keyboard Interaction › Enter: Accepts the focused option in the listbox by closing the popup, placing the accepted value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { tests: [[unit("autocomplete"), "picks the lit item with Enter: its text fills the field and the list closes"]] },
    "combobox › Listbox Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, if the combobox is editable, clears the contents of the combobox.":
      { tests: [[unit("autocomplete"), "closes on Escape and keeps what was typed"]] },
    "combobox › Listbox Popup Keyboard Interaction › Down Arrow: Moves focus to and selects the next option. If focus is on the last option, either returns focus to the combobox or does nothing.":
      { tests: [[unit("autocomplete"), "moves the lit item down and up with the arrow keys"]] },
    "combobox › Listbox Popup Keyboard Interaction › Up Arrow: Moves focus to and selects the previous option. If focus is on the first option, either returns focus to the combobox or does nothing.":
      { tests: [[unit("autocomplete"), "moves the lit item down and up with the arrow keys"]] },
    "combobox › Listbox Popup Keyboard Interaction › Right Arrow: If the combobox is editable, returns focus to the combobox without closing the popup and moves the input cursor one character to the right. If the input cursor is on the right-most character, the cursor does not move.":
      { tests: [[unit("autocomplete"), "moves the caret with Left and Right Arrow, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › Left Arrow: If the combobox is editable, returns focus to the combobox without closing the popup and moves the input cursor one character to the left. If the input cursor is on the left-most character, the cursor does not move.":
      { tests: [[unit("autocomplete"), "moves the caret with Left and Right Arrow, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › Home (Optional): Either moves focus to and selects the first option or, if the combobox is editable, returns focus to the combobox and places the cursor on the first character.":
      { tests: [[unit("autocomplete"), "moves the caret to the start and the end with Home and End, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › End (Optional): Either moves focus to the last option or, if the combobox is editable, returns focus to the combobox and places the cursor after the last character.":
      { tests: [[unit("autocomplete"), "moves the caret to the start and the end with Home and End, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { tests: [[unit("autocomplete"), "keeps typing in the field while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › Any printable character: Otherwise, moves focus to the next option with a name that starts with the characters typed.":
      { skip: "the field is editable: a typed character goes into it (tested in \"keeps typing in the field while an item is lit, filtering again\")" },
    "combobox › Listbox Popup Keyboard Interaction › Backspace (Optional): If the combobox is editable, returns focus to the combobox and deletes the character prior to the cursor.":
      { tests: [[unit("autocomplete"), "deletes with Backspace and Delete while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › Delete (Optional): If the combobox is editable, returns focus to the combobox, removes the selected state if a suggestion was selected, and removes the inline autocomplete string if present.":
      { tests: [[unit("autocomplete"), "deletes with Backspace and Delete while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the listbox using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { tests: [[unit("autocomplete"), "keeps DOM focus in the field and points at the lit item with aria-activedescendant"]] },
    "combobox › Listbox Popup Keyboard Interaction › Note › Selection follows focus in the listbox; the listbox allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the value changes on Enter, not as the highlight moves (no selection at all here: a suggestion only fills the text in), so Escape can leave it as it was" },
    "combobox › Grid Popup Keyboard Interaction › In a grid popup, each suggested value may be represented by either a single cell or an entire row. See notes below for how this aspect of grid design effects the keyboard interaction design and the way that selection moves in response to focus movements.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Enter: Accepts the currently selected suggested value by closing the popup, placing the selected value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, if the combobox is editable, clears the contents of the combobox.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Right Arrow: Moves focus one cell to the right. Optionally, if focus is on the right-most cell in the row, focus may move to the first cell in the following row. If focus is on the last cell in the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Left Arrow: Moves focus one cell to the left. Optionally, if focus is on the left-most cell in the row, focus may move to the last cell in the previous row. If focus is on the first cell in the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Down Arrow: Moves focus one cell down. If focus is in the last row of the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Up Arrow: Moves focus one cell up. If focus is in the first row of the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Page Down (Optional): Moves focus down an author-determined number of rows, typically scrolling so the bottom row in the currently visible set of rows becomes one of the first visible rows. If focus is in the last row of the grid, focus does not move.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Page Up (Optional): Moves focus up an author-determined number of rows, typically scrolling so the top row in the currently visible set of rows becomes one of the last visible rows. If focus is in the first row of the grid, focus does not move.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Home (Optional): Either: Moves focus to the first cell in the row that contains focus. Or, if the grid has fewer than three cells per row or multiple suggested values per row, focus may move to the first cell in the grid.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Home (Optional): Either: If the combobox is editable, returns focus to the combobox and places the cursor on the first character.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › End (Optional): Either: Moves focus to the last cell in the row that contains focus. Or, if the grid has fewer than three cells per row or multiple suggested values per row, focus may move to the last cell in the grid.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › End (Optional): Either: If the combobox is editable, returns focus to the combobox and places the cursor after the last character.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Control + Home (optional): moves focus to the first row.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Control + End (Optional): moves focus to the last row.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Backspace (Optional): If the combobox is editable, returns focus to the combobox and deletes the character prior to the cursor.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Delete (Optional): If the combobox is editable, returns focus to the combobox, removes the selected state if a suggestion was selected, and removes the inline autocomplete string if present.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the grid using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › The grid allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Selection follows focus so that the cell containing focus is selected.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Horizontal arrow key navigation typically wraps from one row to another.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Vertical arrow key navigation typically wraps from one column to another.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Either the row containing focus is selected or a cell containing a suggested value is selected when any cell in the same row contains focus.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Horizontal key navigation may wrap from one row to another.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Vertical arrow key navigation does not wrap from one column to another.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Tree Popup Keyboard Interaction › In some implementations of tree popups, some or all parent nodes may serve as suggestion category labels so may not be selectable values. See notes below for how this aspect of the design effects the way selection moves in response to focus movements.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › When focus is in a vertically oriented tree popup:":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Enter: Accepts the currently selected suggested value by closing the popup, placing the selected value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, clears the contents of the combobox.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on a closed node, opens the node; focus and selection do not move.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on a open node, moves focus to the first child node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on an end node, does nothing.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on an open node, closes the node.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on a child node that is also either an end node or a closed node, moves focus to its parent node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on a root node that is also either an end node or a closed node, does nothing.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Down Arrow: Moves focus to the next node that is focusable without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Up Arrow: Moves focus to the previous node that is focusable without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Home: Moves focus to the first focusable node in the tree without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › End: Moves focus to the last focusable node in the tree without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Any printable character: Otherwise, moves focus to the next suggested value with a name that starts with the characters typed.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the tree using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › The tree allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: The previously selected node, if any, remains selected until focus moves to a node that is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: There is no selected value.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: In either case, focus is visually distinct from selection so users can readily see if a value is selected or not.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › If nodes in the tree are arranged horizontally (aria-orientation is set to horizontal): Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › If nodes in the tree are arranged horizontally (aria-orientation is set to horizontal): Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Dialog Popup Keyboard Interaction › When focus is in a dialog popup:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Dialog Popup Keyboard Interaction › There are two ways to close the popup and return focus to the combobox: Perform an action in the dialog, such as activate a button, that specifies a value for the combobox.":
      { skip: "the popup is always a listbox; Combobox's dialog popup has no counterpart here" },
    "combobox › Dialog Popup Keyboard Interaction › There are two ways to close the popup and return focus to the combobox: Cancel out of the dialog, e.g., press Escape or activate the cancel button in the dialog. Canceling either returns focus to the text box without changing the combobox value or returns focus to the combobox and clears the combobox.":
      { skip: "the popup is always a listbox; Combobox's dialog popup has no counterpart here" },
    "combobox › Dialog Popup Keyboard Interaction › The dialog implements the keyboard interaction defined in the modal dialog pattern.":
      { skip: "the popup is always a listbox; Combobox's dialog popup has no counterpart here" },
    "combobox › Dialog Popup Keyboard Interaction › Note › Unlike other combobox popups, dialogs do not support aria-activedescendant so DOM focus moves into the dialog from the combobox.":
      { skip: "the popup is always a listbox; Combobox's dialog popup has no counterpart here" },
    "combobox › The element that serves as an input and displays the combobox value has role combobox.":
      { tests: [[unit("autocomplete"), "is a combobox field on Input's surface"]] },
    "combobox › The combobox element has aria-controls set to a value that refers to the element that serves as the popup. Note that aria-controls only needs to be set when the popup is visible. However, it is valid to reference an element that is not visible.":
      { tests: [[unit("autocomplete"), "points the field at its open list with aria-controls, says it opens a listbox and whether it is open"]] },
    "combobox › The popup is an element that has role listbox, tree, grid, or dialog.":
      { tests: [[unit("autocomplete"), "points the field at its open list with aria-controls, says it opens a listbox and whether it is open"]] },
    "combobox › If the popup has a role other than listbox, the element with role combobox has aria-haspopup set to a value that corresponds to the popup type. That is, aria-haspopup is set to grid, tree, or dialog. Note that elements with role combobox have an implicit aria-haspopup value of listbox.":
      { skip: "the popup is always a listbox; Combobox's dialog popup has no counterpart here" },
    "combobox › When the combobox popup is not visible, the element with role combobox has aria-expanded set to false. When the popup element is visible, aria-expanded is set to true. Note that elements with role combobox have a default value for aria-expanded of false.":
      { tests: [[unit("autocomplete"), "points the field at its open list with aria-controls, says it opens a listbox and whether it is open"]] },
    "combobox › When a combobox receives focus, DOM focus is placed on the combobox element.":
      { tests: [[unit("autocomplete"), "lights the first item on Down Arrow, focus staying in the field"]] },
    "combobox › When a descendant of a listbox, grid, or tree popup is focused, DOM focus remains on the combobox and the combobox has aria-activedescendant set to a value that refers to the focused element within the popup.":
      { tests: [[unit("autocomplete"), "keeps DOM focus in the field and points at the lit item with aria-activedescendant"]] },
    "combobox › For a combobox that controls a listbox, grid, or tree popup, when a suggested value is visually indicated as the currently selected value, the option, gridcell, row, or treeitem containing that value has aria-selected set to true.":
      { skip: "an Autocomplete keeps no selection: a suggestion only fills the text in, and no option is ever aria-selected (\"holds every suggestion in the listbox as an option, none of them chosen\")" },
    "combobox › If the combobox has a visible label and the combobox element is an HTML element that can be labelled using the HTML label element (e.g., the input element), it is labeled using the label element. Otherwise, if it has a visible label, the combobox element has aria-labelledby set to a value that refers to the labelling element. Otherwise, the combobox element has a label provided by aria-label.":
      { tests: [[unit("autocomplete"), "is labelled by its FieldLabel, or by aria-label when it stands alone"]] },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: none: When the popup is displayed, the suggested values it contains are the same regardless of the characters typed in the combobox.":
      { skip: "the list changes with what is typed, so it is list, not none (tested in \"says the list autocompletes from what is typed\")" },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: list: When the popup is triggered, it presents suggested values. If the combobox is editable, the values complete or logically correspond to the characters typed in the combobox.":
      { tests: [[unit("autocomplete"), "says the list autocompletes from what is typed"]] },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: both: When the popup is triggered, it presents suggested values that complete or logically correspond to the characters typed in the combobox. In addition, the portion of the selected suggestion that has not been typed by the user, known as the completion string, appears inline after the input cursor in the combobox. The inline completion string is visually highlighted and has a selected state.":
      { skip: "no inline completion: the field holds only what is typed" },
    "combobox › Note › In ARIA 1.0, the combobox referenced its popup with aria-owns instead of aria-controls. While user agents might support comboboxes with aria-owns for backwards compatibility with legacy content, it is strongly recommended that authors use aria-controls.":
      { tests: [[unit("autocomplete"), "points the field at its open list with aria-controls, says it opens a listbox and whether it is open"]] },
    "combobox › Note › When referring to the roles, states, and properties documentation for the below list of patterns used for popups, keep in mind that a combobox is a single-select widget where selection follows focus in the popup.":
      { skip: "selection follows Enter, not the highlight: see the listbox popup's selection line" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Listbox Roles, States, and Properties":
      { skip: "the listbox lines below are mapped one by one" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Grid Roles, States, and Properties":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Tree Roles, States, and Properties":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Dialog Roles, States, and Properties":
      { skip: "the dialog popup's lines above are mapped one by one" },
  },
  command: {
    "combobox › Tab: The combobox is in the page Tab sequence.":
      { tests: [[unit("command"), "takes one Tab stop: the field"]] },
    "combobox › Note: The popup indicator icon or button (if present), the popup, and the popup descendants are excluded from the page Tab sequence.":
      { tests: [[unit("command"), "takes one Tab stop: the field"]] },
    "combobox › Combobox Keyboard Interaction › When focus is in the combobox:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Combobox Keyboard Interaction › Down Arrow: If the popup is available, moves focus into the popup: If the autocomplete behavior automatically selected a suggestion before Down Arrow was pressed, focus is placed on the suggestion following the automatically selected suggestion.":
      { tests: [[unit("command"), "keeps the first match lit as you type, so Enter runs it"]] },
    "combobox › Combobox Keyboard Interaction › Down Arrow: If the popup is available, moves focus into the popup: Otherwise, places focus on the first focusable element in the popup.":
      { tests: [[unit("command"), "moves the lit item down and up with the arrow keys, focus staying in the field"]] },
    "combobox › Combobox Keyboard Interaction › Up Arrow (Optional): If the popup is available, places focus on the last focusable element in the popup.":
      { tests: [[unit("command"), "wraps from the first item to the last with Up Arrow"]] },
    "combobox › Combobox Keyboard Interaction › Escape: Dismisses the popup if it is visible. Optionally, if the popup is hidden before Escape is pressed, clears the combobox.":
      { tests: [[unit("command"), "closes the dialog on Escape and returns focus to what opened it"]] },
    "combobox › Combobox Keyboard Interaction › Enter: If the combobox is editable and an autocomplete suggestion is selected in the popup, accepts the suggestion either by placing the input cursor at the end of the accepted value in the combobox or by performing a default action on the value. For example, in a messaging application, the default action may be to add the accepted value to a list of message recipients and then clear the combobox so the user can add another recipient.":
      { tests: [[unit("command"), "runs the lit item with Enter and keeps the text typed"]] },
    "combobox › Combobox Keyboard Interaction › Printable Characters: If the combobox is editable, type characters in the combobox. Note that some implementations may regard certain characters as invalid and prevent their input.":
      { tests: [[unit("command"), "types into the field and filters the list by what is typed"]] },
    "combobox › Combobox Keyboard Interaction › Printable Characters: If the combobox is not editable, optionally moves focus to a value that starts with the typed characters.":
      { skip: "the field is editable" },
    "combobox › Combobox Keyboard Interaction › If the combobox is editable, it supports standard single line text editing keys appropriate for the device platform (see note below).":
      { tests: [[unit("command"), "moves the caret with Left and Right Arrow, the list staying open"], [unit("command"), "moves the caret to the start and the end with Home and End, the list staying open"]] },
    "combobox › Combobox Keyboard Interaction › Alt + Down Arrow (Optional): If the popup is available but not displayed, displays the popup without moving focus.":
      { skip: "optional and not tested here: the list is always open" },
    "combobox › Combobox Keyboard Interaction › Alt + Up Arrow (Optional): If the popup is displayed: If the popup contains focus, returns focus to the combobox.":
      { skip: "optional; focus never leaves the field (aria-activedescendant), and Base UI treats Alt+Up Arrow as Up Arrow; Escape closes" },
    "combobox › Combobox Keyboard Interaction › Alt + Up Arrow (Optional): If the popup is displayed: Closes the popup.":
      { skip: "optional; focus never leaves the field (aria-activedescendant), and Base UI treats Alt+Up Arrow as Up Arrow; Escape closes" },
    "combobox › Combobox Keyboard Interaction › Note › Standard single line text editing keys appropriate for the device platform:":
      { skip: "keys a browser's text field handles itself; Base UI leaves them to it (Left, Right, Home, End, Backspace and Delete tested)" },
    "combobox › Combobox Keyboard Interaction › Note › include keys for input, cursor movement, selection, and text manipulation.":
      { skip: "keys a browser's text field handles itself; Base UI leaves them to it (Left, Right, Home, End, Backspace and Delete tested)" },
    "combobox › Combobox Keyboard Interaction › Note › Standard key assignments for editing functions depend on the device operating system.":
      { skip: "keys a browser's text field handles itself; Base UI leaves them to it (Left, Right, Home, End, Backspace and Delete tested)" },
    "combobox › Combobox Keyboard Interaction › Note › The most robust approach for providing text editing functions is to rely on browsers, which supply them for HTML inputs with type text and for elements with the contenteditable HTML attribute.":
      { tests: [[unit("command"), "types into the field and filters the list by what is typed"]] },
    "combobox › Combobox Keyboard Interaction › Note › IMPORTANT: Ensure JavaScript does not interfere with browser-provided text editing functions by capturing key events for the keys used to perform them.":
      { tests: [[unit("command"), "moves the caret with Left and Right Arrow, the list staying open"], [unit("command"), "deletes with Backspace and Delete while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › When focus is in a listbox popup:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Listbox Popup Keyboard Interaction › Enter: Accepts the focused option in the listbox by closing the popup, placing the accepted value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { tests: [[unit("command"), "runs the lit item with Enter and keeps the text typed"]] },
    "combobox › Listbox Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, if the combobox is editable, clears the contents of the combobox.":
      { tests: [[unit("command"), "closes the dialog on Escape and returns focus to what opened it"]] },
    "combobox › Listbox Popup Keyboard Interaction › Down Arrow: Moves focus to and selects the next option. If focus is on the last option, either returns focus to the combobox or does nothing.":
      { tests: [[unit("command"), "moves the lit item down and up with the arrow keys, focus staying in the field"]] },
    "combobox › Listbox Popup Keyboard Interaction › Up Arrow: Moves focus to and selects the previous option. If focus is on the first option, either returns focus to the combobox or does nothing.":
      { tests: [[unit("command"), "moves the lit item down and up with the arrow keys, focus staying in the field"]] },
    "combobox › Listbox Popup Keyboard Interaction › Right Arrow: If the combobox is editable, returns focus to the combobox without closing the popup and moves the input cursor one character to the right. If the input cursor is on the right-most character, the cursor does not move.":
      { tests: [[unit("command"), "moves the caret with Left and Right Arrow, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › Left Arrow: If the combobox is editable, returns focus to the combobox without closing the popup and moves the input cursor one character to the left. If the input cursor is on the left-most character, the cursor does not move.":
      { tests: [[unit("command"), "moves the caret with Left and Right Arrow, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › Home (Optional): Either moves focus to and selects the first option or, if the combobox is editable, returns focus to the combobox and places the cursor on the first character.":
      { tests: [[unit("command"), "moves the caret to the start and the end with Home and End, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › End (Optional): Either moves focus to the last option or, if the combobox is editable, returns focus to the combobox and places the cursor after the last character.":
      { tests: [[unit("command"), "moves the caret to the start and the end with Home and End, the list staying open"]] },
    "combobox › Listbox Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { tests: [[unit("command"), "keeps typing in the field while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › Any printable character: Otherwise, moves focus to the next option with a name that starts with the characters typed.":
      { skip: "the field is editable: a typed character goes into it (tested in \"keeps typing in the field while an item is lit, filtering again\")" },
    "combobox › Listbox Popup Keyboard Interaction › Backspace (Optional): If the combobox is editable, returns focus to the combobox and deletes the character prior to the cursor.":
      { tests: [[unit("command"), "deletes with Backspace and Delete while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › Delete (Optional): If the combobox is editable, returns focus to the combobox, removes the selected state if a suggestion was selected, and removes the inline autocomplete string if present.":
      { tests: [[unit("command"), "deletes with Backspace and Delete while an item is lit, filtering again"]] },
    "combobox › Listbox Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the listbox using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { tests: [[unit("command"), "keeps DOM focus in the field and points at the lit item with aria-activedescendant"]] },
    "combobox › Listbox Popup Keyboard Interaction › Note › Selection follows focus in the listbox; the listbox allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the value changes on Enter, not as the highlight moves (no selection at all here: an item runs a command), so Escape can leave it as it was" },
    "combobox › Grid Popup Keyboard Interaction › In a grid popup, each suggested value may be represented by either a single cell or an entire row. See notes below for how this aspect of grid design effects the keyboard interaction design and the way that selection moves in response to focus movements.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Enter: Accepts the currently selected suggested value by closing the popup, placing the selected value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, if the combobox is editable, clears the contents of the combobox.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Right Arrow: Moves focus one cell to the right. Optionally, if focus is on the right-most cell in the row, focus may move to the first cell in the following row. If focus is on the last cell in the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Left Arrow: Moves focus one cell to the left. Optionally, if focus is on the left-most cell in the row, focus may move to the last cell in the previous row. If focus is on the first cell in the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Down Arrow: Moves focus one cell down. If focus is in the last row of the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Up Arrow: Moves focus one cell up. If focus is in the first row of the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Page Down (Optional): Moves focus down an author-determined number of rows, typically scrolling so the bottom row in the currently visible set of rows becomes one of the first visible rows. If focus is in the last row of the grid, focus does not move.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Page Up (Optional): Moves focus up an author-determined number of rows, typically scrolling so the top row in the currently visible set of rows becomes one of the last visible rows. If focus is in the first row of the grid, focus does not move.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Home (Optional): Either: Moves focus to the first cell in the row that contains focus. Or, if the grid has fewer than three cells per row or multiple suggested values per row, focus may move to the first cell in the grid.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Home (Optional): Either: If the combobox is editable, returns focus to the combobox and places the cursor on the first character.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › End (Optional): Either: Moves focus to the last cell in the row that contains focus. Or, if the grid has fewer than three cells per row or multiple suggested values per row, focus may move to the last cell in the grid.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › End (Optional): Either: If the combobox is editable, returns focus to the combobox and places the cursor after the last character.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Control + Home (optional): moves focus to the first row.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Control + End (Optional): moves focus to the last row.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Backspace (Optional): If the combobox is editable, returns focus to the combobox and deletes the character prior to the cursor.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Delete (Optional): If the combobox is editable, returns focus to the combobox, removes the selected state if a suggestion was selected, and removes the inline autocomplete string if present.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the grid using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › The grid allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Selection follows focus so that the cell containing focus is selected.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Horizontal arrow key navigation typically wraps from one row to another.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Vertical arrow key navigation typically wraps from one column to another.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Either the row containing focus is selected or a cell containing a suggested value is selected when any cell in the same row contains focus.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Horizontal key navigation may wrap from one row to another.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Vertical arrow key navigation does not wrap from one column to another.":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Tree Popup Keyboard Interaction › In some implementations of tree popups, some or all parent nodes may serve as suggestion category labels so may not be selectable values. See notes below for how this aspect of the design effects the way selection moves in response to focus movements.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › When focus is in a vertically oriented tree popup:":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Enter: Accepts the currently selected suggested value by closing the popup, placing the selected value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, clears the contents of the combobox.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on a closed node, opens the node; focus and selection do not move.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on a open node, moves focus to the first child node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on an end node, does nothing.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on an open node, closes the node.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on a child node that is also either an end node or a closed node, moves focus to its parent node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on a root node that is also either an end node or a closed node, does nothing.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Down Arrow: Moves focus to the next node that is focusable without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Up Arrow: Moves focus to the previous node that is focusable without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Home: Moves focus to the first focusable node in the tree without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › End: Moves focus to the last focusable node in the tree without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Any printable character: Otherwise, moves focus to the next suggested value with a name that starts with the characters typed.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the tree using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › The tree allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: The previously selected node, if any, remains selected until focus moves to a node that is selectable.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: There is no selected value.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: In either case, focus is visually distinct from selection so users can readily see if a value is selected or not.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › If nodes in the tree are arranged horizontally (aria-orientation is set to horizontal): Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › If nodes in the tree are arranged horizontally (aria-orientation is set to horizontal): Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Dialog Popup Keyboard Interaction › When focus is in a dialog popup:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Dialog Popup Keyboard Interaction › There are two ways to close the popup and return focus to the combobox: Perform an action in the dialog, such as activate a button, that specifies a value for the combobox.":
      { skip: "the list is always a listbox; a CommandDialog is a Dialog around the whole Command, under the dialog pattern" },
    "combobox › Dialog Popup Keyboard Interaction › There are two ways to close the popup and return focus to the combobox: Cancel out of the dialog, e.g., press Escape or activate the cancel button in the dialog. Canceling either returns focus to the text box without changing the combobox value or returns focus to the combobox and clears the combobox.":
      { skip: "the list is always a listbox; a CommandDialog is a Dialog around the whole Command, under the dialog pattern" },
    "combobox › Dialog Popup Keyboard Interaction › The dialog implements the keyboard interaction defined in the modal dialog pattern.":
      { skip: "the list is always a listbox; a CommandDialog is a Dialog around the whole Command, under the dialog pattern" },
    "combobox › Dialog Popup Keyboard Interaction › Note › Unlike other combobox popups, dialogs do not support aria-activedescendant so DOM focus moves into the dialog from the combobox.":
      { skip: "the list is always a listbox; a CommandDialog is a Dialog around the whole Command, under the dialog pattern" },
    "combobox › The element that serves as an input and displays the combobox value has role combobox.":
      { tests: [[unit("command"), "is a combobox field over a listbox of options in groups"]] },
    "combobox › The combobox element has aria-controls set to a value that refers to the element that serves as the popup. Note that aria-controls only needs to be set when the popup is visible. However, it is valid to reference an element that is not visible.":
      { tests: [[unit("command"), "points the field at its list with aria-controls and says the list is open"]] },
    "combobox › The popup is an element that has role listbox, tree, grid, or dialog.":
      { tests: [[unit("command"), "points the field at its list with aria-controls and says the list is open"]] },
    "combobox › If the popup has a role other than listbox, the element with role combobox has aria-haspopup set to a value that corresponds to the popup type. That is, aria-haspopup is set to grid, tree, or dialog. Note that elements with role combobox have an implicit aria-haspopup value of listbox.":
      { skip: "the list is always a listbox; a CommandDialog is a Dialog around the whole Command, under the dialog pattern" },
    "combobox › When the combobox popup is not visible, the element with role combobox has aria-expanded set to false. When the popup element is visible, aria-expanded is set to true. Note that elements with role combobox have a default value for aria-expanded of false.":
      { tests: [[unit("command"), "points the field at its list with aria-controls and says the list is open"]] },
    "combobox › When a combobox receives focus, DOM focus is placed on the combobox element.":
      { tests: [[unit("command"), "moves the lit item down and up with the arrow keys, focus staying in the field"]] },
    "combobox › When a descendant of a listbox, grid, or tree popup is focused, DOM focus remains on the combobox and the combobox has aria-activedescendant set to a value that refers to the focused element within the popup.":
      { tests: [[unit("command"), "keeps DOM focus in the field and points at the lit item with aria-activedescendant"]] },
    "combobox › For a combobox that controls a listbox, grid, or tree popup, when a suggested value is visually indicated as the currently selected value, the option, gridcell, row, or treeitem containing that value has aria-selected set to true.":
      { skip: "a Command runs its items and keeps no selection of its own; an item your code marks as the current choice takes aria-selected (the checked example)" },
    "combobox › If the combobox has a visible label and the combobox element is an HTML element that can be labelled using the HTML label element (e.g., the input element), it is labeled using the label element. Otherwise, if it has a visible label, the combobox element has aria-labelledby set to a value that refers to the labelling element. Otherwise, the combobox element has a label provided by aria-label.":
      { tests: [[unit("command"), "names the field and the list from label"]] },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: none: When the popup is displayed, the suggested values it contains are the same regardless of the characters typed in the combobox.":
      { skip: "the list changes with what is typed, so it is list, not none (tested in \"says the list autocompletes from what is typed\")" },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: list: When the popup is triggered, it presents suggested values. If the combobox is editable, the values complete or logically correspond to the characters typed in the combobox.":
      { tests: [[unit("command"), "says the list autocompletes from what is typed"]] },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: both: When the popup is triggered, it presents suggested values that complete or logically correspond to the characters typed in the combobox. In addition, the portion of the selected suggestion that has not been typed by the user, known as the completion string, appears inline after the input cursor in the combobox. The inline completion string is visually highlighted and has a selected state.":
      { skip: "no inline completion: the field holds only what is typed" },
    "combobox › Note › In ARIA 1.0, the combobox referenced its popup with aria-owns instead of aria-controls. While user agents might support comboboxes with aria-owns for backwards compatibility with legacy content, it is strongly recommended that authors use aria-controls.":
      { tests: [[unit("command"), "points the field at its list with aria-controls and says the list is open"]] },
    "combobox › Note › When referring to the roles, states, and properties documentation for the below list of patterns used for popups, keep in mind that a combobox is a single-select widget where selection follows focus in the popup.":
      { skip: "selection follows Enter, not the highlight: see the listbox popup's selection line" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Listbox Roles, States, and Properties":
      { skip: "the listbox lines below are mapped one by one" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Grid Roles, States, and Properties":
      { skip: "the popup is a listbox; never a grid" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Tree Roles, States, and Properties":
      { skip: "the popup is a listbox; never a tree" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Dialog Roles, States, and Properties":
      { skip: "the dialog popup's lines above are mapped one by one" },
  },
  toast: {
    "alert › Not applicable.":
      { tests: [[unit("toast"), "never takes focus: the control that added a toast keeps it"]] },
    "alert › The widget has a role of alert.":
      {
        tests: [
          [unit("toast"), "announces a toast through a polite live region, and a high-priority one as an alert"],
          [unit("toast"), "hides a high-priority toast from the reader until it has focus, so it is said once"],
        ],
      },
  },
  tooltip: {
    "tooltip › Escape: Dismisses the Tooltip.":
      { tests: [[unit("tooltip"), "closes on Escape"], ["e2e/tooltip.spec.ts", "opens on keyboard focus and closes on Escape"]] },
    "tooltip › Note › Focus stays on the triggering element while the tooltip is displayed.":
      { tests: [[unit("tooltip"), "keeps focus on the trigger while it shows, and after Escape"]] },
    "tooltip › Note › If the tooltip is invoked when the trigger element receives focus, then it is dismissed when it no longer has focus (onBlur).":
      { tests: [[unit("tooltip"), "closes when focus leaves the trigger"]] },
    "tooltip › Note › If the tooltip is invoked when a pointing cursor moves over the trigger element, then it remains open as long as the cursor is over the trigger or the tooltip.":
      { tests: [[unit("tooltip"), "opens on hover and closes when the pointer leaves"], ["e2e/tooltip.spec.ts", "stays open while the pointer moves from the trigger onto it, and closes when it leaves both"]] },
    "tooltip › The element that serves as the tooltip container has role tooltip.":
      { tests: [[unit("tooltip"), "is a tooltip the trigger points at with aria-describedby"]] },
    "tooltip › The element that triggers the tooltip references the tooltip element with aria-describedby.":
      { tests: [[unit("tooltip"), "is a tooltip the trigger points at with aria-describedby"], [unit("tooltip"), "describes the trigger before it opens"]] },
  },
  select: {
    "combobox › Tab: The combobox is in the page Tab sequence.":
      { tests: [[unit("select"), "is a combobox button in the Tab order that keeps focus on itself"]] },
    "combobox › Note: The popup indicator icon or button (if present), the popup, and the popup descendants are excluded from the page Tab sequence.":
      { tests: [[unit("select"), "keeps the options out of the page's Tab order: only the focused one takes focus, and Tab leaves the list"]] },
    "combobox › Combobox Keyboard Interaction › When focus is in the combobox:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Combobox Keyboard Interaction › Down Arrow: If the popup is available, moves focus into the popup: If the autocomplete behavior automatically selected a suggestion before Down Arrow was pressed, focus is placed on the suggestion following the automatically selected suggestion.":
      { skip: "no autocomplete: nothing is chosen before Down Arrow but the value itself, which the list opens on" },
    "combobox › Combobox Keyboard Interaction › Down Arrow: If the popup is available, moves focus into the popup: Otherwise, places focus on the first focusable element in the popup.":
      { tests: [[unit("select"), "opens on Down Arrow on the chosen item, or the first when nothing is chosen"]] },
    "combobox › Combobox Keyboard Interaction › Up Arrow (Optional): If the popup is available, places focus on the last focusable element in the popup.":
      { tests: [[unit("select"), "opens on Up Arrow on the chosen item, or the last when nothing is chosen"]] },
    "combobox › Combobox Keyboard Interaction › Escape: Dismisses the popup if it is visible. Optionally, if the popup is hidden before Escape is pressed, clears the combobox.":
      { tests: [[unit("select"), "closes on Escape without changing the value and returns focus to the trigger"]] },
    "combobox › Combobox Keyboard Interaction › Enter: If the combobox is editable and an autocomplete suggestion is selected in the popup, accepts the suggestion either by placing the input cursor at the end of the accepted value in the combobox or by performing a default action on the value. For example, in a messaging application, the default action may be to add the accepted value to a list of message recipients and then clear the combobox so the user can add another recipient.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Combobox Keyboard Interaction › Printable Characters: If the combobox is editable, type characters in the combobox. Note that some implementations may regard certain characters as invalid and prevent their input.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Combobox Keyboard Interaction › Printable Characters: If the combobox is not editable, optionally moves focus to a value that starts with the typed characters.":
      { tests: [[unit("select"), "chooses the next item starting with a letter typed on the closed trigger, as a native select"], [unit("select"), "chooses the item starting with letters typed in quick succession on the closed trigger"]] },
    "combobox › Combobox Keyboard Interaction › If the combobox is editable, it supports standard single line text editing keys appropriate for the device platform (see note below).":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Combobox Keyboard Interaction › Alt + Down Arrow (Optional): If the popup is available but not displayed, displays the popup without moving focus.":
      { skip: "optional; Alt+Down Arrow opens the list, but focus moves into it as on every opening (tested in \"opens on Enter, Space and Alt+Down Arrow on the chosen item\"): Base UI moves DOM focus onto the options (a roving tabindex), as a native select's list does, so screen readers follow focus; the APG allows either (listbox note)" },
    "combobox › Combobox Keyboard Interaction › Alt + Up Arrow (Optional): If the popup is displayed: If the popup contains focus, returns focus to the combobox.":
      { skip: "optional, and Base UI treats Alt+Up Arrow as Up Arrow; Escape closes and returns focus (tested in \"treats Alt+Up Arrow as Up Arrow, the list staying open until Escape\")" },
    "combobox › Combobox Keyboard Interaction › Alt + Up Arrow (Optional): If the popup is displayed: Closes the popup.":
      { skip: "optional, and Base UI treats Alt+Up Arrow as Up Arrow; Escape closes and returns focus (tested in \"treats Alt+Up Arrow as Up Arrow, the list staying open until Escape\")" },
    "combobox › Combobox Keyboard Interaction › Note › Standard single line text editing keys appropriate for the device platform:":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Combobox Keyboard Interaction › Note › include keys for input, cursor movement, selection, and text manipulation.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Combobox Keyboard Interaction › Note › Standard key assignments for editing functions depend on the device operating system.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Combobox Keyboard Interaction › Note › The most robust approach for providing text editing functions is to rely on browsers, which supply them for HTML inputs with type text and for elements with the contenteditable HTML attribute.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Combobox Keyboard Interaction › Note › IMPORTANT: Ensure JavaScript does not interfere with browser-provided text editing functions by capturing key events for the keys used to perform them.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Listbox Popup Keyboard Interaction › When focus is in a listbox popup:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "combobox › Listbox Popup Keyboard Interaction › Enter: Accepts the focused option in the listbox by closing the popup, placing the accepted value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { tests: [[unit("select"), "chooses the focused item with Enter, closes, and returns focus to the trigger"]] },
    "combobox › Listbox Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, if the combobox is editable, clears the contents of the combobox.":
      { tests: [[unit("select"), "closes on Escape without changing the value and returns focus to the trigger"]] },
    "combobox › Listbox Popup Keyboard Interaction › Down Arrow: Moves focus to and selects the next option. If focus is on the last option, either returns focus to the combobox or does nothing.":
      { tests: [[unit("select"), "moves focus down and up with the arrow keys, staying put at either end"]] },
    "combobox › Listbox Popup Keyboard Interaction › Up Arrow: Moves focus to and selects the previous option. If focus is on the first option, either returns focus to the combobox or does nothing.":
      { tests: [[unit("select"), "moves focus down and up with the arrow keys, staying put at either end"]] },
    "combobox › Listbox Popup Keyboard Interaction › Right Arrow: If the combobox is editable, returns focus to the combobox without closing the popup and moves the input cursor one character to the right. If the input cursor is on the right-most character, the cursor does not move.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Listbox Popup Keyboard Interaction › Left Arrow: If the combobox is editable, returns focus to the combobox without closing the popup and moves the input cursor one character to the left. If the input cursor is on the left-most character, the cursor does not move.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Listbox Popup Keyboard Interaction › Home (Optional): Either moves focus to and selects the first option or, if the combobox is editable, returns focus to the combobox and places the cursor on the first character.":
      { tests: [[unit("select"), "moves focus to the first and last item with Home and End"]] },
    "combobox › Listbox Popup Keyboard Interaction › End (Optional): Either moves focus to the last option or, if the combobox is editable, returns focus to the combobox and places the cursor after the last character.":
      { tests: [[unit("select"), "moves focus to the first and last item with Home and End"]] },
    "combobox › Listbox Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Listbox Popup Keyboard Interaction › Any printable character: Otherwise, moves focus to the next option with a name that starts with the characters typed.":
      { tests: [[unit("select"), "jumps to the next item starting with a typed letter"], [unit("select"), "skips a disabled item when typing"]] },
    "combobox › Listbox Popup Keyboard Interaction › Backspace (Optional): If the combobox is editable, returns focus to the combobox and deletes the character prior to the cursor.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Listbox Popup Keyboard Interaction › Delete (Optional): If the combobox is editable, returns focus to the combobox, removes the selected state if a suggestion was selected, and removes the inline autocomplete string if present.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Listbox Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the listbox using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { skip: "Base UI moves DOM focus onto the options (a roving tabindex), as a native select's list does, so screen readers follow focus; the APG allows either (listbox note)" },
    "combobox › Listbox Popup Keyboard Interaction › Note › Selection follows focus in the listbox; the listbox allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the value changes on Enter, not as focus moves, as a native select on macOS and Base UI: Escape then leaves it as it was (tested in \"keeps the chosen item selected while focus moves, until Enter\")" },
    "combobox › Grid Popup Keyboard Interaction › In a grid popup, each suggested value may be represented by either a single cell or an entire row. See notes below for how this aspect of grid design effects the keyboard interaction design and the way that selection moves in response to focus movements.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Enter: Accepts the currently selected suggested value by closing the popup, placing the selected value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, if the combobox is editable, clears the contents of the combobox.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Right Arrow: Moves focus one cell to the right. Optionally, if focus is on the right-most cell in the row, focus may move to the first cell in the following row. If focus is on the last cell in the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Left Arrow: Moves focus one cell to the left. Optionally, if focus is on the left-most cell in the row, focus may move to the last cell in the previous row. If focus is on the first cell in the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Down Arrow: Moves focus one cell down. If focus is in the last row of the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Up Arrow: Moves focus one cell up. If focus is in the first row of the grid, either does nothing or returns focus to the combobox.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Page Down (Optional): Moves focus down an author-determined number of rows, typically scrolling so the bottom row in the currently visible set of rows becomes one of the first visible rows. If focus is in the last row of the grid, focus does not move.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Page Up (Optional): Moves focus up an author-determined number of rows, typically scrolling so the top row in the currently visible set of rows becomes one of the last visible rows. If focus is in the first row of the grid, focus does not move.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Home (Optional): Either: Moves focus to the first cell in the row that contains focus. Or, if the grid has fewer than three cells per row or multiple suggested values per row, focus may move to the first cell in the grid.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Home (Optional): Either: If the combobox is editable, returns focus to the combobox and places the cursor on the first character.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › End (Optional): Either: Moves focus to the last cell in the row that contains focus. Or, if the grid has fewer than three cells per row or multiple suggested values per row, focus may move to the last cell in the grid.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › End (Optional): Either: If the combobox is editable, returns focus to the combobox and places the cursor after the last character.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Control + Home (optional): moves focus to the first row.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Control + End (Optional): moves focus to the last row.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Backspace (Optional): If the combobox is editable, returns focus to the combobox and deletes the character prior to the cursor.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Delete (Optional): If the combobox is editable, returns focus to the combobox, removes the selected state if a suggestion was selected, and removes the inline autocomplete string if present.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the grid using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › The grid allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Selection follows focus so that the cell containing focus is selected.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Horizontal arrow key navigation typically wraps from one row to another.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If every cell contains a different suggested value: Vertical arrow key navigation typically wraps from one column to another.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Either the row containing focus is selected or a cell containing a suggested value is selected when any cell in the same row contains focus.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Horizontal key navigation may wrap from one row to another.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Grid Popup Keyboard Interaction › Note › In a grid popup, each suggested value may be represented by either a single cell or an entire row. This aspect of design effects focus and selection movement: If all cells in a row contain information about the same suggested value: Vertical arrow key navigation does not wrap from one column to another.":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Tree Popup Keyboard Interaction › In some implementations of tree popups, some or all parent nodes may serve as suggestion category labels so may not be selectable values. See notes below for how this aspect of the design effects the way selection moves in response to focus movements.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › When focus is in a vertically oriented tree popup:":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Enter: Accepts the currently selected suggested value by closing the popup, placing the selected value in the combobox, and if the combobox is editable, placing the input cursor at the end of the value.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Escape: Closes the popup and returns focus to the combobox. Optionally, clears the contents of the combobox.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on a closed node, opens the node; focus and selection do not move.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on a open node, moves focus to the first child node and selects it if it is selectable.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Right arrow: When focus is on an end node, does nothing.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on an open node, closes the node.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on a child node that is also either an end node or a closed node, moves focus to its parent node and selects it if it is selectable.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Left arrow: When focus is on a root node that is also either an end node or a closed node, does nothing.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Down Arrow: Moves focus to the next node that is focusable without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Up Arrow: Moves focus to the previous node that is focusable without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Home: Moves focus to the first focusable node in the tree without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › End: Moves focus to the last focusable node in the tree without opening or closing a node and selects it if it is selectable.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Any printable character: If the combobox is editable, returns the focus to the combobox without closing the popup and types the character.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Any printable character: Otherwise, moves focus to the next suggested value with a name that starts with the characters typed.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › DOM Focus is maintained on the combobox and the assistive technology focus is moved within the tree using aria-activedescendant as described in Managing Focus in Composites Using aria-activedescendant.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › The tree allows only one suggested value to be selected at a time for the combobox value.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: The previously selected node, if any, remains selected until focus moves to a node that is selectable.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: There is no selected value.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › In a tree popup, some or all parent nodes may not be selectable values; they may serve as category labels for suggested values. If focus moves to a node that is not a selectable value, either: In either case, focus is visually distinct from selection so users can readily see if a value is selected or not.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › If nodes in the tree are arranged horizontally (aria-orientation is set to horizontal): Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Tree Popup Keyboard Interaction › Note › If nodes in the tree are arranged horizontally (aria-orientation is set to horizontal): Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Dialog Popup Keyboard Interaction › When focus is in a dialog popup:":
      { skip: "the popup is a listbox, never a dialog" },
    "combobox › Dialog Popup Keyboard Interaction › There are two ways to close the popup and return focus to the combobox: Perform an action in the dialog, such as activate a button, that specifies a value for the combobox.":
      { skip: "the popup is a listbox, never a dialog" },
    "combobox › Dialog Popup Keyboard Interaction › There are two ways to close the popup and return focus to the combobox: Cancel out of the dialog, e.g., press Escape or activate the cancel button in the dialog. Canceling either returns focus to the text box without changing the combobox value or returns focus to the combobox and clears the combobox.":
      { skip: "the popup is a listbox, never a dialog" },
    "combobox › Dialog Popup Keyboard Interaction › The dialog implements the keyboard interaction defined in the modal dialog pattern.":
      { skip: "the popup is a listbox, never a dialog" },
    "combobox › Dialog Popup Keyboard Interaction › Note › Unlike other combobox popups, dialogs do not support aria-activedescendant so DOM focus moves into the dialog from the combobox.":
      { skip: "the popup is a listbox, never a dialog" },
    "combobox › The element that serves as an input and displays the combobox value has role combobox.":
      { tests: [[unit("select"), "is a combobox trigger with its slots, showing the chosen item's label"], [unit("select"), "is a combobox button in the Tab order that keeps focus on itself"]] },
    "combobox › The combobox element has aria-controls set to a value that refers to the element that serves as the popup. Note that aria-controls only needs to be set when the popup is visible. However, it is valid to reference an element that is not visible.":
      { tests: [[unit("select"), "points the trigger at its open list with aria-controls and says whether it is open"]] },
    "combobox › The popup is an element that has role listbox, tree, grid, or dialog.":
      { tests: [[unit("select"), "opens a listbox, as aria-haspopup says"]] },
    "combobox › If the popup has a role other than listbox, the element with role combobox has aria-haspopup set to a value that corresponds to the popup type. That is, aria-haspopup is set to grid, tree, or dialog. Note that elements with role combobox have an implicit aria-haspopup value of listbox.":
      { tests: [[unit("select"), "opens a listbox, as aria-haspopup says"]] },
    "combobox › When the combobox popup is not visible, the element with role combobox has aria-expanded set to false. When the popup element is visible, aria-expanded is set to true. Note that elements with role combobox have a default value for aria-expanded of false.":
      { tests: [[unit("select"), "points the trigger at its open list with aria-controls and says whether it is open"]] },
    "combobox › When a combobox receives focus, DOM focus is placed on the combobox element.":
      { tests: [[unit("select"), "is a combobox button in the Tab order that keeps focus on itself"]] },
    "combobox › When a descendant of a listbox, grid, or tree popup is focused, DOM focus remains on the combobox and the combobox has aria-activedescendant set to a value that refers to the focused element within the popup.":
      { skip: "Base UI moves DOM focus onto the options (a roving tabindex), as a native select's list does, so screen readers follow focus; the APG allows either (listbox note)" },
    "combobox › For a combobox that controls a listbox, grid, or tree popup, when a suggested value is visually indicated as the currently selected value, the option, gridcell, row, or treeitem containing that value has aria-selected set to true.":
      { tests: [[unit("select"), "marks the chosen option aria-selected and every other selectable one not, never aria-checked"]] },
    "combobox › If the combobox has a visible label and the combobox element is an HTML element that can be labelled using the HTML label element (e.g., the input element), it is labeled using the label element. Otherwise, if it has a visible label, the combobox element has aria-labelledby set to a value that refers to the labelling element. Otherwise, the combobox element has a label provided by aria-label.":
      { tests: [[unit("select"), "is labelled by its Field"], [unit("select"), "is labelled by aria-label when it stands alone"]] },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: none: When the popup is displayed, the suggested values it contains are the same regardless of the characters typed in the combobox.":
      { tests: [[unit("select"), "says nothing of autocomplete: the list is the same whatever is typed"]] },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: list: When the popup is triggered, it presents suggested values. If the combobox is editable, the values complete or logically correspond to the characters typed in the combobox.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › The combobox element has aria-autocomplete set to a value that corresponds to its autocomplete behavior: both: When the popup is triggered, it presents suggested values that complete or logically correspond to the characters typed in the combobox. In addition, the portion of the selected suggestion that has not been typed by the user, known as the completion string, appears inline after the input cursor in the combobox. The inline completion string is visually highlighted and has a selected state.":
      { skip: "the select is not editable: there is no text to type into" },
    "combobox › Note › In ARIA 1.0, the combobox referenced its popup with aria-owns instead of aria-controls. While user agents might support comboboxes with aria-owns for backwards compatibility with legacy content, it is strongly recommended that authors use aria-controls.":
      { tests: [[unit("select"), "points the trigger at its open list with aria-controls and says whether it is open"]] },
    "combobox › Note › When referring to the roles, states, and properties documentation for the below list of patterns used for popups, keep in mind that a combobox is a single-select widget where selection follows focus in the popup.":
      { skip: "selection follows Enter, not focus: see the line on the listbox popup's selection" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Listbox Roles, States, and Properties":
      { skip: "the listbox lines below are mapped one by one" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Grid Roles, States, and Properties":
      { skip: "the popup is a listbox, never a grid" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Tree Roles, States, and Properties":
      { skip: "the popup is a listbox, never a tree" },
    "combobox › Note › The roles, states, and properties for popup elements are defined in their respective design patterns: Dialog Roles, States, and Properties":
      { skip: "the popup is a listbox, never a dialog" },
    "listbox › For a vertically oriented listbox:":
      { skip: "introduces the lines under it, each mapped on its own" },
    "listbox › When a single-select listbox receives focus: If none of the options are selected before the listbox receives focus, the first option receives focus. Optionally, the first option may be automatically selected.":
      { tests: [[unit("select"), "opens on Down Arrow on the chosen item, or the first when nothing is chosen"]] },
    "listbox › When a single-select listbox receives focus: If an option is selected before the listbox receives focus, focus is set on the selected option.":
      { tests: [[unit("select"), "opens on Down Arrow on the chosen item, or the first when nothing is chosen"], [unit("select"), "opens on Enter, Space and Alt+Down Arrow on the chosen item"]] },
    "listbox › When a multi-select listbox receives focus: If none of the options are selected before the listbox receives focus, focus is set on the first option and there is no automatic change in the selection state.":
      { tests: [[unit("select"), "with multiple opens on the first chosen item, or the first item when nothing is chosen"]] },
    "listbox › When a multi-select listbox receives focus: If one or more options are selected before the listbox receives focus, focus is set on the first option in the list that is selected.":
      { tests: [[unit("select"), "with multiple opens on the first chosen item, or the first item when nothing is chosen"]] },
    "listbox › Down Arrow: Moves focus to the next option. Optionally, in a single-select listbox, selection may also move with focus.":
      { tests: [[unit("select"), "moves focus down and up with the arrow keys, staying put at either end"], [unit("select"), "reaches a disabled item with the arrow keys, says it is disabled, and never chooses it"]] },
    "listbox › Up Arrow: Moves focus to the previous option. Optionally, in a single-select listbox, selection may also move with focus.":
      { tests: [[unit("select"), "moves focus down and up with the arrow keys, staying put at either end"]] },
    "listbox › Home (Optional): Moves focus to first option. Optionally, in a single-select listbox, selection may also move with focus. Supporting this key is strongly recommended for lists with more than five options.":
      { tests: [[unit("select"), "moves focus to the first and last item with Home and End"]] },
    "listbox › End (Optional): Moves focus to last option. Optionally, in a single-select listbox, selection may also move with focus. Supporting this key is strongly recommended for lists with more than five options.":
      { tests: [[unit("select"), "moves focus to the first and last item with Home and End"]] },
    "listbox › Type-ahead is recommended for all listboxes, especially those with more than seven options: Type a character: focus moves to the next item with a name that starts with the typed character.":
      { tests: [[unit("select"), "jumps to the next item starting with a typed letter"]] },
    "listbox › Type-ahead is recommended for all listboxes, especially those with more than seven options: Type multiple characters in rapid succession: focus moves to the next item with a name that starts with the string of characters typed.":
      { tests: [[unit("select"), "jumps to the item starting with letters typed in quick succession"]] },
    "listbox › Multiple Selection: Authors may implement either of two interaction models to support multiple selection: a recommended model that does not require the user to hold a modifier key, such as Shift or Control, while navigating the list or an alternative model that does require modifier keys to be held while navigating in order to avoid losing selection states.":
      { tests: [[unit("select"), "with multiple toggles the focused item with Space or Enter and keeps the list open"]] },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Space: changes the selection state of the focused option.":
      { tests: [[unit("select"), "with multiple toggles the focused item with Space or Enter and keeps the list open"]] },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Shift + Down Arrow (Optional): Moves focus to and toggles the selected state of the next option.":
      { skip: "optional; Base UI has no range or select-all keys: in a select each item is checked on its own" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Shift + Up Arrow (Optional): Moves focus to and toggles the selected state of the previous option.":
      { skip: "optional; Base UI has no range or select-all keys: in a select each item is checked on its own" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Shift + Space (Optional): Selects contiguous items from the most recently selected item to the focused item.":
      { skip: "optional; Base UI has no range or select-all keys: in a select each item is checked on its own" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Control + Shift + Home (Optional): Selects the focused option and all options up to the first option. Optionally, moves focus to the first option.":
      { skip: "optional; Base UI has no range or select-all keys: in a select each item is checked on its own" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Control + Shift + End (Optional): Selects the focused option and all options down to the last option. Optionally, moves focus to the last option.":
      { skip: "optional; Base UI has no range or select-all keys: in a select each item is checked on its own" },
    "listbox › Recommended selection model -- holding modifier keys is not necessary: Control + A (Optional): Selects all options in the list. Optionally, if all options are selected, it may also unselect all options.":
      { skip: "optional; Base UI has no range or select-all keys: in a select each item is checked on its own" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Shift + Down Arrow: Moves focus to and toggles the selection state of the next option.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Shift + Up Arrow: Moves focus to and toggles the selection state of the previous option.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Down Arrow: Moves focus to the next option without changing its selection state.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Up Arrow: Moves focus to the previous option without changing its selection state.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Space Changes the selection state of the focused option.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Shift + Space (Optional): Selects contiguous items from the most recently selected item to the focused item.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Shift + Home (Optional): Selects the focused option and all options up to the first option. Optionally, moves focus to the first option.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + Shift + End (Optional): Selects the focused option and all options down to the last option. Optionally, moves focus to the last option.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Alternative selection model -- moving focus without holding a Shift or Control modifier unselects all selected options except the focused option: Control + A (Optional): Selects all options in the list. Optionally, if all options are selected, it may also unselect all options.":
      { skip: "the other selection model; ours is the recommended one, with no modifier keys" },
    "listbox › Note › DOM focus (the active element) is functionally distinct from the selected state. For more details, see this description of differences between focus and selection.":
      { tests: [[unit("select"), "keeps the chosen item selected while focus moves, until Enter"]] },
    "listbox › Note › The listbox role supports the aria-activedescendant property, which provides an alternative to moving DOM focus among option elements when implementing keyboard navigation. For details, see Managing Focus in Composites Using aria-activedescendant.":
      { skip: "Base UI moves DOM focus onto the options (a roving tabindex), as a native select's list does, so screen readers follow focus; the APG allows either (listbox note)" },
    "listbox › Note › In a single-select listbox, moving focus may optionally unselect the previously selected option and select the newly focused option. This model of selection is known as \"selection follows focus\". Having selection follow focus can be very helpful in some circumstances and can severely degrade accessibility in others. For additional guidance, see Deciding When to Make Selection Automatically Follow Focus.":
      { skip: "optional; selection follows Enter, not focus (see the listbox popup's selection line)" },
    "listbox › Note › If selecting or unselecting all options is an important function, implementing separate controls for these actions, such as buttons for \"Select All\" and \"Unselect All\", significantly improves accessibility.":
      { skip: "advice for a list where selecting all matters; a select of a few options has no Select All" },
    "listbox › Note › If the options in a listbox are arranged horizontally: Down Arrow performs as Right Arrow is described above, and vice versa.":
      { skip: "the list is vertical" },
    "listbox › Note › If the options in a listbox are arranged horizontally: Up Arrow performs as Left Arrow is described above, and vice versa.":
      { skip: "the list is vertical" },
    "listbox › An element that contains or owns all the listbox options has role listbox.":
      { tests: [[unit("select"), "holds every option in the listbox, directly or in a group named by its SelectLabel"]] },
    "listbox › Each option in the listbox has role option and is contained in or owned by either: The element with role listbox.":
      { tests: [[unit("select"), "holds every option in the listbox, directly or in a group named by its SelectLabel"]] },
    "listbox › Each option in the listbox has role option and is contained in or owned by either: An element with role group that is contained in or owned by the element with role listbox.":
      { tests: [[unit("select"), "holds every option in the listbox, directly or in a group named by its SelectLabel"]] },
    "listbox › Options contained in a group are referred to as grouped options and form what is called an option group. If a listbox contains grouped options, then: All option groups contain at least one option.":
      { tests: [[unit("select"), "holds every option in the listbox, directly or in a group named by its SelectLabel"]] },
    "listbox › Options contained in a group are referred to as grouped options and form what is called an option group. If a listbox contains grouped options, then: Each option group has an accessible name provided via aria-label or aria-labelledby.":
      { tests: [[unit("select"), "holds every option in the listbox, directly or in a group named by its SelectLabel"], [unit("select"), "marks a disabled item, a group label and a separator"]] },
    "listbox › If the element with role listbox is not part of another widget, such as a combobox, then it has either a visible label referenced by aria-labelledby or a value specified for aria-label.":
      { tests: [[unit("select"), "names the list after the trigger, by its FieldLabel or aria-label"]] },
    "listbox › If the listbox supports selection of more than one option, the element with role listbox has aria-multiselectable set to true. Otherwise, aria-multiselectable is either set to false or the default value of false is implied.":
      { tests: [[unit("select"), "with multiple marks the list multiselectable and every chosen item selected"], [unit("select"), "marks the chosen option aria-selected and every other selectable one not, never aria-checked"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: If the selection state is indicated with aria-selected, then aria-checked is not specified for any options. Alternatively, if the selection state is indicated with aria-checked, then aria-selected is not specified for any options. See notes below regarding considerations for which property to use and for details of the unusual conditions that might allow for both properties in the same listbox.":
      { tests: [[unit("select"), "marks the chosen option aria-selected and every other selectable one not, never aria-checked"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: If any options are selected, each selected option has either aria-selected or aria-checked set to true. No more than one option is selected at a time if the element with role listbox does not have aria-multiselectable set to true.":
      { tests: [[unit("select"), "marks the chosen option aria-selected and every other selectable one not, never aria-checked"], [unit("select"), "with multiple marks the list multiselectable and every chosen item selected"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: All options that are selectable but not selected have either aria-selected or aria-checked set to false.":
      { tests: [[unit("select"), "marks the chosen option aria-selected and every other selectable one not, never aria-checked"]] },
    "listbox › The selection state of each selectable option is indicated with either aria-selected or aria-checked: Note that except in listboxes where selection follows focus, the selected state is distinct from focus. For more details, see this description of differences between focus and selection and Deciding When to Make Selection Automatically Follow Focus.":
      { tests: [[unit("select"), "keeps the chosen item selected while focus moves, until Enter"]] },
    "listbox › If the complete set of available options is not present in the DOM due to dynamic loading as the user scrolls, their aria-setsize and aria-posinset attributes are set appropriately.":
      { skip: "every option is in the page; nothing loads as the list scrolls" },
    "listbox › If options are arranged horizontally, the element with role listbox has aria-orientation set to horizontal. The default value of aria-orientation for listbox is vertical.":
      { skip: "the list is vertical" },
    "listbox › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: Some design systems use aria-selected for single-select widgets and aria-checked for multi-select widgets. In the absence of factors that would make an alternative convention more appropriate, this is a recommended convention.":
      { skip: "Base UI uses aria-selected with multiple too, a convention the note allows; tested in \"with multiple marks the list multiselectable and every chosen item selected\"" },
    "listbox › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: The language of instructions and the appearance of the interface might suggest one attribute is more appropriate than the other. For instance, do instructions say to select items? Or, is the visual indicator of selection a check mark?":
      { skip: "advice on choosing between aria-selected and aria-checked; the check mark sits beside aria-selected, as Base UI and a native select" },
    "listbox › Note › Some factors to consider when choosing whether to indicate selection with aria-selected or aria-checked are: It is important to adopt a consistent convention for selection models across a site or app.":
      { skip: "advice; Select, Combobox and Native Select all use aria-selected" },
    "listbox › Note › Conditions that would permit a listbox to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a listbox widget that would have the need for more than one type of state. If both states were to be used within a listbox, all the following conditions need to be satisfied: The meaning and purpose of aria-selected is different from the meaning and purpose of aria-checked in the user interface.":
      { skip: "only aria-selected is used, never both" },
    "listbox › Note › Conditions that would permit a listbox to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a listbox widget that would have the need for more than one type of state. If both states were to be used within a listbox, all the following conditions need to be satisfied: The user interface makes the meaning and purpose of each state apparent.":
      { skip: "only aria-selected is used, never both" },
    "listbox › Note › Conditions that would permit a listbox to include both aria-selected and aria-checked are extremely rare. It is strongly recommended to avoid designing a listbox widget that would have the need for more than one type of state. If both states were to be used within a listbox, all the following conditions need to be satisfied: The user interface provides a separate method for controlling each state.":
      { skip: "only aria-selected is used, never both" },
    "listbox › Note › If aria-owns is set on the listbox element to include elements that are not DOM children of the container, those elements will appear in the reading order in the sequence they are referenced and after any items that are DOM children. Scripts that manage focus need to ensure the visual focus order matches this assistive technology reading order.":
      { skip: "the list uses no aria-owns; its options are its children" },
  },
}

/** The sections a pattern page states its rules in, where they are not the usual two. */
const sectionsOf: Record<string, string[]> = {
  // A calendar is a data grid; the layout grid's keys are for another widget.
  grid: ["dataGrid", "gridNav", "roles_states_properties"],
}

const text = (node: Node) => (node.textContent ?? "").replace(/\s+/g, " ").trim()

/** The text of a list item without its nested lists. */
function ownText(li: Element) {
  const copy = li.cloneNode(true) as Element
  for (const list of copy.querySelectorAll("ul, ol")) list.remove()
  return text(copy)
}

/**
 * The subheadings an element sits under ("Listbox Popup Keyboard Interaction › Note"):
 * at each level up to its section, the nearest h3–h5 before it.
 */
function subheadingsOf(element: Element, section: Element) {
  const headings: string[] = []
  for (let node: Element | null = element; node && node !== section; node = node.parentElement) {
    for (let before = node.previousElementSibling; before; before = before.previousElementSibling) {
      if (before.matches("h3, h4, h5")) {
        headings.unshift(text(before))
        break
      }
    }
  }
  return headings
}

/** A list item that only labels the items under it ("Enter or Space:"). */
const isLabel = (li: Element) => !!li.querySelector(":scope > ul, :scope > ol") && ownText(li).endsWith(":")

/**
 * Every rule of a pattern page as one line: each list item and each paragraph outside
 * a list, in the keyboard and the roles sections, prefixed with the pattern, the
 * subheading it sits under, and the labels of the items it sits in.
 */
export function apgLines(pattern: string) {
  const html = readFileSync(`tests/reference/apg/${pattern}-pattern.html`, "utf8")
  const doc = new DOMParser().parseFromString(html, "text/html")
  const lines: string[] = []
  for (const id of sectionsOf[pattern] ?? ["keyboard_interaction", "roles_states_properties"]) {
    const section = doc.getElementById(id)
    if (!section) throw new Error(`${pattern}: no #${id} section`)
    // Text outside a paragraph or a list item (a table, a bare line) would be left unread.
    const walker = doc.createTreeWalker(section, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim() || node.parentElement?.closest("p, li, h2, h3, h4, h5")) continue
      throw new Error(`${pattern}: text outside a paragraph or list item in #${id}: "${text(node).slice(0, 80)}"`)
    }
    for (const element of section.querySelectorAll("p, li")) {
      if (element.matches("p") && element.closest("li")) continue
      if (element.matches("li") && isLabel(element)) continue
      const labels: string[] = []
      for (let li = element.parentElement?.closest("li"); li && section.contains(li); li = li.parentElement?.closest("li")) {
        if (isLabel(li)) labels.unshift(ownText(li))
      }
      const own = element.matches("li") ? ownText(element) : text(element)
      if (!own) continue
      lines.push([pattern, ...subheadingsOf(element, section), [...labels, own].join(" ")].join(" › "))
    }
  }
  return lines
}
