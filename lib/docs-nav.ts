/**
 * The docs site's navigation: the header links, the sidebar groups and every page
 * the docs router builds. Site-only; the CLI never ships it.
 */

export interface DocsPage {
  title: string
  href: string
  description: string
  /** The browser tab and search title, when the page's own title is not what people search for. */
  metaTitle?: string
  /**
   * The search result's description (150 to 160 characters), when the lead under the
   * title is shorter than a search engine wants. The lead stays the visible line.
   */
  metaDescription?: string
  /** Built and reachable by its URL, but left out of the sidebar. */
  hidden?: boolean
  /** This page's design in the Paper file, linked beside Copy page. */
  paper?: string
  /** This page's board in Elyx, linked beside Paper. The link holds a copy: share the board again after it changes. */
  elyx?: string
}

export interface DocsGroup {
  title: string
  pages: DocsPage[]
}

export const docsGroups: DocsGroup[] = [
  {
    title: "Getting started",
    pages: [
      {
        title: "Introduction",
        href: "/docs",
        metaTitle: "Introduction to YolkUI, React components on Base UI",
        description: "Accessible React components on Base UI and Tailwind CSS. You copy each one into your project with the CLI, and from then on the code is yours to change.",
      },
      {
        title: "Installation",
        href: "/docs/installation",
        description: "Install YolkUI in a Next.js or Vite project with Tailwind CSS v4. Run init once, then add any component with one command and change its code as you like.",
      },
      {
        title: "Theming",
        href: "/docs/theming",
        description: "The theme is a set of CSS variables in your CSS file, for light and dark mode. Change a color, add one, set the radius and fonts, or paste a shadcn theme.",
        metaTitle: "Theming: colors, dark mode and radius · YolkUI",
        metaDescription: "Theme React components with CSS variables and Tailwind CSS v4: change or add a color, set up dark mode, change the radius and fonts, or paste a shadcn theme.",
      },
      {
        title: "Accessibility",
        href: "/docs/accessibility",
        description: "How YolkUI components work with a keyboard, screen readers, WCAG AA contrast, right to left and Windows High Contrast, how I test them, and the known gaps.",
        metaTitle: "Accessibility: keyboard, screen readers, WCAG · YolkUI",
      },
      {
        title: "CLI",
        href: "/docs/cli",
        description: "The YolkUI CLI sets up your project and copies components into it. Three commands, init, add and list, plus options for CI, AI agents and other registries.",
      },
      {
        title: "Elyx",
        href: "/docs/elyx",
        description: "Elyx is a design editor that draws your React components on its canvas. One command sets it up for a project with YolkUI, and a few things still draw differently.",
        metaTitle: "Use React and Tailwind components in Elyx · YolkUI",
        metaDescription: "Set up Elyx to draw React components styled with Tailwind CSS v4: build the CSS, add a root component, name the fonts and turn on dark mode. With known limits.",
      },
    ],
  },
  {
    title: "Foundations",
    pages: [
      {
        title: "Colors",
        href: "/docs/colors",
        description: "Every color token in light and dark mode, with the contrast of each pair. Every text pair passes WCAG AA, and a test checks them whenever a value changes.",
        metaTitle: "Colors: theme tokens and contrast · YolkUI",
        paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-6-0/R0O-0",
      },
      {
        title: "Typography",
        href: "/docs/typography",
        description: "The text roles YolkUI components use. One class sets the size, line height, weight and tracking, and each role points at a step of Tailwind's type scale.",
        metaTitle: "Typography: text roles for Tailwind CSS · YolkUI",
        paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-7-0/VHK-0",
      },
      {
        title: "Radius",
        href: "/docs/radius",
        description: "Tailwind's border radius steps, written as multiples of one CSS variable, so a single value rounds every corner. With the components that use each step.",
        metaTitle: "Radius: the border radius scale · YolkUI",
        paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-8-0/W50-0",
      },
      {
        title: "Shadows",
        href: "/docs/shadows",
        description: "One shadow for menus and popups, a deeper one for dialogs, and the soft shadows that give fields and buttons their edge, each with a light and a dark value.",
        metaTitle: "Shadows: elevation and soft edges · YolkUI",
        paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-9-0/WQV-0",
      },
      {
        title: "Icons",
        href: "/docs/icons",
        description: "The glyphs inside components are Lucide's shapes, written into each file, so nothing needs an icon package. Icons you add from lucide-react match them.",
        metaTitle: "Icons: Lucide glyphs in React components · YolkUI",
        paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-A-0/10GN-0",
      },
    ],
  },
  {
    title: "Components",
    pages: [
      {
        title: "All components",
        href: "/docs/components",
        description: "Every YolkUI component on one page: buttons, form controls, menus, dialogs, navigation and feedback, each built on Base UI and styled with Tailwind CSS v4.",
        metaTitle: "React component list: forms, menus, dialogs · YolkUI",
      },
      { title: "Accordion", href: "/docs/components/accordion", description: "Headings that each open the section under them: questions and answers, settings, filters.", metaDescription: "A React accordion for FAQs, settings and filters: one or several sections open, disabled items and browser search, built on Base UI and Tailwind CSS v4.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-F-0/1MQS-0" },
      { title: "Alert", href: "/docs/components/alert", description: "A message in the page, where it applies: a notice, a success, a warning or an error, with buttons and a close.", metaDescription: "A React alert for notices, successes, warnings and errors inside the page, with buttons, a close button and a tinted style. Examples, API and screen readers.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-G-0/1MPB-0" },
      { title: "Alert Dialog", href: "/docs/components/alert-dialog", description: "Asks before something that cannot be undone; a click outside never closes it.", metaDescription: "A React alert dialog that asks before a delete or another step that cannot be undone: layouts, sizes, an icon and a loading state. On Base UI and Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-H-0/1IQR-0" },
      { title: "Area Chart", href: "/docs/components/area-chart", description: "Lines over time with the space under them filled, alone, stacked or as shares of 100%.", metaDescription: "A React area chart from rows of data: overlapping, stacked or percent areas with a tooltip, a legend and totals, in light and dark. Recharts and Tailwind CSS." },
      { title: "Aspect Ratio", href: "/docs/components/aspect-ratio", description: "A box that keeps its width-to-height ratio at any width.", metaDescription: "A React aspect ratio box: keep an image, a video or a map at 16:9, 4:3, square or portrait at any width, so the page never jumps. Built with Tailwind CSS v4." },
      { title: "Autocomplete", href: "/docs/components/autocomplete", description: "A text field that suggests ways to finish what someone is typing.", metaTitle: "React Autocomplete input with suggestions · YolkUI", metaDescription: "A React autocomplete: a text input with suggestions as you type, free text allowed, with groups, inline completion and async search. Built on Base UI, Tailwind." },
      { title: "Avatar", href: "/docs/components/avatar", description: "A photo with initials as the fallback, a status badge and overlapping groups.", metaDescription: "A React avatar with a photo, initials as the fallback, a status dot and overlapping groups, in five sizes. Built on Base UI and Tailwind CSS, with the API.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-I-0/1MMD-0" },
      { title: "Badge", href: "/docs/components/badge", elyx: "https://view.elyx.design/s/3aPboouSGZzJEkrYHWMmlQ", description: "A status or category label in solid, subtle, outline or dot emphasis.", metaDescription: "A React badge for a status, a category or a count: five tones, solid, subtle, outline or dot, two sizes, a pill shape and links. Built with Tailwind CSS v4.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-J-0/1MKW-0" },
      { title: "Bar Chart", href: "/docs/components/bar-chart", description: "Bars from rows of data: side by side, stacked, as shares of 100%, across the page or with a line over them.", metaDescription: "A React bar chart from rows of data: grouped, stacked, percent and horizontal bars, a target line, a tooltip and keyboard support. Recharts and Tailwind CSS." },
      { title: "Bar List", href: "/docs/components/bar-list", description: "A ranking: names over bars as long as their values, with the numbers at the end.", metaDescription: "A React bar list for rankings such as top pages or countries: a name, a bar and a number in each row, sorted, with optional links. Built with Tailwind CSS v4." },
      { title: "Breadcrumb", href: "/docs/components/breadcrumb", description: "The path from the top of a site to the current page, each step a link back.", metaDescription: "A React breadcrumb that shows the path to the current page: icons, a custom separator, a collapsed middle, long paths and router links. Built on Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-K-0/1OI7-0" },
      { title: "Button", href: "/docs/components/button", elyx: "https://view.elyx.design/s/noijm0sytG3omPXy8ixUlw", description: "A button or a link styled as one, with sizes, variants, icons and a loading state that keeps its width.", metaDescription: "A React button in eleven variants and four sizes, with icons, a pill shape, a loading state that keeps its width and a disabled state that keeps focus.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-L-0/12WJ-0" },
      { title: "Button Group", href: "/docs/components/button-group", elyx: "https://view.elyx.design/s/o6rkJ9BRDxHHoamnvteNPA", description: "Joins buttons and fields into one control, with separators that match each button.", metaDescription: "A React button group that joins buttons and fields into one control: split buttons, separators, vertical groups and a search input with its submit button.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-M-0/15Q6-0" },
      { title: "Calendar", href: "/docs/components/calendar", description: "A month of days to pick a date or a range, with days nobody can pick.", metaDescription: "A React calendar: pick a date, several dates or a range, disable days, jump to a month and year, show week numbers. Built on react-day-picker and Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-N-0/1PH7-0" },
      { title: "Card", href: "/docs/components/card", description: "A container with header, content and footer that share one edge.", metaDescription: "A React card with a header, content and footer: a small size, images at the top or bottom, footer buttons and dividers, with live examples and the full API.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-O-0/1MNU-0" },
      { title: "Carousel", href: "/docs/components/carousel", description: "Slides that move one step at a time, by buttons, a swipe or the arrow keys, on Embla Carousel.", metaDescription: "A React carousel on Embla: buttons, swipe, arrow keys, dots, vertical, loop and autoplay, with slides a screen reader can follow. Tailwind CSS, shadcn's parts." },
      { title: "Chart", href: "/docs/components/chart", description: "The frame, the tooltip and the legend for a chart you write in Recharts.", metaTitle: "React Chart components on Recharts · YolkUI", metaDescription: "React chart parts for Recharts: a frame, a tooltip and a legend in your theme's colors, with keyboard support. For radial, funnel and mixed charts. On Tailwind." },
      { title: "Checkbox", href: "/docs/components/checkbox", elyx: "https://view.elyx.design/s/lLFnDp5zQ-StlD53Gk-GOg", description: "An on/off choice, mixed for a parent over a group.", metaDescription: "A React checkbox for forms: checked, unchecked and mixed, groups with a parent, and invalid, disabled and read-only states. Built on Base UI and Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-P-0/1H2P-0" },
      { title: "Code Block", href: "/docs/components/code-block", description: "Code, terminal output or a diff in a frame, with a copy button, line numbers and marked lines.", metaDescription: "A React code block for code, terminal output and diffs: a copy button, line numbers, wrapping and marked lines, in Tailwind CSS. Shiki colors it if you add it." },
      { title: "Collapsible", href: "/docs/components/collapsible", description: "One button that shows and hides one piece of content.", metaTitle: "React Collapsible: show and hide content · YolkUI", metaDescription: "A React collapsible (disclosure): a button that shows and hides content with a height animation, keyboard support and find in page. Built on Base UI, Tailwind." },
      { title: "Color Picker", href: "/docs/components/color-picker", description: "Chooses a color: an area for saturation and brightness, sliders for hue and alpha, a hex field and presets.", metaDescription: "A React color picker: a saturation and brightness area, hue and alpha sliders, a hex field and presets, with keyboard support and form values. On Base UI." },
      { title: "Combobox", href: "/docs/components/combobox", description: "A field you type into to filter a list, with chips for several values.", metaTitle: "React Combobox and autocomplete \u00b7 YolkUI", metaDescription: "A React combobox and autocomplete: type to filter a list, pick one value or several as chips, with groups, sizes and read-only. Built on Base UI and Tailwind.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-Q-0/1H18-0" },
      { title: "Command", href: "/docs/components/command", description: "A list of commands that narrows as you type: the palette behind Ctrl+K.", metaTitle: "React Command palette and command menu · YolkUI", metaDescription: "A React command palette (command menu, Ctrl+K): a search field over groups of commands, keyboard first, in a dialog or in the page. Built on Base UI alone." },
      { title: "Context Menu", href: "/docs/components/context-menu", description: "A menu of actions on whatever was right-clicked or long-pressed.", metaDescription: "A React context menu for right click and long press: icons, shortcuts, checkbox and radio items, submenus and a menu per row. Built on Base UI and Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-R-0/1IKV-0" },
      { title: "Date Input", href: "/docs/components/date-input", description: "A date typed one part at a time, in the order the locale writes it.", metaDescription: "A React date input typed one part at a time, in the locale's order: with a time, min and max, forms and right to left. Built on Base UI and Tailwind CSS v4." },
      { title: "Date Picker", href: "/docs/components/date-picker", description: "A date to type or to pick: a field with a calendar behind a button.", metaDescription: "A React date picker and date range picker: a field to type in and a calendar to pick from, with min and max, time and forms. Built on Base UI and Tailwind CSS." },
      { title: "Dialog", href: "/docs/components/dialog", description: "A window over the page that holds focus until it closes: a form, a confirmation, details.", metaDescription: "A React dialog (modal) for forms, settings and details: scrolling content, one dialog for many triggers, unsaved changes and focus control. Built on Base UI.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-S-0/1IPA-0" },
      { title: "Donut Chart", href: "/docs/components/donut-chart", description: "A ring that shows how a total splits into a few parts, with the total in the middle.", metaDescription: "A React donut chart from rows of data: the total in the middle, each part on hover, and a list with values and shares. Built on Recharts and Tailwind CSS v4." },
      { title: "Drawer", href: "/docs/components/drawer", description: "A panel that slides in from an edge of the screen and leaves with a swipe.", metaTitle: "React Drawer and bottom sheet · YolkUI", metaDescription: "A React drawer (bottom sheet or side panel) with swipe to close, snap points, nested drawers and a focus trap. Built on Base UI and Tailwind CSS, with examples." },
      { title: "Dropdown Menu", href: "/docs/components/dropdown-menu", description: "A menu of actions opened from a button: icons, shortcuts, check and radio items, submenus.", metaDescription: "A React dropdown menu opened from a button: icons, keyboard shortcuts, checkbox and radio items, submenus and link items. Built on Base UI and Tailwind CSS v4.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-T-0/1IH2-0" },
      { title: "Empty", href: "/docs/components/empty", description: "What a list, a table or a page shows when it has nothing: what is missing and what to do next.", metaTitle: "React Empty state component · YolkUI", metaDescription: "A React empty state for a list, table or page with nothing in it: an icon or avatar, a title, a description and actions. Built with Base UI and Tailwind CSS v4." },
      { title: "Field", href: "/docs/components/field", elyx: "https://view.elyx.design/s/ik7ICwMv7EiJigMxUL3kCw", description: "Label, description and error message wired to a field, and a fieldset with its legend.", metaDescription: "A React form field that wires a label, a description and an error to its control: horizontal layout, fieldsets, validation, react-hook-form. Built on Base UI.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-U-0/1GH7-0" },
      { title: "Hover Card", href: "/docs/components/hover-card", description: "A preview of where a link goes, shown while the pointer rests on the link.", metaTitle: "React Hover Card and link preview · YolkUI", metaDescription: "A React hover card (preview card): a link that shows a preview of its page under the pointer, with delays, sides and RTL. Built on Base UI and Tailwind CSS." },
      { title: "Image Cropper", href: "/docs/components/image-cropper", description: "Chooses the part of a picture to keep: a selection to move and resize, a fixed ratio, and a function that cuts the file.", metaDescription: "A React image cropper: move and resize a selection over a photo, keep an aspect ratio, use the keyboard, and cut the file in the browser. No dependency." },
      { title: "Input", href: "/docs/components/input", elyx: "https://view.elyx.design/s/wYckt0Y18AiRQFZojaewAw", description: "Text, password, search and file fields in four sizes.", metaDescription: "A React input for text, email, password, search, numbers and files: four sizes, a pill shape, states and web form fields. Built on Base UI and Tailwind CSS v4.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-V-0/18MU-0" },
      { title: "Input Group", href: "/docs/components/input-group", elyx: "https://view.elyx.design/s/VezbhSuaEQRg-25dC7OX0w", description: "The field surface: an input with text, icons or buttons at either end.", metaDescription: "A React input group: a text field with icons, text or buttons inside one shape, such as a URL prefix, a copy button or a search icon. Built with Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-W-0/19SQ-0" },
      { title: "Input OTP", href: "/docs/components/input-otp", description: "A verification code, one character a box.", metaTitle: "React OTP input for verification codes · YolkUI", metaDescription: "A React OTP input (one-time code, PIN or verification code): one box a character, paste, autofill from SMS, a mask and auto submit. Built on Base UI, Tailwind." },
      { title: "Item", href: "/docs/components/item", description: "A row of content: media, a title, a description and actions, alone or in a list.", metaTitle: "React Item: a list row component · YolkUI", metaDescription: "A React list item: a row with an icon, avatar or image, a title, a description and actions, alone, as a link or in a list. Built on Base UI and Tailwind CSS." },
      { title: "Kbd", href: "/docs/components/kbd", description: "A key or a keyboard shortcut, drawn as small key caps.", metaTitle: "React Kbd: keyboard shortcut keys · YolkUI", metaDescription: "A React kbd component that shows a key or a keyboard shortcut as key caps: in text, a button, a tooltip or a search field. Built with Tailwind CSS v4 alone." },
      { title: "Label", href: "/docs/components/label", elyx: "https://view.elyx.design/s/jXhqPEvWFnGKLOeTTv_8Vg", description: "A plain label for a control outside a Field.", metaDescription: "A React label for a control outside a form field: point it at the control with htmlFor, and it fades with a disabled checkbox or radio. Built with Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-X-0/1GQE-0" },
      { title: "Line Chart", href: "/docs/components/line-chart", description: "Lines from rows of data that show how values change over time.", metaDescription: "A React line chart from rows of data: one or more lines, a value axis, gaps for missing days, a tooltip and arrow keys. Built on Recharts and Tailwind CSS v4." },
      { title: "Listbox", href: "/docs/components/listbox", description: "A list of options that stays in view, to choose one or several from.", metaDescription: "A React listbox: an always visible list to choose one or several options from, with arrow keys, typeahead, groups and form values, built on Base UI's parts." },
      { title: "Menubar", href: "/docs/components/menubar", description: "The row of menus at the top of an application: File, Edit, View.", metaDescription: "A React menubar: a row of dropdown menus with shortcuts, check and radio items and submenus, moved through with the arrow keys. Built on Base UI and Tailwind." },
      { title: "Meter", href: "/docs/components/meter", description: "A level inside a known range: storage used, battery, a score.", metaTitle: "React Meter and gauge component · YolkUI", metaDescription: "A React meter for a level in a known range, such as storage, battery or a score: a bar with a label, a value, tones and your own words. Built on Base UI." },
      { title: "Native Select", href: "/docs/components/native-select", elyx: "https://view.elyx.design/s/oii3zbzrsXtDX2x-vpVd0Q", description: "The browser's own select, styled: the system's list on every device.", metaDescription: "A React native select: the browser's own list, styled, with three variants, four sizes, placeholders, option groups and an invalid state. Built on Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-Y-0/18D4-0" },
      { title: "Navigation Menu", href: "/docs/components/navigation-menu", description: "The row of links at the top of a site; some items open a panel of more links.", metaDescription: "A React navigation menu for a site header: links and panels of links, the current page, a vertical menu, two levels, sticky headers, phones. Built on Base UI.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-Z-0/1P8G-0" },
      { title: "Number Field", href: "/docs/components/number-field", description: "A field for a number with buttons to step it down and up.", metaTitle: "React Number Field and number input · YolkUI", metaDescription: "A React number field (number input with stepper buttons): min, max and step, currency, percent and units, and arrow keys. Built on Base UI and Tailwind." },
      { title: "Pagination", href: "/docs/components/pagination", description: "Links to the pages of a long list: Previous, the page numbers, Next.", metaDescription: "A React pagination with Previous, page numbers and Next: links in the URL, many pages, four sizes, a compact row for narrow places and router links. Tailwind.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-10-0/1OQY-0" },
      { title: "Popover", href: "/docs/components/popover", description: "A small panel opened from a button: a short form, settings or a date picker, with the page usable around it.", metaDescription: "A React popover: a small panel opened from a button for a short form, settings or a date picker, with alignment, sides and close buttons. Base UI and Tailwind.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-11-0/1IMC-0" },
      { title: "Progress", href: "/docs/components/progress", description: "How much of a task is done, as a bar with a label and a value; a sliding piece when nobody knows how long.", metaDescription: "A React progress bar with a label and a value: success and failed tones, an indeterminate state, your own range and words. Built on Base UI and Tailwind CSS v4.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-12-0/1M3H-0" },
      { title: "Radar Chart", href: "/docs/components/radar-chart", description: "One shape for each thing, over the same few scores, to compare them at a glance.", metaDescription: "A React radar chart from rows of data: filled shapes or lines only, a legend, a tooltip and arrow keys, in light and dark. Built on Recharts and Tailwind CSS." },
      { title: "Radio Group", href: "/docs/components/radio-group", elyx: "https://view.elyx.design/s/G2ib2FL7UhnM6uZgQiCAgQ", description: "One choice from a short list, named by a legend.", metaDescription: "A React radio group for one choice out of a few: descriptions, a horizontal row, invalid, disabled and read-only states. Built on Base UI and Tailwind CSS v4.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-13-0/1H46-0" },
      { title: "Rating", href: "/docs/components/rating", description: "A score picked from a row of stars, whole or half, or shown as an average that cannot change.", metaTitle: "React Star rating component · YolkUI", metaDescription: "A React star rating on Base UI's radio group: whole or half stars, a hover preview, a read-only average, keyboard support and form values, with Tailwind CSS." },
      { title: "Resizable", href: "/docs/components/resizable", description: "Panels that share a box, with a line between them to drag or move from the keyboard.", metaTitle: "React Resizable panels and split view · YolkUI", metaDescription: "React resizable panels (a split view): drag the line between two panels or move it with the arrow keys. Sizes, collapsible panels, vertical, in Tailwind CSS." },
      { title: "Scatter Chart", href: "/docs/components/scatter-chart", description: "Dots placed by two numbers, to show if one goes up with the other.", metaDescription: "A React scatter chart from rows of data: a dot for each row, groups in color, a tooltip and arrow keys, in light and dark. On Recharts and Tailwind CSS v4." },
      { title: "Scroll Area", href: "/docs/components/scroll-area", description: "A box that scrolls its content natively and draws its own thin scrollbar.", metaTitle: "React Scroll Area with custom scrollbars · YolkUI", metaDescription: "A React scroll area: native scrolling with a custom scrollbar that looks the same on every system, vertical, horizontal or both, with a fade. Built on Base UI." },
      { title: "Segmented Control", href: "/docs/components/segmented-control", elyx: "https://view.elyx.design/s/j3ogHFJNQu4M-LZryn0QNQ", description: "Picks one value from a few and is never empty; the selection slides between equal-width items.", metaDescription: "A React segmented control that picks one of a few values: sizes, a pill shape, full width, icons and right to left. Built on Base UI's radio group and Tailwind.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-14-0/1JMP-0" },
      {
        title: "Select",
        href: "/docs/components/select",
        description: "Picks one value from a list that opens over the trigger, the chosen item in place.",
        metaDescription: "An accessible React select on Base UI and Tailwind CSS: one or several values, groups, long lists and form validation, with keyboard and screen reader support.",
        paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-15-0/QSW-0",
      },
      { title: "Separator", href: "/docs/components/separator", description: "A thin line between two pieces of content, horizontal or vertical.", metaDescription: "A React separator: a horizontal or vertical divider between sections, links or rows that a screen reader can announce. Built on Base UI and Tailwind CSS v4." },
      { title: "Sheet", href: "/docs/components/sheet", description: "A dialog placed at an edge of the screen: a form, filters or details beside the page.", metaTitle: "React Sheet: a side panel dialog · YolkUI", metaDescription: "A React sheet (side panel): a dialog at the right, left, top or bottom edge with a focus trap, a close button and scrolling. Built on Base UI and Tailwind CSS." },
      { title: "Sidebar", href: "/docs/components/sidebar", description: "The panel of navigation beside an app's pages: it collapses to icons or off the screen, and opens as a sheet on a phone.", metaDescription: "A React sidebar for app navigation: it collapses to an icon rail or off the screen and opens as a sheet on a phone. Groups, submenus. Base UI and Tailwind." },
      { title: "Skeleton", href: "/docs/components/skeleton", description: "A grey block in the shape of content that is still loading.", metaDescription: "A React skeleton loader: placeholder blocks shaped like the text, avatar, card or table that is loading, hidden from screen readers. Built with Tailwind CSS v4." },
      { title: "Slider", href: "/docs/components/slider", elyx: "https://view.elyx.design/s/txnXXldNdhgoh5ZL4gMaTQ", description: "A value picked by dragging along a line: one thumb for a number, two for a range.", metaDescription: "A React slider for one value or a range: steps, marks with words, a vertical track, form fields and right to left. Built on Base UI and Tailwind CSS v4.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-16-0/1JR4-0" },
      { title: "Sparkline", href: "/docs/components/sparkline", description: "A chart the size of a word: the course of a number, beside the number.", metaDescription: "A React sparkline for a stat card or a table row: a tiny line, area or bar chart with a name for screen readers. Plain SVG and Tailwind CSS, no chart library." },
      { title: "Spinner", href: "/docs/components/spinner", description: "A turning arc for a wait with no known length.", metaTitle: "React Spinner and loading indicator · YolkUI", metaDescription: "A React spinner (loading indicator) for a short wait: sizes, colors, use in a button, badge or field, and a name for screen readers. Built with Tailwind CSS v4." },
      { title: "Switch", href: "/docs/components/switch", elyx: "https://view.elyx.design/s/zGw6MbXES6ObCDiciqE-fw", description: "A setting that turns on or off and takes effect at once.", metaDescription: "A React switch for settings that take effect at once: a settings list, controlled state, two sizes, invalid, disabled and read-only. Base UI and Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-17-0/1H5N-0" },
      { title: "Table", href: "/docs/components/table", description: "Rows and columns of data on the native table elements.", metaTitle: "React Table component for data · YolkUI", metaDescription: "A React table on native table elements: a caption, a footer, sortable headings, row selection, row actions and sideways scroll. Built with Tailwind CSS v4." },
      { title: "Tabs", href: "/docs/components/tabs", description: "Switches the panel below it; each tab hugs its label and the selection slides between them.", metaDescription: "React tabs that switch panels of content: four sizes, a pill shape, a line variant, vertical tabs, scrollable tabs and icons. Built on Base UI and Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-18-0/1JO6-0" },
      { title: "Textarea", href: "/docs/components/textarea", elyx: "https://view.elyx.design/s/nCySSt2G0mcm1JhBZu3Q-g", description: "A multi-line field that grows with its content.", metaDescription: "A React textarea for several lines of text that grows with its content: rows set its height, plus invalid, disabled and read-only states. Built on Tailwind CSS.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-19-0/1G1B-0" },
      { title: "Timeline", href: "/docs/components/timeline", description: "Events in order along a line: an activity feed, a changelog or the steps of an order.", metaDescription: "A React timeline for an activity feed, a changelog or order steps: markers, a connecting line, statuses, vertical or horizontal, in Tailwind CSS. No dependency." },
      { title: "Toast", href: "/docs/components/toast", description: "A short message at the edge of the screen that leaves by itself: saved, sent, failed, undo.", metaTitle: "React Toast notification component \u00b7 YolkUI", metaDescription: "A React toast notification for short messages: success and error types, an Undo action, promise toasts, durations and stacking. Built on Base UI and Tailwind.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-1A-0/1OZP-0" },
      { title: "Toggle", href: "/docs/components/toggle", elyx: "https://view.elyx.design/s/GqQ_GOpghJdmuZlT-2x2Qw", description: "A button that stays pressed: bold in a toolbar, a pinned item, a filter.", metaDescription: "A React toggle button that stays pressed (Bold, Mute, Pin): outline and ghost variants, four sizes and filled icons for an item's state. Base UI and Tailwind.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-1B-0/1JJR-0" },
      { title: "Toggle Group", href: "/docs/components/toggle-group", elyx: "https://view.elyx.design/s/hUuZd8hTP3GibNYRAd7blw", description: "Toggles that work as one: one tab stop, arrow keys between items, one or several on.", metaDescription: "A React toggle group for text alignment and formatting: one or several pressed, joined or apart, vertical, four sizes and filled icons. Base UI and Tailwind.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-1C-0/1JL8-0" },
      { title: "Toolbar", href: "/docs/components/toolbar", description: "Buttons, toggles and toggle groups in one row: one tab stop, arrow keys across them all.", metaDescription: "A React toolbar for a row of tools: one Tab stop and arrow keys across buttons, toggles and menus, three variants, vertical rails, overflow. Built on Base UI.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-1D-0/1JPN-0" },
      { title: "Token Input", href: "/docs/components/token-input", description: "A text field that holds tokens: tags, email addresses or people, added with Enter and removed with Backspace.", metaTitle: "React Tags input (Token Input) · YolkUI", metaDescription: "A React tags input (token input): type and press Enter to add a tag or an email, Backspace to remove. Validation, a limit, paste and form values. On Base UI." },
      { title: "Tooltip", href: "/docs/components/tooltip", description: "A short description of a control, on hover and on keyboard focus.", metaDescription: "A React tooltip that shows a short text on hover and keyboard focus: placement, a disabled button, label tooltips and shortcuts. Built on Base UI and Tailwind.", paper: "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-1E-0/1INT-0" },
      { title: "Tree", href: "/docs/components/tree", description: "A hierarchy of items whose branches open and close: files in folders, the pages of a site, nested categories.", metaTitle: "React Tree view component · YolkUI", metaDescription: "A React tree view for files, pages or nested categories: branches that open and close, selection, links and full keyboard support, built on Base UI's parts." },
    ],
  },
]

/** The header links. A link is current when the path starts with one of its prefixes. */
export const docsTopNav = [
  { title: "Docs", href: "/docs", match: (path: string) => path.startsWith("/docs") && !path.startsWith("/docs/components") && path !== "/docs/theming" },
  { title: "Components", href: "/docs/components", match: (path: string) => path === "/docs/components" || path.startsWith("/docs/components/") },
  { title: "Theming", href: "/docs/theming", match: (path: string) => path === "/docs/theming" },
]

export const allDocsPages = docsGroups.flatMap((group) => group.pages.map((page) => ({ ...page, group: group.title })))

export function findDocsPage(href: string) {
  return allDocsPages.find((page) => page.href === href)
}

/**
 * The title in the browser tab and in search results. A component page names the
 * stack and the word people search with: "React Select component".
 */
export function docsPageTitle(page: DocsPage) {
  if (page.metaTitle) return page.metaTitle
  if (page.href.startsWith("/docs/components/")) return `React ${page.title} component · YolkUI`
  return `${page.title} · YolkUI`
}

/** The description in search results: the search one when the page has it, else the lead. */
export function docsPageDescription(page: DocsPage) {
  return page.metaDescription ?? page.description
}

export const SITE_URL = "https://yolkui.com"

/** The picture a link to the site shows when shared (Open Graph and X), drawn at twice 1200×630. */
export const SHARE_IMAGE = {
  url: "/share-image.png?v=4",
  width: 2400,
  height: 1260,
  alt: "Yolk UI Design System, with the Tailwind CSS, React, Base UI and Paper logos, beside a collage of its components: a slider, a radio group, switches, buttons and two charts.",
}

export const GITHUB_URL = "https://github.com/antonibotev/yolkui"

/** The Paper design file, opened on its Getting started board. */
export const PAPER_URL = "https://app.paper.design/file/01M8S6VWTZ6BV6NQKX5D7T0JN2/p-3-0/a2EG6"

/** True once the Paper file is shared; false turns its links back into inactive buttons. */
export const PAPER_OPEN = true
