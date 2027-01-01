import type { ExampleName } from "@/components/examples"

/** How the docs tell people to run the CLI (npm package @yolkui/cli). */
export const CLI = "npx @yolkui/cli"

/**
 * What each component page shows, in order: the hero example under the title, then
 * sections, each with a line of text and an example. Site-only.
 */
export interface DocsSectionContent {
  id: string
  title: string
  text: string
  /** Optional points under the text, as a list (e.g. an Accessibility section). */
  points?: string[]
  /** Optional: a section can be text only. */
  example?: ExampleName
  /** Optional code under the text (a command, a config snippet); several blocks as an array. */
  code?: string | string[]
  /**
   * Optional table under the text (an API reference). The first column renders as
   * code, and so does any part of another cell written in `backticks`.
   */
  table?: { head: string[]; rows: string[][] }
  /**
   * Optional questions and answers, each shown as an H3 with its answer and given to
   * search engines as schema.org FAQPage. Only for a page with a real FAQ.
   */
  faq?: { question: string; answer: string }[]
  /**
   * Optional: a command written for npm (`npx`, `npm install`), shown in tabs for each
   * package manager, above the code.
   */
  shell?: string
  /** Optional: a block the page builds itself (the color and shadow tables, the glyphs, the full theme). */
  block?: "theme-colors" | "theme-css" | "utils" | "shadows" | "glyphs"
}

/**
 * A component page, always in this order: the demo, Installation, Usage,
 * Composition (when it has parts), Examples, API Reference, Accessibility with
 * Keyboard. `sections` holds the examples, then an `api` section, then an
 * `accessibility` section. A section without an example (setup, a note) is shown
 * under Usage with its own heading; a `usage` section adds to Usage's own text.
 * tests/docs-content.test.ts checks the order and that nothing is missing.
 */
export interface ComponentContent {
  demo: ExampleName
  /** Usage: when to use it (and what to use instead), then the import and the shortest code that works. */
  usage?: { when: string; code: string }
  /** The parts as a tree, for a component built from several. */
  composition?: string
  sections: DocsSectionContent[]
  /** Accessibility → Keyboard: the key, then what it does. */
  keyboard?: [key: string, action: string][]
}

export const componentContent: Partial<Record<string, ComponentContent>> = {
  button: {
    demo: "button-demo",
    usage: {
      when: "Starts an action: save, send, delete, open. For going to another page use ButtonLink (a link that looks like a button); for an on/off state, a [Toggle](/docs/components/toggle) or [Switch](/docs/components/switch); to join buttons into one control, a [Button Group](/docs/components/button-group).",
      code: "import { Button } from \"@/components/ui/button\"\n\n<Button>Save changes</Button>",
    },
    keyboard: [
      ["Tab", "Moves to the button."],
      ["Enter · Space", "Presses it."],
    ],
    sections: [
      {
        id: "variants",
        title: "Variants",
        text: "Eleven variants in four sizes, 28 · 32 · 36 · 40, and an icon-only button at each size. Icon-only buttons need an aria-label.",
        example: "button-variants",
      },
      { id: "pill", title: "Pill", text: "shape=\"pill\" rounds both ends; an icon-only pill is a circle.", example: "button-pill" },
      {
        id: "icons",
        title: "Icons",
        text: "Icons are 16px, 14 at xs and sm. The side holding an icon gets less padding, worked out from the markup, so there is no prop to set.",
        example: "button-icons",
      },
      {
        id: "states",
        title: "States",
        text: "Loading keeps the width and the name, and a screen reader hears it once. Disabled stays focusable so a [Tooltip](/docs/components/tooltip) can say why. aria-invalid draws the error ring. A link styled as a button is ButtonLink.",
        example: "button-states",
      },
      {
        id: "api",
        title: "API",
        text: "Button is [Base UI's Button](https://base-ui.com/react/components/button); these are our additions.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["variant", "`Button` · `ButtonLink`", "`default` · `secondary` · `outline` · `soft` · `ghost` · `destructive` · `accent` · `accent-soft` · `brand` · `brand-soft` · `link`", "`default`"],
            ["size", "`Button` · `ButtonLink`", "`xs` · `sm` · `default` · `lg` (28 · 32 · 36 · 40) · `icon-xs` · `icon-sm` · `icon` · `icon-lg`", "`default`"],
            ["shape", "`Button` · `ButtonLink`", "`default` · `pill`", "`default`"],
            ["loading", "`Button`", "`boolean`: inactive, a spinner, the width kept, announced once", "`false`"],
            ["loadingText", "`Button`", "what a screen reader hears while loading", "—"],
            ["disabled", "`Button`", "`boolean`: stays focusable (aria-disabled) so a Tooltip can say why", "`false`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A real button element, with Base UI's keyboard handling.",
        points: [
          "An icon-only button needs an aria-label; in development a warning says when it has none.",
          "Disabled stays in the Tab order and screen readers announce it as dimmed, so a Tooltip can explain it.",
          "Loading is aria-busy, and a screen reader hears it once, without a second focus.",
          "The focus outline is a real outline, so it shows in Windows High Contrast too.",
        ],
      },
    ],
  },
  "button-group": {
    demo: "button-group-demo",
    usage: {
      when: "Joins buttons, and fields with buttons, into one control: a split button, pagination arrows, a search field with its submit. For a set of toggles use a [Toggle Group](/docs/components/toggle-group); for a row of tools, a [Toolbar](/docs/components/toolbar).",
      code: "import { Button } from \"@/components/ui/button\"\nimport { ButtonGroup } from \"@/components/ui/button-group\"\n\n<ButtonGroup aria-label=\"History\">\n  <Button variant=\"outline\">Undo</Button>\n  <Button variant=\"outline\">Redo</Button>\n</ButtonGroup>",
    },
    composition: "ButtonGroup\n├── Button · Input · Select …\n├── ButtonGroupSeparator\n└── ButtonGroupText",
    keyboard: [
      ["Tab", "Moves to the next button or field in the group."],
      ["Enter · Space", "Presses the focused button."],
    ],
    sections: [
      {
        id: "separator",
        title: "Separator and text",
        text: "A separator takes the color of the button before it; ButtonGroupText holds static context such as a page range.",
        example: "button-group-separator",
      },
      {
        id: "orientation",
        title: "Orientation and size",
        text: "orientation=\"vertical\" stacks the buttons. Size stays on each button: the group owns layout, never style.",
        example: "button-group-orientation",
      },
      {
        id: "soft",
        title: "Soft",
        text: "Soft buttons share one ring, edge and lift across the group, and a separator draws each seam.",
        example: "button-group-soft",
      },
      {
        id: "variants",
        title: "Variants",
        text: "Every variant has a separator in its own color. Outline shares its border instead, so it needs none.",
        example: "button-group-variants",
      },
      {
        id: "with-an-input",
        title: "With an input",
        text: "An [Input](/docs/components/input) in a group takes the free width, so give the group one (w-full). Beside outline and solid buttons the field keeps its own ring.",
        example: "button-group-input",
      },
      {
        id: "pill",
        title: "Pill",
        text: "A pill field or button rounds the whole group, so the shared ring follows the curve.",
        example: "button-group-pill",
      },
      {
        id: "with-soft-buttons",
        title: "With soft buttons",
        text: "Beside a soft button the field hands its resting ring to the group, and a separator draws the seam, as between two soft buttons.",
        example: "button-group-input-soft",
      },
      {
        id: "api",
        title: "API",
        text: "ButtonGroup owns the layout; each button keeps its own variant and size.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["orientation", "`ButtonGroup`", "`horizontal` · `vertical`", "`horizontal`"],
            ["aria-label", "`ButtonGroup`", "the group's name, read on entering it", "—"],
            ["orientation", "`ButtonGroupSeparator`", "`vertical` · `horizontal` (follows the group)", "`vertical`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The group is role=\"group\" and needs a name: an aria-label, or aria-labelledby pointing at a visible label.",
        points: [
          "Every button keeps its own Tab stop; a group is not one control to the keyboard.",
          "ButtonGroupText is plain text in the group; a screen reader reads it in order.",
        ],
      },
    ],
  },
  badge: {
    demo: "badge-icons",
    usage: {
      when: "A short status or category beside something: \"Beta\", \"Paid\", a count. It is text, not a control; for an action use a [Button](/docs/components/button), for a removable value a [Combobox](/docs/components/combobox) chip.",
      code: "import { Badge } from \"@/components/ui/badge\"\n\n<Badge tone=\"success\">Paid</Badge>",
    },
    sections: [
      {
        id: "tones",
        title: "Tones and emphasis",
        text: "tone picks the color and emphasis how loud it is: solid, subtle, outline or dot. The words carry the meaning, never the color alone.",
        example: "badge-tones",
      },
      {
        id: "sizes",
        title: "Sizes, shape and count",
        text: "sm and default, shape=\"pill\", and size=\"count\" for a number. A count alone says only a number, so give it context nearby (\"3 unread\").",
        example: "badge-sizes",
      },
      {
        id: "link",
        title: "As a link",
        text: "render turns a badge into a link or a button, for a tag that leads to its list. It then takes the focus outline and a hover that a plain badge never has. For a router, pass your router's link: render={<Link href=\"/tags/design\" />}.",
        example: "badge-link",
      },
      {
        id: "api",
        title: "API",
        text: "Badge is a span; these are its props.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["tone", "`Badge`", "`neutral` · `brand` · `accent` · `success` · `info` · `warning` · `destructive`", "`neutral`"],
            ["emphasis", "`Badge`", "`solid` · `subtle` · `outline` · `dot`", "`subtle`"],
            ["size", "`Badge`", "`sm` · `default` · `count`", "`default`"],
            ["shape", "`Badge`", "`default` · `pill`", "`default`"],
            ["variant", "`Badge`", "shadcn's names (`default` · `secondary` · `destructive` · `outline`), mapped onto tone and emphasis", "—"],
            ["render", "`Badge`", "an element to render instead of the span, such as `<a href>` or a router's link", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A screen reader reads a badge as part of the text around it.",
        points: [
          "Color is never the only sign: the word says the status.",
          "A count alone (\"3\") needs words for a screen reader: an aria-label or visually hidden text (\"3 unread\").",
          "Every tone keeps 4.5:1 contrast in both modes.",
        ],
      },
    ],
  },
  breadcrumb: {
    demo: "breadcrumb-demo",
    usage: {
      when: "The path from the top of a site to the current page, each step a link back. Not for steps in a process (use a progress of steps), for switching views (use [Tabs](/docs/components/tabs)) or for the pages of a long list (use [Pagination](/docs/components/pagination)).",
      code: "import {\n  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,\n} from \"@/components/ui/breadcrumb\"\n\n<Breadcrumb>\n  <BreadcrumbList>\n    <BreadcrumbItem><BreadcrumbLink href=\"/\">Home</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator />\n    <BreadcrumbItem><BreadcrumbPage>Settings</BreadcrumbPage></BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>",
    },
    composition: "Breadcrumb\n└── BreadcrumbList\n    ├── BreadcrumbItem\n    │   ├── BreadcrumbLink\n    │   ├── BreadcrumbEllipsis · BreadcrumbEllipsisButton\n    │   └── BreadcrumbPage\n    └── BreadcrumbSeparator",
    keyboard: [
      ["Tab", "Moves to the next link (the current page is not a link)."],
      ["Enter", "Follows the focused link."],
    ],
    sections: [
      {
        id: "icons",
        title: "With icons",
        text: "An icon inside a link or the page sits 6 from its label and takes its color. It stays 16px.",
        example: "breadcrumb-icons",
      },
      {
        id: "separator",
        title: "Custom separator",
        text: "BreadcrumbSeparator draws a chevron. Pass anything else as its children; it sits centered in the same 16px.",
        example: "breadcrumb-separator",
      },
      {
        id: "ellipsis",
        title: "Collapsed",
        text: "A deep path can hide its middle steps behind three dots. BreadcrumbEllipsisButton is the trigger of a [Dropdown Menu](/docs/components/dropdown-menu) whose items are links, so every step stays reachable. Your app decides which steps hide.",
        example: "breadcrumb-ellipsis",
      },
      {
        id: "long",
        title: "A long path",
        text: "A path wider than its container wraps onto the next line, so every step stays in view and nothing scrolls. A separator stays with the step before it and never starts a line.",
        example: "breadcrumb-long",
      },
      {
        id: "truncate",
        title: "Long names",
        text: "A name of unknown length takes a max width and truncate on its link or page, and ends in an ellipsis. Add a title so the whole name shows on hover.",
        example: "breadcrumb-truncate",
      },
      {
        id: "link",
        title: "With a router",
        text: "BreadcrumbLink is an <a>. Pass your router's link in render, so a step changes the page without a reload.",
        example: "breadcrumb-link",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the path starts at the right and the chevrons turn around. A separator of your own keeps its direction.",
        example: "breadcrumb-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Every part takes className and the props of its element.",
        table: {
          head: ["Part", "Element", "What it is"],
          rows: [
            ["Breadcrumb", "`nav`", "The landmark, named \"Breadcrumb\". `aria-label` translates the name."],
            ["BreadcrumbList", "`ol`", "The row of steps. It wraps when it does not fit."],
            ["BreadcrumbItem", "`li`", "One step: a link, the page or the three dots."],
            ["BreadcrumbLink", "`a`", "A step that goes somewhere. `render` takes a router's link."],
            ["BreadcrumbPage", "`span`", "The current page, the last step. Not a link."],
            ["BreadcrumbSeparator", "`li`", "The mark between two steps: a chevron, or its children."],
            ["BreadcrumbEllipsisButton", "`button`", "Three dots that open a menu of hidden steps. Named \"Show hidden steps\"; `aria-label` translates it."],
            ["BreadcrumbEllipsis", "`span`", "Three dots with no action, for steps that are simply left out."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The path is a nav landmark holding an ordered list, so a screen reader can jump to it and hears how many steps there are.",
        points: [
          "The current page carries aria-current=\"page\", and a screen reader calls it the current page. It is the last step, not a link, and is darker and heavier than the links, so color is never its only sign.",
          "Separators are decoration, and screen readers skip them.",
          "Links take the usual focus outline. Their text is 20px high and the area that takes a click or a tap is 24.",
          "With several nav landmarks on a page, each needs its own name: keep \"Breadcrumb\" here, or translate it with aria-label.",
          "A breadcrumb shows where a page sits in the site, not the pages someone went through. Do not use it for the steps of a form.",
        ],
      },
    ],
  },
  pagination: {
    demo: "pagination-demo",
    usage: {
      when: "Links to the pages of a long list or results: Previous, the numbers, Next. For a feed that loads as you scroll, a Load more [Button](/docs/components/button) is kinder; for the path to the current page, a [Breadcrumb](/docs/components/breadcrumb); for steps in a process, a progress of steps.",
      code: "import { Pagination } from \"@/components/ui/pagination\"\n\n<Pagination total={12} page={page} onPageChange={setPage} />",
    },
    composition: "Pagination\n└── PaginationContent\n    └── PaginationItem\n        ├── PaginationPrevious\n        ├── PaginationLink\n        ├── PaginationEllipsis\n        └── PaginationNext",
    keyboard: [
      ["Tab", "Moves through Previous, the page numbers and Next."],
      ["Enter", "Goes to the focused page."],
    ],
    sections: [
      {
        id: "links",
        title: "Pages in the URL",
        text: "When the page number lives in the URL, pass href with {page} standing for the number. Every page is then a real link: it opens in a new tab, people can share it, and a search engine can follow it. Without href the pages are buttons and onPageChange tells you which one someone chose.",
        example: "pagination-links",
      },
      {
        id: "many",
        title: "Many pages",
        text: "The first and last page always stay, and three dots stand for the pages left out. The row takes the same seven places on every page, so it never changes width and Next stays under the pointer while you click through. Below the sm breakpoint it shows five places and Previous and Next keep only their arrows, so it fits a 320px phone. siblings sets how many pages show on each side of the current one: 1 by default, 2 for nine places.",
        example: "pagination-many",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "size takes [Button](/docs/components/button)'s four sizes: xs, sm, default and lg, 28 to 40 high. A row of buttons beside it at the same size lines up.",
        example: "pagination-sizes",
      },
      {
        id: "summary",
        title: "Under a table",
        text: "Say what is shown at the start and put the pages at the end. The row centers itself in the space it has; className=\"mx-0 w-auto\" lets it sit at one side.",
        example: "pagination-summary",
      },
      {
        id: "compact",
        title: "In a narrow place",
        text: "The row reads the width of the screen, not of the box it sits in. In a card or a side panel on a wide screen, compact gives the five places and the arrows without words at every width.",
        example: "pagination-compact",
      },
      {
        id: "router",
        title: "With a router",
        text: "renderLink takes your router's link, so a page changes without a reload. It reads its address from href, so this works in a server page too. A function that returns the link works from a client component.",
        example: "pagination-router",
      },
      {
        id: "parts",
        title: "The parts",
        text: "Leave out page and total and write the items yourself. PaginationLink is a link; isActive marks the current page, and disabled draws one that goes nowhere.",
        example: "pagination-parts",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the row starts at the right and the chevrons turn around. The words and the names a screen reader hears are props, so you can translate them; keep each visible word inside its name, as \"Previous\" sits in \"Go to previous page\".",
        example: "pagination-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Pagination draws the whole row from these props. Every part also takes className and the props of its element.",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["page", "`number`", "The current page, from 1, when you hold it yourself."],
            ["defaultPage", "`number`", "The page to start on when the row holds it. 1 by default."],
            ["total", "`number`", "How many pages there are. With it, the row is drawn for you."],
            ["onPageChange", "`(page) => void`", "Called with the page that was chosen."],
            ["href", "`string` or `(page) => string`", "The address of a page; `{page}` in the text stands for the number. Makes every page a link."],
            ["renderLink", "element or `(page) => element`", "Your router's link. An element takes its address from `href`."],
            ["compact", "`boolean`", "Five places and arrows without words at every width."],
            ["siblings", "`number`", "Pages shown on each side of the current one. 1 by default."],
            ["size", "`xs` · `sm` · `default` · `lg`", "Button's sizes."],
            ["previousText · nextText", "`string`", "The words on the two ends. \"Previous\" and \"Next\"."],
            ["previousLabel · nextLabel · getPageLabel", "`string` · `(page) => string`", "What a screen reader hears: \"Go to previous page\", \"Go to next page\", \"Page 3\"."],
            ["PaginationLink", "`a`", "One page. `isActive`, `disabled`, `size`, and `render` for a router's link or a button."],
            ["PaginationPrevious · PaginationNext", "`a`", "The two ends: a chevron and `text`."],
            ["PaginationEllipsis", "`span`", "Three dots where pages are left out."],
            ["getPaginationRange", "`(page, total, siblings?)`", "The list of pages and \"ellipsis\" the row shows, for a row you build yourself. Call it from a client component."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The row is a nav landmark named \"Pagination\" holding a list, so a screen reader can jump to it and hears how many items there are.",
        points: [
          "The current page carries aria-current=\"page\" and wears a border, so color is never its only sign.",
          "A screen reader reads a page number as \"Page 3\", and the two ends as \"Go to previous page\" and \"Go to next page\", also on a phone where only their arrows show.",
          "On the first page Previous has nowhere to go: it fades, screen readers call it dimmed, and it stays in the Tab order and does nothing. The same for Next on the last page. Keyboard focus stays on it when it turns inactive.",
          "The three dots are decoration, and screen readers skip them.",
          "With several nav landmarks on a page, each needs its own name: translate or change it with aria-label.",
          "After a page changes, move focus or the scroll position to the top of the new results yourself; the row cannot know where they start.",
        ],
      },
    ],
  },
  "navigation-menu": {
    demo: "navigation-menu-demo",
    usage: {
      when: "The row of links at the top of a site, where some items open a panel of more links. For actions use a [Dropdown Menu](/docs/components/dropdown-menu); for sections of one page, [Tabs](/docs/components/tabs); for the path to the current page, a [Breadcrumb](/docs/components/breadcrumb).",
      code: "import {\n  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,\n} from \"@/components/ui/navigation-menu\"\n\n<NavigationMenu>\n  <NavigationMenuList>\n    <NavigationMenuItem>\n      <NavigationMenuTrigger>Products</NavigationMenuTrigger>\n      <NavigationMenuContent>…</NavigationMenuContent>\n    </NavigationMenuItem>\n    <NavigationMenuItem>\n      <NavigationMenuLink href=\"/pricing\">Pricing</NavigationMenuLink>\n    </NavigationMenuItem>\n  </NavigationMenuList>\n</NavigationMenu>",
    },
    composition: "NavigationMenu\n├── NavigationMenuList\n│   └── NavigationMenuItem\n│       ├── NavigationMenuTrigger\n│       ├── NavigationMenuContent > NavigationMenuLink …\n│       └── NavigationMenuLink\n├── NavigationMenuPanel  (inline)\n└── NavigationMenuPositioner > NavigationMenuIndicator",
    keyboard: [
      ["Tab", "Moves between the top-level items."],
      ["Enter · Space · Arrow Down", "Opens the focused item's panel."],
      ["Tab (in a panel)", "Moves through its links."],
      ["Escape", "Closes the panel; focus goes back to its item."],
    ],
    sections: [
      {
        id: "panel",
        title: "Items and their panel",
        text: "An item is either a link or a trigger that opens a panel of more links. There is one panel for the whole menu: it sits under the open item and moves and resizes as the pointer goes along the row. Give the list inside each NavigationMenuContent a width; the panel takes it.",
        example: "navigation-menu-demo",
      },
      {
        id: "current",
        title: "The current page",
        text: "active on a link marks the page you are on: it keeps the gray fill, and a screen reader calls it the current page. An open item has the same fill; its chevron turned up tells them apart. The menu does not know your routes, so compare the address yourself.",
        code: 'const pathname = usePathname()\n\n<NavigationMenuLink render={<Link href="/pricing" />} active={pathname === "/pricing"}>\n  Pricing\n</NavigationMenuLink>',
      },
      {
        id: "icons",
        title: "Links with icons",
        text: "A link in a panel stacks its children, which suits a title over a description. For one line with an icon, give it flex-row items-center gap-2.",
        example: "navigation-menu-icons",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "size takes [Button](/docs/components/button)'s four sizes: xs, sm, default and lg, 28 to 40 high, so the row lines up with buttons beside it in a header.",
        example: "navigation-menu-sizes",
      },
      {
        id: "router",
        title: "With a router",
        text: "render takes your router's link, so a page changes without a reload. A link in a panel closes the menu when someone clicks it; closeOnClick={false} keeps it open.",
        example: "navigation-menu-router",
      },
      {
        id: "vertical",
        title: "Vertical",
        text: "orientation=\"vertical\" makes a column for a sidebar. The panel opens beside the item and the chevrons point that way.",
        example: "navigation-menu-vertical",
      },
      {
        id: "nested",
        title: "A second level",
        text: "Put a NavigationMenu inside a panel for a second level. Its items become rows of the panel, and a trigger among them opens its own panel beside it. Keep it to two levels; deeper menus are hard to steer with a pointer and to follow with a screen reader.",
        example: "navigation-menu-nested",
      },
      {
        id: "inline",
        title: "A second level in the same panel",
        text: "For a large menu, the second level can stay in the panel instead of opening another one: rows at the start, and the links of the chosen row beside them. Put inline on the nested NavigationMenu, a NavigationMenuPanel after its list, and a defaultValue so one row is always chosen. On a phone the rows sit above their links.",
        example: "navigation-menu-inline",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "disabled on a trigger fades it and stops it opening, but it stays in the Tab order, so a [Tooltip](/docs/components/tooltip) around it can say why.",
        example: "navigation-menu-disabled",
      },
      {
        id: "search-engines",
        title: "Search engines",
        text: "A panel adds its links to the page only when it opens, so the HTML the server sends lacks them. keepMounted on NavigationMenuContent keeps them there, hidden, for a crawler to follow. Use it on a public site's main menu.",
        code: "<NavigationMenuContent keepMounted>…</NavigationMenuContent>",
      },
      {
        id: "header",
        title: "In a sticky header",
        text: "Base UI places a panel in the page, so under a fixed or sticky header it would scroll away from its item. positionMethod=\"fixed\" keeps it with the header. A panel taller than the room under the row scrolls inside itself.",
        code: '<NavigationMenu positionMethod="fixed">…</NavigationMenu>',
      },
      {
        id: "phones",
        title: "On a phone",
        text: "A tap opens the panel and a tap outside closes it. The panel is never wider than the screen, and a row too long for its place wraps. A row of many items still does not suit a phone: below your breakpoint, hide the row and show a menu button that opens the same links in a [Dialog](/docs/components/dialog), each link closing it. Narrow the window to see the button here.",
        example: "navigation-menu-phone",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the row starts at the right and the panel opens from the item's right edge. Wrap the app in Base UI's DirectionProvider as well, so the arrow keys turn around too.",
        example: "navigation-menu-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "NavigationMenu draws the panel itself, so the placement props go on it.",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["size", "`xs` · `sm` · `default` · `lg`", "On NavigationMenu: the height of the items in the row. `default` (36)."],
            ["orientation", "`horizontal` · `vertical`", "On NavigationMenu: a row or a column. `horizontal` by default."],
            ["align", "`start` · `center` · `end`", "On NavigationMenu: which edge of the open item the panel lines up with. `start` by default."],
            ["side", "`bottom` · `top` · `inline-end` · `inline-start`", "On NavigationMenu: where the panel opens. `bottom`, or `inline-end` in a vertical menu."],
            ["sideOffset", "`number`", "On NavigationMenu: the gap between the row and the panel. 6 by default."],
            ["inline", "`boolean`", "On a NavigationMenu inside a panel: its second level stays in that panel. Needs a `NavigationMenuPanel` after the list and a `defaultValue`."],
            ["positionMethod", "`absolute` · `fixed`", "On NavigationMenu: `fixed` for a menu in a header that does not scroll. `absolute` by default."],
            ["keepMounted", "`boolean`", "On NavigationMenuContent: keep the panel's links in the HTML while it is closed, for search engines."],
            ["value", "any", "On NavigationMenu: the open item, when you control it; `defaultValue` and `onValueChange` go with it. Give each NavigationMenuItem a `value`."],
            ["delay", "`number`", "On NavigationMenu: milliseconds before a panel opens under the pointer. 50 by default; `closeDelay` is the same for closing."],
            ["aria-label", "`string`", "On NavigationMenu: the landmark's name. \"Main\" by default."],
            ["active", "`boolean`", "On NavigationMenuLink: this is the current page."],
            ["closeOnClick", "`boolean`", "On NavigationMenuLink: close the menu when the link is clicked. On for a link in a panel."],
            ["render", "element", "On NavigationMenuLink: your router's link."],
            ["disabled", "`boolean`", "On NavigationMenuTrigger: it fades, stays in the Tab order and opens nothing."],
            ["navigationMenuTriggerStyle", "`({ size }) => string`", "The classes of an item in the row, for a link outside the menu that should match."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The menu is a nav landmark named \"Main\" holding a list of links and buttons. It is site navigation, not an application menu, so it uses no menu roles and a screen reader reads it as ordinary links.",
        points: [
          "Tab moves through the items. The arrow keys move along the row too, and Home and End jump to its ends.",
          "Enter, Space or the down arrow opens a panel; Tab then goes into its links, and Escape closes it and returns focus to the item.",
          "A trigger says whether its panel is expanded or collapsed. The pointer opens a panel on hover, but nothing depends on hover: a click or the keyboard does the same.",
          "The current page carries aria-current=\"page\". A fill marks it, a shape, not a text color.",
          "With several nav landmarks on a page (this one, a breadcrumb, a footer), give each its own name with aria-label.",
          "An open panel is a landmark too, named by the item that opened it. So give the menu a name that none of its items has: a menu named \"Product\" with an item \"Product\" would give a screen reader two landmarks with one name.",
          "Under reduced motion the panel appears and changes size at once.",
        ],
      },
    ],
  },
  alert: {
    demo: "alert-demo",
    usage: {
      when: "A message about this part of the page that stays until it is dealt with: a notice, a success, a warning, an error. For a passing message use a [Toast](/docs/components/toast); for a question someone must answer first, an [Alert Dialog](/docs/components/alert-dialog); for an error on one field, its [FieldError](/docs/components/field).",
      code: "import { Alert, AlertDescription, AlertTitle } from \"@/components/ui/alert\"\n\n<Alert tone=\"warning\">\n  <AlertTitle>Your trial ends in 3 days</AlertTitle>\n  <AlertDescription>Add a payment method to keep your projects.</AlertDescription>\n</Alert>",
    },
    composition: "Alert\n├── AlertTitle\n├── AlertDescription\n├── AlertAction\n└── AlertClose",
    keyboard: [
      ["Tab", "Moves to the alert's buttons and links, in order."],
      ["Enter · Space", "Presses the focused button; on the close button, the alert leaves and focus moves to the next element."],
    ],
    sections: [
      {
        id: "tones",
        title: "Tones",
        text: "tone sets the icon and the color of the icon and the text: neutral, info, success, warning or destructive. The alert itself stays a neutral card. Write the title so it says what happened without the color.",
        example: "alert-tones",
      },
      {
        id: "actions",
        title: "With buttons",
        text: "AlertAction holds the buttons. One button sits at the end of the text; with layout=\"stacked\" on the Alert they go under it, which suits two buttons. Use an outline [Button](/docs/components/button) for the main action and a ghost one for the second, both size sm.",
        example: "alert-action",
      },
      {
        id: "narrow",
        title: "In a narrow place",
        text: "When the alert itself is narrower than 384px, the button moves under the text by itself. It follows the alert's width, not the screen's, so an alert in a sidebar stacks on a wide screen too. layout=\"inline\" or layout=\"stacked\" fixes one of the two.",
        example: "alert-narrow",
      },
      {
        id: "subtle",
        title: "Subtle",
        text: "emphasis=\"subtle\" fills the whole alert with the tone's light color and writes the text in its dark one. Use it for a message people have to see at once among cards and fields; the plain alert is the everyday one.",
        example: "alert-subtle",
      },
      {
        id: "subtle-actions",
        title: "Subtle, with buttons",
        text: "A gray or a black button sits badly on a color. So on a tinted alert use a secondary [Button](/docs/components/button) for the main action: inside it the button takes the alert's own color, one step darker, a look it has only here. A ghost Button for the second action darkens the tint under the pointer the same way, and so does the close button.",
        example: "alert-subtle-action",
      },
      {
        id: "close",
        title: "Close button",
        text: "AlertClose adds a × that hides the alert. Focus then goes to the next thing after the alert that can take it, so someone using the keyboard stays where they were; finalFocus on the Alert names another place. Left alone the alert stays closed only while it is on the page: a reload or a new page shows it again. To remember the choice, keep the state with open and onOpenChange and store it.",
        example: "alert-close",
      },
      {
        id: "list",
        title: "With a list",
        text: "A list inside AlertDescription gets its bullets and spacing. Count the problems in the title, so the first words already say how much there is to fix.",
        example: "alert-list",
      },
      {
        id: "link",
        title: "One line, with a link",
        text: "A short message needs no title: AlertDescription alone is one line. A link in the text keeps the text's color and takes an underline.",
        example: "alert-link",
      },
      {
        id: "icon",
        title: "Custom icon, or none",
        text: "icon replaces the tone's icon with yours, at the same 16px, and icon={false} leaves it out. An svg passed as a child of Alert works too. Without the icon the color is the only thing that tells the tone at a glance, so let the title say it.",
        example: "alert-icon",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the icon moves to the right and the buttons to the left on their own. Translate toneLabel with the rest of the text.",
        example: "alert-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Every part takes className and the props of its element.",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["tone", "`neutral` · `info` · `success` · `warning` · `destructive`", "On Alert: the icon and the color. `neutral` by default."],
            ["emphasis", "`plain` · `subtle`", "On Alert: a neutral card with the icon and the text in the tone's color, or the whole alert tinted. `plain` by default."],
            ["layout", "`auto` · `inline` · `stacked`", "On Alert: AlertAction at the end of the text or under it. `auto` by default: at the end, and under it when the alert is narrower than 384px."],
            ["toneLabel", "`string` · `false`", "On Alert: the word a screen reader hears first, \"Info\", \"Success\", \"Warning\" or \"Error\" by tone. A translation, or `false` for none."],
            ["icon", "node · `false`", "On Alert: replaces the tone's icon, or leaves it out."],
            ["open", "`boolean`", "On Alert: whether it shows, when the page keeps the state."],
            ["defaultOpen", "`boolean`", "On Alert: whether it shows at first. `true` by default."],
            ["onOpenChange", "`(open) => void`", "On Alert: called when AlertClose is pressed."],
            ["finalFocus", "ref", "On Alert: where focus goes when AlertClose closes it. By default the next element after the alert that can take focus, or the one before it."],
            ["variant", "`default` · `destructive`", "On Alert: the names other libraries use, mapped to `neutral` and `destructive`. `tone` wins."],
            ["AlertTitle", "`div`", "The heading. `render` makes it a heading of the page's level, e.g. `render={<h2 />}`."],
            ["AlertDescription", "`div`", "The text. Takes paragraphs, lists and links."],
            ["AlertAction", "`div`", "The buttons."],
            ["AlertClose", "Button", "The ×, named \"Close\"; `aria-label` translates it."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "When an alert appears while someone is on the page, a screen reader reads it aloud without moving focus.",
        points: [
          "warning and destructive are role=\"alert\": a screen reader reads them at once, interrupting what it was saying. The other tones are role=\"status\" and wait until it is idle. Pass role to change it; screen readers do not announce an alert that is already there when the page loads.",
          "The tone is never the only sign: every tone has its own icon, and a screen reader hears it as a word before the text (\"Error: Payment failed\"), which toneLabel translates. Screen readers skip the icon itself. Write the title so it says what happened in words.",
          "The close button is named \"Close\" and takes the usual focus outline. Pressing it removes the alert, and focus moves to the next element after it that can take focus (the one before it when the alert is last), so a keyboard or screen reader user never lands back at the top of the page. finalFocus picks another place.",
          "Text keeps at least 4.5:1 in both modes, on the plain alert and on every tint, the buttons included.",
          "An alert does not leave by itself. For a message that should, use a [Toast](/docs/components/toast); for a question someone must answer before going on, an [Alert Dialog](/docs/components/alert-dialog); for an error on one field, the field's own error text.",
        ],
      },
    ],
  },
  accordion: {
    demo: "accordion-demo",
    usage: {
      when: "For several sections a reader opens one at a time: questions and answers, settings, filters. For views of the same content side by side, use [Tabs](/docs/components/tabs); for a small panel over the page, a [Popover](/docs/components/popover).",
      code: "import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from \"@/components/ui/accordion\"\n\n<Accordion defaultValue={[\"shipping\"]}>\n  <AccordionItem value=\"shipping\">\n    <AccordionTrigger>How long does shipping take?</AccordionTrigger>\n    <AccordionContent>Three to five working days.</AccordionContent>\n  </AccordionItem>\n</Accordion>",
    },
    composition: "Accordion\n└── AccordionItem\n    ├── AccordionTrigger\n    └── AccordionContent",
    keyboard: [
      ["Tab", "Moves to the next heading."],
      ["Shift + Tab", "Moves to the previous heading."],
      ["Enter · Space", "Opens or closes the focused heading's section."],
    ],
    sections: [
      {
        id: "usage",
        title: "Usage",
        text: "Each AccordionItem holds an AccordionTrigger, the heading, and an AccordionContent, its section. One section is open at a time; defaultValue (an array of item values) opens some to start with, and value with onValueChange controls them from the page. A line separates the sections and there is no box, so it sits in a page, a card or a popover as text does.",
        points: [
          "The heading is a real heading (h3 by default). Set headingLevel on AccordionTrigger to fit the page's outline, as headingLevel={4} inside a [Card](/docs/components/card) with an h3 title.",
          "A section underlines its links and sets paragraphs 16 apart.",
          "For a single section that shows and hides on its own, a button and a panel are enough; for views of the same content side by side, use [Tabs](/docs/components/tabs).",
        ],
      },
      {
        id: "multiple",
        title: "Multiple open sections",
        text: "With multiple, opening one section leaves the others as they are: settings, filters, anything a person compares.",
        example: "accordion-multiple",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "disabled on an AccordionItem keeps its section closed. The heading fades and stays focusable, so wrap it in a [Tooltip](/docs/components/tooltip) that says why; disabled on the Accordion turns off every section.",
        example: "accordion-disabled",
      },
      {
        id: "borders",
        title: "In a box",
        text: "For a busy page, give the Accordion a border, a radius and some padding: className=\"rounded-lg border border-border px-4\".",
        example: "accordion-borders",
      },
      {
        id: "card",
        title: "In a Card",
        text: "In a [Card](/docs/components/card) the accordion needs nothing extra: the card's edge is the only box.",
        example: "accordion-card",
      },
      {
        id: "find",
        title: "Hidden until found",
        text: "hiddenUntilFound keeps closed sections in the page: the browser's find (Ctrl+F or Cmd+F) searches them and opens the one with the match, and search engines read them. Browsers without it keep them closed until someone opens one.",
        example: "accordion-find",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "In a right-to-left page the heading starts on the right and the chevron sits on the left, on their own.",
        example: "accordion-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Our additions on top of [Base UI's Accordion](https://base-ui.com/react/components/accordion) (value, defaultValue, onValueChange, multiple, disabled, hiddenUntilFound, keepMounted and the rest work as in Base UI).",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["headingLevel", "`AccordionTrigger`", "`2` · `3` · `4` · `5` · `6`", "`3`"],
            ["className", "`AccordionContent`", "goes on the inner box that holds the text and its padding", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Each heading is a button inside a heading, which says whether its section is open; the section is a region named by its heading. Screen readers list the headings with the rest of the page's.",
        points: [
          "Every heading is its own Tab stop; Enter and Space open and close it. Arrow keys do not move between headings, as the WAI-ARIA accordion pattern now says.",
          "A disabled heading stays focusable and screen readers announce it as dimmed, so a Tooltip can explain it.",
          "Each open section is a region, a landmark screen readers list. When many sections can be open at once (multiple, more than about six), give AccordionContent role=\"group\" so the landmark list stays short.",
          "The section slides open in 150ms, and at once when the system asks for reduced motion.",
          "Color is never the only sign: the chevron turns with the section, and the screen reader hears expanded or collapsed.",
        ],
      },
    ],
  },
  popover: {
    demo: "popover-demo",
    usage: {
      when: "A small panel opened from a button that holds anything: a short form, settings, a date picker. The page stays usable around it. For a short text on hover use a [Tooltip](/docs/components/tooltip); for something that needs full attention, a [Dialog](/docs/components/dialog).",
      code: "import { Popover, PopoverContent, PopoverTrigger } from \"@/components/ui/popover\"\n\n<Popover>\n  <PopoverTrigger render={<Button variant=\"outline\" />}>Dimensions</PopoverTrigger>\n  <PopoverContent>…</PopoverContent>\n</Popover>",
    },
    composition: "Popover\n├── PopoverTrigger\n└── PopoverContent\n    ├── PopoverHeader\n    │   ├── PopoverTitle\n    │   └── PopoverDescription\n    ├── …\n    └── PopoverClose",
    keyboard: [
      ["Enter · Space", "Opens the popover from its button."],
      ["Tab", "Moves through the controls inside, then out of the popover."],
      ["Escape", "Closes it; focus goes back to the button."],
    ],
    sections: [
      {
        id: "usage",
        title: "Usage",
        text: "Pass the button that opens it through render: render={<Button variant=\"outline\" />}. PopoverContent opens 6 below it, centered, and flips when there is no room; PopoverHeader holds a PopoverTitle and a PopoverDescription. A click opens it, and Escape, a click outside or the button again close it; focus moves to the first control inside and goes back to the button. The page around it stays usable.",
        points: [
          "There is no × by default. When a popover needs a visible way out, or actions, add a PopoverClose rendered as a [Button](/docs/components/button).",
          "It is 288 wide with 16 inside; change both with className (className=\"w-auto p-0\" for a [Calendar](/docs/components/calendar)).",
          "For a short text on hover use a [Tooltip](/docs/components/tooltip); for something that needs the person's full attention, a [Dialog](/docs/components/dialog).",
        ],
      },
      {
        id: "actions",
        title: "Buttons that close it",
        text: "PopoverClose rendered as a Button closes the popover from inside: Cancel and Send here. Run your request in its onClick.",
        example: "popover-actions",
      },
      {
        id: "align",
        title: "Alignment",
        text: "align lines it up with the trigger's start, center (the default) or end. In a right-to-left app start and end follow Base UI's DirectionProvider.",
        example: "popover-align",
      },
      {
        id: "side",
        title: "Side",
        text: "side puts it above the trigger, below it (the default) or beside it: top, bottom, inline-start or inline-end. When there is no room on that side, it flips to the other one. In a right-to-left app the inline sides swap.",
        example: "popover-side",
      },
      {
        id: "date-picker",
        title: "Date picker",
        text: "A Calendar in a Popover is how [Date Picker](/docs/components/date-picker) opens: it hangs the popover from the field with anchor, drops the padding (className=\"w-auto p-0\") and names it with aria-label, since it has no title.",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "In a right-to-left app wrap the root in <DirectionProvider direction=\"rtl\"> beside dir=\"rtl\": align=\"start\" then lines the popover up with the trigger's right edge, and inline-start and inline-end swap sides. The content is in a portal, so give it dir and lang too, or set them once on <html>.",
        example: "popover-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Our defaults on top of [Base UI's Popover](https://base-ui.com/react/components/popover) (open, defaultOpen, onOpenChange, modal, openOnHover, delay, actionsRef, handle and the rest work as in Base UI).",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["side", "`PopoverContent`", "`\"top\"` · `\"bottom\"` · `\"inline-start\"` · `\"inline-end\"`", "`\"bottom\"`"],
            ["sideOffset", "`PopoverContent`", "px from the trigger", "`6`"],
            ["align", "`PopoverContent`", "`\"start\"` · `\"center\"` · `\"end\"`", "`\"center\"`"],
            ["alignOffset", "`PopoverContent`", "px along the trigger", "`0`"],
            ["collisionPadding", "`PopoverContent`", "px it keeps from the screen's edges", "`8`"],
            ["anchor", "`PopoverContent`", "an element or ref to open beside, instead of the trigger", "the trigger"],
            ["createPopoverHandle()", "—", "links triggers anywhere to one popover, with a payload", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The popover is a dialog to a screen reader, named by its PopoverTitle and described by its PopoverDescription. The button that opens it says it has a popup and whether it is open.",
        points: [
          "Give every popover a name: a PopoverTitle, or an aria-label on PopoverContent when it has no title (a date picker). In development a warning says when it has none.",
          "Focus moves inside when it opens and back to the button when it closes, so keyboard users never lose their place.",
          "It is not modal: Tab can leave it, and the page stays usable. For something someone must answer first, use a [Dialog](/docs/components/dialog).",
          "modal (or modal=\"trap-focus\") keeps focus inside, but only when a PopoverClose is in it (Base UI's rule, so touch screen-reader users can leave); className=\"sr-only\" can hide it from view. In development a warning says when it is missing.",
          "A disabled trigger (disabled on the Button) stays focusable and never opens, so a Tooltip can say why.",
        ],
      },
    ],
  },
  progress: {
    demo: "progress-demo",
    usage: {
      when: "How much of a task is done: an upload, an export, a setup. For a value someone sets, use a [Slider](/docs/components/slider); for a measurement that is not progress (disk space), a meter.",
      code: "import { Progress, ProgressLabel, ProgressValue } from \"@/components/ui/progress\"\n\n<Progress value={40}>\n  <ProgressLabel>Uploading</ProgressLabel>\n  <ProgressValue />\n</Progress>",
    },
    composition: "Progress\n├── ProgressLabel\n├── ProgressValue\n└── ProgressTrack\n    └── ProgressIndicator",
    sections: [
      {
        id: "tones",
        title: "Done and failed",
        text: "The bar stays neutral while the task runs. When the page knows how it ended, it sets tone: success for a finished task, destructive for one that stopped, and the label of a failed bar turns red as well. Say it in the label too (\"report.pdf uploaded\", \"Upload failed\"), so the color is never the only sign. The bar never turns green on its own at 100%: a full bar is not always good news.",
        example: "progress-tones",
      },
      {
        id: "updating",
        title: "Updating the value",
        text: "Progress shows the value it is given; the page moves it. The fill grows smoothly to each new value (at once under reduced motion).",
        example: "progress-upload",
      },
      {
        id: "indeterminate",
        title: "Indeterminate",
        text: "value={null} means work is going on but its length is unknown: a third of the bar slides from the start to the end. Leave ProgressValue out, or it stays empty. Under reduced motion the piece stays in the middle and slowly fades in and out instead of traveling.",
        example: "progress-indeterminate",
      },
      {
        id: "format",
        title: "Your own range and words",
        text: "min and max set the range (0 to 100 by default). ProgressValue writes the value as a percentage; a function child writes your own text, and getAriaValueText gives a screen reader the same words. format and locale on Progress change how the number is written.",
        example: "progress-format",
      },
      {
        id: "bar-only",
        title: "Just the bar",
        text: "Without ProgressLabel, name the bar with aria-label. Without a name a screen reader hears only \"progress bar, 33%\", and in development the console warns.",
        example: "progress-bar-only",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the bar fills from the right and the value moves to the left on their own. locale writes the digits the page's way.",
        example: "progress-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Every part takes className and the props of its element. Progress takes the props of [Base UI's Progress](https://base-ui.com/react/components/progress).",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["value", "`number` · `null`", "On Progress: how much is done. `null` for a task whose length is unknown."],
            ["min · max", "`number`", "On Progress: the range. 0 and 100 by default."],
            ["tone", "`neutral` · `accent` · `success` · `info` · `warning` · `destructive`", "On Progress: the fill's color. `neutral` by default."],
            ["format", "`Intl.NumberFormatOptions`", "On Progress: how the number is written, e.g. `{ style: \"unit\", unit: \"megabyte\" }`."],
            ["locale", "`string`", "On Progress: the language the number is written in. The browser's by default, written the US way until the page has loaded; a translated site passes its own, so the number never changes after load."],
            ["getAriaValueText", "`(formatted, value) => string`", "On Progress: what a screen reader hears for the value."],
            ["nonce", "`string`", "On Progress: your Content-Security-Policy nonce, for a site that blocks styles written into the page; it lets the indeterminate animation load. Without it such a site shows the piece still, in the middle of the bar."],
            ["ProgressLabel", "`span`", "The name, linked to the bar."],
            ["ProgressValue", "`span`", "The value as text, a percentage by default; a function child writes your own."],
            ["ProgressTrack · ProgressIndicator", "`div`", "The bar and its fill. Progress adds them after its children."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Progress is a progressbar with its value, minimum and maximum, from Base UI.",
        points: [
          "ProgressLabel names the bar through aria-labelledby; without it, pass aria-label. In development the console warns when the bar has no name.",
          "A screen reader does not announce every change of the value. When the task ends, say so where a screen reader speaks it, such as a [Toast](/docs/components/toast), or move focus to what comes next.",
          "An indeterminate bar has no value; Base UI gives it the words \"indeterminate progress\". getAriaValueText translates them, with the rest of the page.",
          "Progress is for a task that moves toward its end. A level that only is what it is (storage used, battery, a password's strength) is a meter, a different role for a screen reader.",
          "The fill keeps 3:1 against the track and the page in every tone and both modes; the tone is also said in the label. In Windows High Contrast the bar keeps an outline and its fill.",
          "When the system asks for reduced motion the fill jumps to each new value and the indeterminate piece stops traveling: it stays in the middle and fades in and out, so it still shows that work is going on.",
        ],
      },
    ],
  },
  "date-picker": {
    demo: "date-picker-demo",
    usage: {
      when: "A date people can type or pick: a [Date Input](/docs/components/date-input) with a button that opens a [Calendar](/docs/components/calendar) in a [Popover](/docs/components/popover). Typing is quicker for a date you know, the calendar for one you have to find. For a date that is only ever typed, use Date Input alone; for a month always on the page, Calendar alone.",
      code: "import { DatePicker } from \"@/components/ui/date-picker\"\nimport { Field, FieldLabel } from \"@/components/ui/field\"\n\n<Field>\n  <FieldLabel>Start date</FieldLabel>\n  <DatePicker name=\"start\" />\n</Field>",
    },
    keyboard: [
      ["Alt+Arrow Down", "In the field: opens the calendar."],
      ["Enter · Space", "On the button: opens the calendar. On a day: picks it."],
      ["Arrow keys", "In the calendar: the day before or after, the week above or below."],
      ["Page Up · Page Down", "In the calendar: the month before or after (with Shift, the year)."],
      ["Home · End", "In the calendar: the start or end of the week."],
      ["Escape", "Closes the calendar and returns focus to the button. With a range half picked, it drops that range first."],
      ["0 to 9 · Arrow Up · Arrow Down", "In the field: every key of Date Input."],
    ],
    sections: [
      {
        id: "value",
        title: "The value",
        text: "One value for both ways in: the ISO date a native date input submits, such as \"2026-11-02\". Typing reports it once every part of the field holds something, and picking a day reports it at once, closes the calendar and returns focus to the button. The calendar opens on the month of the date in the field, with focus on that day, or on today when the field is empty.",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "The four heights of [Button](/docs/components/button) and [Input](/docs/components/input), and shape=\"pill\". The field is as wide as its date and its button; className=\"w-full\" stretches it.",
        example: "date-picker-sizes",
      },
      {
        id: "min-max",
        title: "Min, max and unavailable days",
        text: "min, max and unavailable work on both sides: the calendar greys out the days nobody can pick, and the same day typed into the field is invalid, with a message in the [Field](/docs/components/field)'s FieldError.",
        example: "date-picker-range",
      },
      {
        id: "date-of-birth",
        title: "Date of birth",
        text: "calendar passes props to the Calendar inside. captionLayout=\"dropdown\" turns the month's name into a month list and a year list, to jump decades; startMonth and endMonth set the years listed.",
        example: "date-picker-dropdown",
      },
      {
        id: "time",
        title: "Date and time",
        text: "granularity adds the time to the field, down to \"hour\", \"minute\" or \"second\". Picking another day keeps the time as typed; a day picked before any time starts at midnight.",
        example: "date-picker-time",
      },
      {
        id: "range",
        title: "A range of dates",
        text: "DateRangePicker holds two dates in one field: a start, an end and one button. Its value is the pair, [\"2026-11-02\", \"2026-11-09\"], with null for a date still missing. In the calendar the first pick starts a range, the days up to the pointer or the focus preview it, and the second pick ends it, whichever of the two days comes first. The dates in the field change on that second pick, so Escape or a press outside leaves them as they were. The calendar shows two months; calendar={{ numberOfMonths: 1 }} shows one.",
        example: "date-picker-date-range",
      },
      {
        id: "range-form",
        title: "A range in a form",
        text: "startName and endName submit each date under its own name. The field is invalid, with the reason in the [Field](/docs/components/field)'s FieldError, when the end is before the start, when one date is there without the other, and when a day between them is one unavailable refuses. min, max and required hold for both dates. minDays and maxDays set how short and how long a range may be, counting both ends, so one night is 2 days; after the first pick, the calendar greys out the days that cannot end the range.",
        example: "date-picker-date-range-form",
      },
      {
        id: "presets",
        title: "Presets and a clear button",
        text: "presets lists dates to pick by name beside the months: each has a label and a value, a pair for a range and one date for DatePicker. Your code says which ones there are and works out their dates. Picking one writes the value and closes the calendar. The calendar marks the one that matches the field and turns off one whose dates min, max, unavailable, minDays or maxDays refuse. clearable adds a cross to the field while it holds a date: it empties the value and puts focus on the first part. Both work on DatePicker and DateRangePicker.",
        example: "date-picker-presets",
      },
      {
        id: "form",
        title: "In a form",
        text: "name submits the ISO date, required needs one, and a date typed halfway stops the form, as in Date Input. A form reset brings back defaultValue.",
        example: "date-picker-form",
      },
      {
        id: "controlled",
        title: "Controlled",
        text: "value with onValueChange controls the date; eventDetails.reason says how it changed (input-change for typing, item-press for a picked day) and eventDetails.cancel() refuses it, which also keeps the calendar open. open with onOpenChange controls the calendar, and closeOnSelect={false} keeps it open after a pick.",
        example: "date-picker-controlled",
      },
      {
        id: "states",
        title: "Invalid, read-only, disabled",
        text: "A read-only field keeps its date and opens no calendar. A disabled one leaves the Tab order whole, its button included, so say why below it in a FieldDescription.",
        example: "date-picker-states",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "The field takes a language tag in locale and writes the date the way that language does; the calendar takes its month and day names from calendar={{ locale }}, a react-day-picker locale. Wrap the app in Base UI's DirectionProvider so the calendar's arrow keys follow the page.",
        example: "date-picker-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "DatePicker and DateRangePicker are one part each, from the same file. DatePicker takes every prop of [Date Input](/docs/components/date-input#api) (value, granularity, min, max, unavailable, locale, size, shape, name, required and the rest), and these of its own.",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["defaultOpen · open", "`boolean`", "On DatePicker: whether the calendar shows. open with onOpenChange controls it."],
            ["onOpenChange", "`(open) => void`", "On DatePicker: runs when the calendar opens or closes."],
            ["closeOnSelect", "`boolean`", "On DatePicker: whether picking a day closes the calendar. `true` by default."],
            ["calendar", "`CalendarProps`", "On DatePicker: props for the Calendar inside, such as locale, captionLayout, showOutsideDays, startMonth and endMonth."],
            ["clearable", "`boolean`", "On DatePicker and DateRangePicker: shows a button in the field that empties it, while it holds a date."],
            ["presets", "`{ label, value }[]`", "On DatePicker and DateRangePicker: dates to pick by name, listed beside the month. value is an ISO date, or a pair of them for a range."],
            ["messages", "`{ open, clear, presets, incomplete, unavailable, empty }`", "On DatePicker: its words, to translate. open names the button and the calendar's dialog (\"Choose a date\"), clear the cross, presets the list of presets."],
            ["value · defaultValue", "`[string | null, string | null]`", "On DateRangePicker: the start and the end as ISO dates. `null` stands for a missing one."],
            ["onValueChange", "`(value, eventDetails) => void`", "On DateRangePicker: runs with the pair when either date changes, typed or picked."],
            ["startName · endName", "`string`", "On DateRangePicker: the names the two dates submit under."],
            ["minDays · maxDays", "`number`", "On DateRangePicker: the fewest and the most days a range may hold, counting both ends. A range outside them is invalid."],
            ["closeOnSelect", "`boolean`", "On DateRangePicker: whether the second pick closes the calendar. `true` by default."],
            ["calendar", "`CalendarProps`", "On DateRangePicker: props for the Calendar inside. numberOfMonths is 2 by default."],
            ["messages", "`{ open, clear, presets, start, end, order, both, tooShort, tooLong, incomplete, unavailable, empty }`", "On DateRangePicker: its words, to translate. start and end name each date for a screen reader; order, both, tooShort and tooLong are the errors of a pair."],
            ["error", "`string`", "On DateRangePicker and DatePicker: a problem your code found, such as nights already taken. The field is invalid while it is set, with this as its error."],
            ["min · max · unavailable · locale · required · disabled · readOnly · size · shape", "", "On DateRangePicker: as on DatePicker, for both dates. It has no granularity: a range holds days."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The field is a Date Input: a group of spinbuttons named by its label. The button opens a dialog that holds the calendar's grid.",
        points: [
          "The button says what it does and which date it is for: \"Choose a date, Start date\". The dialog carries the same name.",
          "Focus moves into the calendar when it opens: onto the picked day, or today. Escape, a pick or a press outside closes it, and focus returns to the button.",
          "A click on the button keeps focus in the field until the calendar takes it, so the outline does not jump.",
          "Days the field would refuse are disabled in the calendar too, so a pick can never be invalid.",
          "In a range every part says its date too: \"month, Start date\", \"month, End date\". The two dates are one group with one name, one description and one error.",
          "The clear button says which field it empties (\"Clear, Period\") and hides while there is nothing to clear, keeping its room so the field does not change width. The presets are a named group of buttons before the calendar in the Tab order; the one in use has aria-pressed.",
          "Known gap: a range holds days without a time. VoiceOver, NVDA and a real phone are still owed.",
        ],
      },
    ],
  },
  "date-input": {
    demo: "date-input-demo",
    usage: {
      when: "A date typed one part at a time, for dates people know by heart: a birthday, a booking, a deadline. Each part is its own small field, in the order the locale writes it. To pick a day by looking at a month, use a [Calendar](/docs/components/calendar); for any other text, an [Input](/docs/components/input).",
      code: "import { DateInput } from \"@/components/ui/date-input\"\nimport { Field, FieldLabel } from \"@/components/ui/field\"\n\n<Field>\n  <FieldLabel>Start date</FieldLabel>\n  <DateInput name=\"start\" />\n</Field>",
    },
    keyboard: [
      ["0 to 9", "Fills the part, then moves to the next one."],
      ["Arrow Up · Arrow Down", "Steps the part by one and wraps around. An empty part starts at today."],
      ["Page Up · Page Down", "A bigger step: a year by 5, a month by 3, a day by 7, minutes by 15."],
      ["Home · End", "The part's first or last value."],
      ["Arrow Left · Arrow Right", "The part before or after (they swap in a locale written right to left)."],
      ["/ . - : Space", "Moves to the next part."],
      ["Backspace", "Removes the last digit, then empties the part, then moves back."],
      ["Delete", "Empties the part."],
      ["A · P", "AM or PM, on a 12-hour clock."],
      ["Enter", "Submits the form with what you typed."],
      ["Tab · Shift+Tab", "Through the parts, then out of the field."],
    ],
    sections: [
      {
        id: "value",
        title: "The value",
        text: "The value is the string a native date input submits: \"2026-11-02\", and \"2026-11-02T14:30\" with a time. It stays null until every part holds something, so your code only ever sees whole dates. A digit that cannot start a longer number moves on at once (4 for a month), a day past the end of its month moves back to the last day, and a whole date pasted into any part fills them all, written as 2026-11-02 or the locale's way.",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "The four heights of [Button](/docs/components/button) and Input, 28 · 32 · 36 · 40, and shape=\"pill\". The field is as wide as its date, and nothing in it moves while you type; className=\"w-full\" stretches it across a form.",
        example: "date-input-sizes",
      },
      {
        id: "time",
        title: "Date and time",
        text: "granularity adds the time down to \"hour\", \"minute\" or \"second\", and the value becomes \"2026-11-02T14:30\". The locale picks a 12 or 24 hour clock; hourCycle sets it yourself. On a 12-hour clock, typing A or P switches AM and PM.",
        example: "date-input-time",
      },
      {
        id: "locale",
        title: "Locale",
        text: "The order of the parts, the separators and the letters of an empty part (mm/dd/yyyy, TT.MM.JJJJ) come from locale, or from the page's lang when you leave it out. The digits are always 0 to 9 and the calendar is always Gregorian, so the value means the same date everywhere. The server cannot read the page's language, so the first paint is English: pass locale when that matters.",
        example: "date-input-locale",
      },
      {
        id: "min-max",
        title: "Min and max",
        text: "min and max take ISO dates. A date outside them is out of range for the browser and for the [Field](/docs/components/field) around it, which shows the browser's own message in a FieldError. With validationMode=\"onBlur\" the check runs when focus leaves the field. A max that is a date alone takes any time that day.",
        example: "date-input-range",
      },
      {
        id: "unavailable",
        title: "Unavailable dates",
        text: "unavailable is a function that gets a date as \"2026-11-02\" and returns true when it cannot be chosen: weekends here. Such a date is invalid with the message \"This date isn't available.\"; messages translates it.",
        example: "date-input-unavailable",
      },
      {
        id: "form",
        title: "In a form",
        text: "name submits the ISO date through a hidden input; an empty date submits an empty string. required needs a date before the form submits, and a date typed halfway stops the form too, with \"Enter a valid date.\". Enter in any part submits the form, and a form reset brings back defaultValue.",
        example: "date-input-form",
      },
      {
        id: "controlled",
        title: "Controlled",
        text: "Pass value and update it in onValueChange. It runs with each whole date and with null once you erase a part; eventDetails.reason says why (input-change, keyboard, input-paste) and eventDetails.cancel() keeps the date. A date typed halfway already reads null, so setting value to null while someone types leaves their digits in place.",
        example: "date-input-controlled",
      },
      {
        id: "states",
        title: "Invalid, read-only, disabled",
        text: "aria-invalid, or an invalid Field, turns the ring red; pair it with a FieldError, since red alone says nothing. readOnly keeps the date focusable and submitted but unchangeable. A disabled field leaves the Tab order and the form, so say why below it in a FieldDescription, where a keyboard user can still read it.",
        example: "date-input-states",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "A date keeps its locale's order on a page of either direction: an Arabic date starts on the right with the day, and an English date inside an Arabic page still reads month, day, year from the left. Arrow Left and Arrow Right follow what is on screen.",
        example: "date-input-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "DateInput is one part: a group that draws its own fields. It also takes className, which styles the surface, and the props of a div.",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["defaultValue · value", "`string` · `null`", "On DateInput: an ISO date, with a time when granularity asks for one. value with onValueChange controls it."],
            ["onValueChange", "`(value, eventDetails) => void`", "On DateInput: runs with each whole date and with null once you erase a part. eventDetails has reason and cancel()."],
            ["granularity", "`day` · `hour` · `minute` · `second`", "On DateInput: the smallest unit shown. `day` by default."],
            ["hourCycle", "`12` · `24`", "On DateInput: the clock for the time. The locale's by default."],
            ["min · max", "`string`", "On DateInput: the earliest and latest date, as ISO dates."],
            ["unavailable", "`(date: string) => boolean`", "On DateInput: returns true for a date that cannot be chosen."],
            ["locale", "`string`", "On DateInput: the language whose order and separators it shows. The page's lang by default."],
            ["size · shape", "`xs` · `sm` · `default` · `lg`, `default` · `pill`", "On DateInput: the heights and the pill shape of Input."],
            ["disabled · readOnly · required", "`boolean`", "On DateInput: disabled leaves the Tab order and the form; readOnly keeps focus and the value; required needs a date."],
            ["name · form", "`string`", "On DateInput: the name the date submits under, and the id of a form elsewhere on the page."],
            ["messages", "`{ incomplete, unavailable, empty }`", "On DateInput: its words, to translate: the two errors and what a screen reader says for an empty part."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The field is a group named by its FieldLabel or aria-label, and each part is a spinbutton, the WAI-ARIA role for a number you can step.",
        points: [
          "A screen reader hears each part's name in the locale (\"month\", \"day\", \"year\"), its value and its range. It reads a month with its name (\"11, November\") and an empty part as \"Empty\", and it skips the slashes between parts.",
          "Each part is a Tab stop, as in a native date field. The part you type in wears a tint, and the whole field wears the focus outline of Input.",
          "The parts are real inputs with a numeric keyboard on phones. Digits from an East Asian input method fill a part too.",
          "A screen reader reads a FieldDescription and a FieldError with the group. In development the console warns when nothing names the field.",
          "In Windows High Contrast the field keeps a border and the part you type in takes the system's selection colors.",
          "Known gap: checked with automated tests and a simulated screen reader; VoiceOver, NVDA and a real phone are still owed.",
        ],
      },
    ],
  },
  slider: {
    demo: "slider-demo",
    usage: {
      when: "A value picked by dragging along a line, where the exact number matters less than the feel: volume, a price range, opacity. For an exact number, an [Input](/docs/components/input) of type number is quicker; to show how much of a task is done, a [Progress](/docs/components/progress) bar.",
      code: "import { Slider, SliderLabel, SliderValue } from \"@/components/ui/slider\"\n\n<Slider defaultValue={[40]}>\n  <SliderLabel>Volume</SliderLabel>\n  <SliderValue />\n</Slider>",
    },
    composition: "Slider\n├── SliderLabel\n└── SliderValue",
    keyboard: [
      ["Arrow Right · Arrow Up", "Raises the value by a step (Arrow Left and Right swap right to left)."],
      ["Arrow Left · Arrow Down", "Lowers it by a step."],
      ["Page Up · Page Down", "Ten steps."],
      ["Home · End", "The minimum or maximum."],
    ],
    sections: [
      {
        id: "range",
        title: "A range",
        text: "Two values give two thumbs, for a range such as a price. Name each thumb with getAriaLabel (\"Minimum price\", \"Maximum price\"); format writes the numbers your way, in SliderValue and on the marks.",
        example: "slider-range",
      },
      {
        id: "marks",
        title: "Steps and marks",
        text: "step makes the thumb snap to whole steps. marks draws a tick and its number under the track for each value you list; keep them few, a handful of named stops rather than every step.",
        example: "slider-marks",
      },
      {
        id: "mark-labels",
        title: "Words on the marks",
        text: "A mark can be { value, label } with your own words, or label: null for a tick alone. Give getAriaValueText the same words, so a screen reader hears \"Medium\" and not \"1\".",
        example: "slider-mark-labels",
      },
      {
        id: "progress",
        title: "With a progress bar",
        text: "A Slider sets a value and a [Progress](/docs/components/progress) shows one; they share the track and the fill, so side by side they read as a pair. Here the slider is controlled: value and onValueChange.",
        example: "slider-progress",
      },
      {
        id: "field",
        title: "In a form",
        text: "Inside a [Field](/docs/components/field), a FieldLabel put inside the Slider names it and shares the line with SliderValue; name submits the value with the form. Tab skips a disabled slider, so nobody could ever read a tooltip on it: put the reason in a FieldDescription. When SliderValue writes a unit (\"30 min\"), give getAriaValueText the same words. A Field that fails validation rings the thumb in red; FieldError says why.",
        example: "slider-field",
      },
      {
        id: "vertical",
        title: "Vertical",
        text: "orientation=\"vertical\" stands the track up; it fills the height you give it (160px at least). Only a horizontal slider draws marks.",
        example: "slider-vertical",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the track fills from the right. Wrap the app in Base UI's DirectionProvider with direction=\"rtl\" as well, so the arrow keys follow: ArrowLeft then raises the value. locale writes the digits the page's way.",
        example: "slider-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Slider takes the props of [Base UI's Slider](https://base-ui.com/react/components/slider); SliderLabel and SliderValue take className and the props of their element.",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["defaultValue · value", "`number` · `number[]`", "On Slider: one value for one thumb, two for a range. value with onValueChange controls it."],
            ["onValueChange · onValueCommitted", "`(value) => void`", "On Slider: while the thumb moves, and once when it is let go."],
            ["min · max · step", "`number`", "On Slider: the range (0 to 100) and the step (1). Shift with an arrow key moves ten steps (largeStep)."],
            ["marks", "`(number | { value, label })[]`", "On Slider: ticks with numbers under the track. A number is written with format; label: null draws the tick alone."],
            ["format · locale", "`Intl.NumberFormatOptions` · `string`", "On Slider: how the numbers are written, in SliderValue, the marks and what a screen reader hears. The browser's language by default, written the US way until the page has loaded; a translated site passes its own, so the numbers never change after load."],
            ["aria-label · getAriaLabel", "`string` · `(index) => string`", "On Slider: the thumb's name without a SliderLabel or FieldLabel; getAriaLabel names each thumb of a range."],
            ["getAriaValueText", "`(formatted, value, index) => string`", "On Slider: what a screen reader hears for a thumb's value."],
            ["orientation", "`horizontal` · `vertical`", "On Slider: `horizontal` by default."],
            ["disabled · name", "`boolean` · `string`", "On Slider: a disabled slider cannot be moved or focused; name submits the value with a form."],
            ["SliderLabel", "`div`", "The name, linked to every thumb."],
            ["SliderValue", "`output`", "The value as text at the end of the label's line, always in sight; \"20 – 70\" for a range, a function child writes your own."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Each thumb is a native range input inside, from Base UI: a screen reader hears its name, value, minimum and maximum, and the keys work as on any slider.",
        points: [
          "Arrow keys move one step, Shift with an arrow ten, Page Up and Page Down ten, Home and End go to the ends. In a range, each thumb is its own Tab stop.",
          "SliderLabel or a FieldLabel names every thumb; without one pass aria-label, and getAriaLabel for a range. In development the console warns when a thumb has no name.",
          "SliderValue is an output linked to the thumbs and does not announce itself while the thumb moves; the value a screen reader hears comes from the thumb. The marks are for the eye only. When a number alone means little, getAriaValueText says it in words.",
          "The thumb draws the focus outline, and its 20px knob has a 28px area to aim at. In Windows High Contrast the track, the fill and the knob keep their own outlines.",
          "A disabled slider is a disabled input: Tab skips it and the form leaves its value out. Say why next to it, in a FieldDescription.",
        ],
      },
    ],
  },
  toast: {
    demo: "toast-demo",
    composition: "Toaster  (once, at the root: it renders every toast)\n└── ToastViewport\n    └── Toast\n        └── ToastContent\n            ├── ToastTitle\n            ├── ToastDescription\n            ├── ToastAction\n            └── ToastClose",
    usage: {
      when: "A short message that passes by itself after something happened: Saved, Copied, Upload failed. For a message that must stay, use an [Alert](/docs/components/alert); for a question, an [Alert Dialog](/docs/components/alert-dialog).",
      code: "import { Toaster, toast } from \"@/components/ui/toast\"\n\n<Toaster />  // once, at the root\n\ntoast.add({ title: \"Saved\", type: \"success\" })",
    },
    keyboard: [
      ["F6", "Moves focus into the toasts region and back."],
      ["Tab", "Moves through a toast's action and close buttons."],
      ["Escape", "Closes the focused toast."],
    ],
    sections: [
      {
        id: "setup",
        title: "Setup",
        text: "Put one Toaster in the root layout. It draws every toast, so it is there once for the whole app. Then call toast.add from anywhere: a click handler, a form action, code outside React.",
        code: [
          'import { Toaster } from "@/components/ui/toast"\n\nexport default function RootLayout({ children }) {\n  return (\n    <html lang="en">\n      <body>\n        {children}\n        <Toaster />\n      </body>\n    </html>\n  )\n}',
          'import { toast } from "@/components/ui/toast"\n\ntoast.add({\n  title: "Event created",\n  description: "Sunday, December 3 at 9:00 AM",\n})',
        ],
      },
      {
        id: "types",
        title: "Status",
        text: "type adds an icon before the text: success, info, warning or error, each in its own color. The toast itself stays neutral. Write the title so it says what happened without the icon.",
        example: "toast-types",
      },
      {
        id: "action",
        title: "With an action",
        text: "actionProps adds one button, most often Undo. toast.add returns the toast's id, so the button can close it. A toast with a button stays ten seconds instead of five, so there is time to reach it. Keep it to one action; a choice between two belongs in a [Dialog](/docs/components/dialog).",
        example: "toast-demo",
      },
      {
        id: "promise",
        title: "Promise",
        text: "toast.promise takes a promise and shows one toast for it: a spinner while it runs, then the success or the error in the same place. A toast that is loading does not leave by itself; it stays until the work ends or someone closes it.",
        example: "toast-promise",
      },
      {
        id: "stay",
        title: "Duration",
        text: "A toast leaves after five seconds, or ten when it has a button. timeout sets another time for one toast, and 0 keeps it until someone closes it. Use that for a message a person has to act on; anything they must not miss belongs on the page or in a dialog.",
        example: "toast-stay",
      },
      {
        id: "once",
        title: "One toast, not five",
        text: "Give a toast an id and adding it again updates the one on screen and restarts its timer, so five quick clicks on Copy show one toast.",
        example: "toast-once",
      },
      {
        id: "several",
        title: "Several at once",
        text: "New toasts stack in front of older ones, which peek out behind. Moving the pointer onto the stack, or focusing it, opens it into a list. At most three show: when a fourth arrives the oldest hides, and comes back when there is room. Every timer waits while the pointer or focus is on the toasts.",
      },
      {
        id: "position",
        title: "Position",
        text: "Toasts sit at the bottom, at the end of the screen: the right in a left-to-right page, the left in a right-to-left one. position on Toaster moves them. On a phone they take the full width at the bottom or the top.",
        example: "toast-position",
      },
      {
        id: "api",
        title: "API",
        text: "Toaster draws the toasts; toast creates them. The file also exports the parts (Toast, ToastContent, ToastTitle, ToastDescription, ToastAction, ToastClose, ToastViewport) for a list you build yourself.",
        table: {
          head: ["Name", "Type", "What it does"],
          rows: [
            ["position", "`bottom-end` · `bottom-start` · `bottom-center` · `top-end` · `top-start` · `top-center`", "On Toaster: where the toasts sit. `bottom-end` by default."],
            ["timeout", "`number`", "On Toaster: milliseconds before a toast leaves. 5000 by default; 0 keeps them."],
            ["actionTimeout", "`number`", "On Toaster: milliseconds a toast with a button stays. 10000 by default."],
            ["limit", "`number`", "On Toaster: how many show at once. 3 by default."],
            ["closeLabel", "`string`", "On Toaster: what a screen reader hears on the close button. \"Close\"."],
            ["label", "`string`", "On Toaster: the name of the region that holds the toasts. \"Notifications\"."],
            ["toastManager", "manager", "On Toaster: a manager from `createToastManager()` instead of the shared `toast`."],
            ["toast.add", "`(options) => id`", "Shows a toast. Options: `title`, `description`, `type`, `timeout`, `priority`, `actionProps`, `id`, `onClose`, `onRemove`."],
            ["toast.close", "`(id?) => void`", "Closes one toast, or all of them without an id."],
            ["toast.update", "`(id, options) => void`", "Changes a toast that is on screen."],
            ["toast.promise", "`(promise, { loading, success, error })`", "One toast that follows the promise. Each state is a text or the options of `toast.add`; `success` and `error` can be functions of the result."],
            ["type", "`success` · `info` · `warning` · `error` · `loading`", "The status icon."],
            ["priority", "`low` · `high`", "`high` interrupts a screen reader. For errors that need attention now."],
            ["useToastManager", "hook", "Inside a Toaster: the same methods and the list of `toasts`."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A screen reader reads a toast aloud when it appears, and it never takes focus, so it does not interrupt what someone is doing.",
        points: [
          "A screen reader announces it politely, after it finishes its sentence. priority: \"high\" interrupts; keep it for errors that need attention now.",
          "F6 moves focus to the toasts from anywhere on the page, and Tab then walks through them and their buttons. Escape closes the toast that has focus.",
          "The timer waits while the pointer or keyboard focus is on a toast, and while the window is in the background.",
          "Every toast has a close button named \"Close\", and the toasts sit in a region named \"Notifications\"; closeLabel and label translate them. On a touch screen a swipe toward the edge closes a toast too.",
          "The status icon is decoration. The title has to say what happened: \"Could not send the invite\", not \"Error\".",
          "A toast with a button stays ten seconds, since five is short to read it and reach the button with a keyboard or a screen magnifier. Even so, never put the only copy of something important in a toast, and give an action a second way in (Undo also in a menu, the error also beside the field).",
          "Do not use a toast for a form's validation errors: they belong beside the fields.",
        ],
      },
    ],
  },
  avatar: {
    demo: "avatar-group",
    usage: {
      when: "A person or a team in a small picture: their photo when it loads, their initials when it doesn't, and a status dot. Beside a printed name it only helps the eye find it. For a status in words, use a [Badge](/docs/components/badge).",
      code: "import { Avatar, AvatarFallback, AvatarImage } from \"@/components/ui/avatar\"\n\n<Avatar name=\"Ada Lovelace\">\n  <AvatarImage src=\"/ada.jpg\" />\n  <AvatarFallback />\n</Avatar>",
    },
    composition: "Avatar\n├── AvatarImage\n├── AvatarFallback\n└── AvatarBadge\nAvatarGroup\n├── Avatar …\n└── AvatarGroupCount",
    sections: [
      {
        id: "sizes",
        title: "Sizes and shape",
        text: "Five sizes, 24 · 32 · 40 · 48 · 64, and shape=\"square\". name gives the initials and the accessible name.",
        example: "avatar-sizes",
      },
      { id: "fallback", title: "Fallback", text: "A photo that fails to load ends in initials, from the name or your own text.", example: "avatar-fallback" },
      {
        id: "status",
        title: "Status",
        text: "A screen reader reads AvatarBadge's label with the name, \"Ada Lovelace (Online)\", so the color is never the only signal.",
        example: "avatar-status",
      },
      { id: "notification", title: "Notification", text: "position=\"top\" puts the dot at the top corner, for unread activity.", example: "avatar-notification" },
      { id: "photo", title: "A real photo", text: "A notification at the top and presence at the bottom, on a photo.", example: "avatar-photo" },
      {
        id: "in-a-list",
        title: "In a list",
        text: "When the name shows beside it, hide the avatar from assistive technology (aria-hidden). On a [Card](/docs/components/card) or another surface with its own fill, set --avatar-cutout.",
        example: "avatar-list",
      },
      {
        id: "api",
        title: "API",
        text: "Our additions on top of [Base UI's Avatar](https://base-ui.com/react/components/avatar).",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["size", "`Avatar`", "`sm` · `default` · `lg` · `xl` · `2xl` (24 · 32 · 40 · 48 · 64)", "`default`"],
            ["shape", "`Avatar`", "`circle` (people) · `square` (teams, apps)", "`circle`"],
            ["name", "`Avatar`", "the person's name: the initials and the photo's alt text", "—"],
            ["tone", "`AvatarBadge`", "`success` · `warning` · `destructive` · `neutral`", "—"],
            ["label", "`AvatarBadge`", "the status in words, read with the name (\"Online\")", "—"],
            ["position", "`AvatarBadge`", "`bottom` (presence) · `top` (a notification)", "`bottom`"],
            ["label", "`AvatarGroupCount`", "the count in words (\"3 more people\")", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The photo's alt text is the name, and the initials stand in for it until the photo loads.",
        points: [
          "Beside a printed name, pass alt=\"\" on AvatarImage so a screen reader does not say the name twice.",
          "A status is never only a color: a screen reader reads AvatarBadge's label with the name (\"Ada Lovelace, Online\").",
          "AvatarGroupCount says the number in words, not just \"+3\".",
        ],
      },
    ],
  },
  calendar: {
    demo: "calendar-demo",
    usage: {
      when: "Shows a month to pick a date, several dates or a range. In a form, pair it with a [Popover](/docs/components/popover) as a [date picker](#date-picker); for a date someone already knows (a birthday), a typed field is quicker.",
      code: "import { Calendar } from \"@/components/ui/calendar\"\n\nconst [date, setDate] = React.useState<Date>()\n\n<Calendar mode=\"single\" selected={date} onSelect={setDate} />",
    },
    keyboard: [
      ["Arrow keys", "Move by a day, or a week up and down."],
      ["Page Up · Page Down", "Previous or next month; with Shift, a year."],
      ["Home · End", "The start or end of the week."],
      ["Enter · Space", "Picks the focused day."],
    ],
    sections: [
      {
        id: "range",
        title: "A range",
        text: "mode=\"range\" picks a start and an end: the first click starts the range, the second ends it. The days between sit on a gray band that breaks at the end of each week. numberOfMonths shows months side by side from md, stacked on a phone.",
        example: "calendar-range",
      },
      {
        id: "disabled",
        title: "Disabled days",
        text: "disabled takes dates and rules: { before: date }, { after: date }, { dayOfWeek: [0, 6] } or a function. Those days fade and take no clicks, and the arrow keys skip them. startMonth and endMonth stop the arrows at the months you allow.",
        example: "calendar-disabled",
      },
      {
        id: "outside-days",
        title: "Days of the months around",
        text: "By default a month shows only its own days. showOutsideDays fills the first and last rows with the days around it in muted text, and fixedWeeks keeps six rows, so the calendar never changes height between months.",
        example: "calendar-outside-days",
      },
      {
        id: "dropdown",
        title: "Jump to a month and year",
        text: "captionLayout=\"dropdown\" turns the month's name into a month list and a year list, for a date far away such as a date of birth. startMonth and endMonth set the years listed. dropdown-months and dropdown-years keep only one of the two.",
        example: "calendar-dropdown",
      },
      {
        id: "week-numbers",
        title: "Week numbers",
        text: "showWeekNumber puts each week's number at the start of its row, for planning by week. The number follows the locale's rule for the first week of the year.",
        example: "calendar-week-numbers",
      },
      {
        id: "card",
        title: "In a card",
        text: "The calendar has no fill of its own, so it sits on whatever surface holds it. Inside a [Card](/docs/components/card) drop its padding with className=\"p-0\".",
        example: "calendar-card",
      },
      {
        id: "date-picker",
        title: "Date picker",
        text: "For a date people type or pick, use [Date Picker](/docs/components/date-picker): a [Date Input](/docs/components/date-input) with a button that opens this Calendar in a [Popover](/docs/components/popover). It keeps the field, the calendar and the form value as one date.",
      },
      {
        id: "today",
        title: "Starting on today",
        text: "The server draws the page on its own day, and a visitor may open it on another, so state that starts on new Date() gives HTML that differs from what the browser draws, and React has to rebuild the page. useToday returns today once the page has hydrated, and null on the server and before that. Leave the day out until it arrives, as the demo does: selected={picked ? picked.date : today ?? undefined}.",
        example: "calendar-demo",
      },
      {
        id: "rtl",
        title: "Right to left and other languages",
        text: "locale (from react-day-picker/locale) writes the month and weekdays in a language and starts the week on its day. In a right-to-left app the Calendar reads Base UI's DirectionProvider: the week runs from the right, the arrows turn round and ArrowLeft moves to the next day.",
        example: "calendar-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Calendar takes every prop of react-day-picker's DayPicker; the ones used most:",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["mode", "`single` · `multiple` · `range`", "How days are picked. Without a mode the calendar only shows dates."],
            ["selected · onSelect", "`Date` · `Date[]` · `DateRange`", "The picked day, days or range, and what to do when it changes."],
            ["disabled", "`Matcher | Matcher[]`", "Days nobody can pick: dates, { before }, { after }, { dayOfWeek } or a function."],
            ["defaultMonth · month · onMonthChange", "`Date`", "The month shown first, or the shown month controlled."],
            ["startMonth · endMonth", "`Date`", "The first and last month the arrows reach."],
            ["numberOfMonths", "`number`", "Months shown side by side (stacked below md)."],
            ["showOutsideDays · fixedWeeks", "`boolean`", "The days of the months around in muted text (off by default); six rows in every month."],
            ["locale · weekStartsOn", "`Locale` · `0–6`", "The language of the month and weekdays, and the first day of the week."],
            ["captionLayout", "`label` · `dropdown` · `dropdown-months` · `dropdown-years`", "The month's name, or dropdowns to jump to a month and year (or only one of them); give startMonth and endMonth to set the years listed."],
            ["buttonVariant", "Button's `variant`", "The Button variant of the arrows; `ghost` by default."],
            ["useToday()", "`Date | null`", "Today in the browser at midnight; null on the server and while the page hydrates."],
            ["className", "`string`", "A day is 32px (`--cell-size`); `[--cell-size:--spacing(9)]` makes it 36, the default control height, for a calendar on its own on a touch screen."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The month is a grid named by its month and year; each day is a button whose name is the full date, with \"Today\" and \"selected\" when they apply.",
        points: [
          "Tab reaches the arrows and then one day; the arrow keys move between days, Page Up and Page Down by month (with Shift by year), Home and End to the week's ends. Enter or Space picks.",
          "A screen reader hears the new month: its name is a polite live region.",
          "An arrow with no month left fades but keeps its place in the Tab order, so focus is never lost.",
          "Today and the picked day differ by more than color: today keeps the text color on a gray fill, the picked day inverts it, and a screen reader hears both. In Windows High Contrast the picked days take the system highlight and today a frame.",
        ],
      },
    ],
  },
  card: {
    demo: "card-demo",
    usage: {
      when: "Groups one thing's content in a box: a summary, a form, a list. Not for every section of a page; a heading and space usually do. For sections that open and close, use an [Accordion](/docs/components/accordion).",
      code: "import { Card, CardContent, CardDescription, CardHeader, CardTitle } from \"@/components/ui/card\"\n\n<Card>\n  <CardHeader>\n    <CardTitle>Storage</CardTitle>\n    <CardDescription>18.4 GB of 50 GB used.</CardDescription>\n  </CardHeader>\n  <CardContent>…</CardContent>\n</Card>",
    },
    composition: "Card\n├── CardHeader\n│   ├── CardTitle\n│   ├── CardDescription\n│   └── CardAction\n├── CardContent\n└── CardFooter",
    sections: [
      { id: "small", title: "Small", text: "size=\"sm\": a smaller title and buttons, the same spacing.", example: "card-small" },
      { id: "image", title: "Image", text: "An image placed first drops the top padding and takes the card's corners.", example: "card-image" },
      { id: "image-last", title: "Image last", text: "An image placed last drops the bottom padding and takes the bottom corners.", example: "card-image-end" },
      { id: "footer", title: "Footer", text: "Footer actions sit at the end: the secondary [Button](/docs/components/button) first, the primary last.", example: "card-footer" },
      { id: "divider", title: "Divider", text: "A line under the header or above the footer is opt-in: className=\"border-b\" or \"border-t\".", example: "card-divider" },
      {
        id: "api",
        title: "API",
        text: "Every part is a div with its data-slot; Card has one prop.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["size", "`Card`", "`default` · `sm` (tighter spacing, smaller title)", "`default`"],
            ["render", "`CardTitle`", "the heading element: `<CardTitle render={<h3 />}>` to fit the page's outline", "a div"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A card is a box, not a landmark.",
        points: [
          "Give CardTitle the right heading level with render (`<h2 />`, `<h3 />`) so the card appears in the page's outline.",
          "A whole card that is a link needs one link with the title as its text; the rest of the card is not a second link.",
        ],
      },
    ],
  },
  input: {
    demo: "input-addons",
    usage: {
      when: "One line of text: a name, an email, a password, a search, a number, a file. For several lines use a [Textarea](/docs/components/textarea); for a field with buttons and text inside, an [Input Group](/docs/components/input-group).",
      code: "import { Input } from \"@/components/ui/input\"\n\n<Input type=\"email\" placeholder=\"you@example.com\" aria-label=\"Email\" />",
    },
    keyboard: [
      ["Tab", "Moves to the field, then to its buttons."],
      ["Escape", "In a SearchInput, clears the text."],
    ],
    sections: [
      { id: "sizes", title: "Sizes", text: "The same four heights as [Button](/docs/components/button), so a field and a button line up.", example: "input-sizes" },
      { id: "pill", title: "Pill", text: "shape=\"pill\", the same as the pill Button, with more padding beside text, so it clears the curve. An icon or a button at an end keeps its place: as far from the end as from the top and bottom.", example: "input-pill" },
      {
        id: "states",
        title: "States",
        text: "Rest, filled, invalid, disabled and read-only. Pair an invalid field with [FieldError](/docs/components/field): red is never the only signal.",
        example: "input-states",
      },
      {
        id: "web-form",
        title: "Web form fields",
        text: "The fields a sign-up or checkout form needs, with labels, hints, units and inline actions.",
        example: "input-form",
      },
      {
        id: "file",
        title: "File input",
        text: "Our own translatable text over the native input: pick, drop a file on it, or remove it. Text, sizes, shape and right to left are props.",
        example: "input-file",
      },
      {
        id: "api",
        title: "API",
        text: "Input is [Base UI's Input](https://base-ui.com/react/components/input); PasswordInput, SearchInput and FileInput are ours.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["size", "`Input` · `PasswordInput` · `SearchInput` · `FileInput`", "`xs` · `sm` · `default` · `lg`", "`default`"],
            ["shape", "`Input` · `PasswordInput` · `SearchInput` · `FileInput`", "`default` · `pill`", "`default`"],
            ["leading · trailing", "`Input`", "an icon or unit inside the field", "—"],
            ["toggleLabel", "`PasswordInput`", "the show/hide button's name", "`\"Show password\"`"],
            ["onValueChange", "`SearchInput`", "`(value) => void`, also on clear", "—"],
            ["clearLabel", "`SearchInput` · `FileInput`", "the clear button's name", "`\"Clear search\"` on SearchInput"],
            ["value · onValueChange", "`FileInput`", "`File[]`; pick or drag files in", "—"],
            ["buttonLabel · placeholder", "`FileInput`", "the button's text and the empty text", "placeholder `\"No file chosen\"`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A native input, named by a FieldLabel or an aria-label.",
        points: [
          "Text is 16px on phones, so iOS does not zoom the page on focus.",
          "Disabled is native disabled: the reason goes in a FieldDescription.",
          "aria-invalid draws the error ring; inside a Field, FieldError says why.",
          "The show-password and clear buttons have names and keep focus in the field.",
          "Screen readers say the text beside the field (a unit like kg, a prefix like https://) after its value: \"Weight, 72, kg\".",
        ],
      },
    ],
  },
  "input-group": {
    demo: "input-form",
    usage: {
      when: "A text field with icons, text or buttons inside the same shape: a URL prefix, a copy button, a search icon. For one icon or unit, [Input](/docs/components/input)'s leading and trailing are enough.",
      code: "import { InputGroup, InputGroupAddon, InputGroupInput } from \"@/components/ui/input-group\"\n\n<InputGroup>\n  <InputGroupInput placeholder=\"Search\" aria-label=\"Search\" />\n  <InputGroupAddon><SearchIcon /></InputGroupAddon>\n</InputGroup>",
    },
    composition: "InputGroup\n├── InputGroupInput\n└── InputGroupAddon\n    ├── InputGroupText\n    └── InputGroupButton",
    keyboard: [
      ["Tab", "Moves to the input, then to each button in the group."],
    ],
    sections: [
      {
        id: "addons",
        title: "Text, icons and buttons",
        text: "InputGroupAddon holds an icon, InputGroupText or an InputGroupButton, at the start or (align=\"inline-end\") at the end.",
        example: "input-group-addons",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "Four sizes, as [Button](/docs/components/button): 28 · 32 · 36 · 40, and shape=\"pill\".",
        example: "input-group-sizes",
      },
      {
        id: "api",
        title: "API",
        text: "The group is the surface and owns layout; each part styles itself.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["size", "`InputGroup`", "`xs` · `sm` · `default` · `lg`", "`default`"],
            ["shape", "`InputGroup`", "`default` · `pill`", "`default`"],
            ["align", "`InputGroupAddon`", "`inline-start` · `inline-end`", "`inline-start`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "InputGroupInput is the field and needs the name. Screen readers say an addon's text, such as https:// or kg, after the field's value.",
        points: [
          "Buttons, selects and icons in an addon stay out of the field's description; an InputGroupButton with only an icon needs an aria-label.",
          "Focus on the input outlines the whole group; a focused button shows only its own outline.",
        ],
      },
    ],
  },
  field: {
    demo: "field-demo",
    usage: {
      when: "Wraps a form control with its label, description and error, and wires them together. Use it around every [Input](/docs/components/input), [Select](/docs/components/select), [Textarea](/docs/components/textarea), [Checkbox](/docs/components/checkbox) or [Switch](/docs/components/switch) in a form; FieldSet groups several under one legend. For a control outside a form field, a plain [Label](/docs/components/label) is enough.",
      code: "import { Field, FieldDescription, FieldError, FieldLabel } from \"@/components/ui/field\"\nimport { Input } from \"@/components/ui/input\"\n\n<Field>\n  <FieldLabel>Email</FieldLabel>\n  <Input type=\"email\" />\n  <FieldDescription>We never share it.</FieldDescription>\n  <FieldError>Enter an email address.</FieldError>\n</Field>",
    },
    composition: "FieldSet\n├── FieldLegend\n└── FieldGroup\n    └── Field\n        ├── FieldLabel\n        ├── (the control)\n        ├── FieldContent > FieldTitle, FieldDescription\n        ├── FieldDescription\n        └── FieldError\nFieldSeparator",
    sections: [
      {
        id: "horizontal",
        title: "Horizontal",
        text: "orientation=\"horizontal\" puts a [Checkbox](/docs/components/checkbox), [radio](/docs/components/radio-group) or other control beside its label, linked by id and htmlFor, with the control on the label's first line. Put the label and a FieldDescription in a FieldContent to keep both beside the control. FieldGroup stacks fields 24 apart; orientation=\"responsive\" stacks a field until its FieldGroup is md wide. Wrapping the control in FieldLabel, as the Checkbox page does, works too.",
        example: "field-horizontal",
      },
      {
        id: "validation",
        title: "Validation",
        text: "validate checks the value and returns a message, or null when it is fine. With validationMode=\"onBlur\" the field checks itself as it loses focus, once its value has changed. An empty FieldError shows that message, or the browser's own for required or type.",
        example: "field-validation",
      },
      {
        id: "form-libraries",
        title: "Form libraries",
        text: "FieldError takes errors, an array of objects with a message, as react-hook-form's fieldState.error or a schema's issues give them. It shows while there is one, each message once, and a list when there are several.",
        code: "<FieldError errors={[fieldState.error]} />",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Field](https://base-ui.com/react/components/field) and Fieldset (name, invalid, disabled, validate, validationMode…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["orientation", "`Field`", "`vertical` · `horizontal` (control beside its label) · `responsive`", "`vertical`"],
            ["match", "`FieldError`", "when it shows: a validity state, or `true` to show it now", "while invalid"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "FieldLabel names the control, and FieldDescription and FieldError describe it, through Base UI's ids: nothing to wire by hand.",
        points: [
          "FieldError is role=\"alert\": a screen reader reads it once as it appears.",
          "A FieldSet is a real fieldset; a screen reader reads its FieldLegend when focus enters the group.",
          "A disabled field fades its label too, and stays readable.",
        ],
      },
    ],
  },
  label: {
    demo: "label-demo",
    usage: {
      when: "Names a control that is not in a Field, pointed at with htmlFor. Inside a [Field](/docs/components/field) use FieldLabel, which also wires the description and error.",
      code: "import { Label } from \"@/components/ui/label\"\n\n<Checkbox id=\"terms\" />\n<Label htmlFor=\"terms\">Accept the terms</Label>",
    },
    sections: [
      {
        id: "usage",
        title: "When to use it",
        text: "Inside a Field, use FieldLabel: it also wires the description and error. Label is for a control on its own, pointed at with htmlFor. Placed after a [Checkbox](/docs/components/checkbox) or [radio](/docs/components/radio-group), it fades with a disabled one and shows the not-allowed cursor.",
      },
      {
        id: "checkbox",
        title: "After a checkbox",
        text: "After a [Checkbox](/docs/components/checkbox) or [radio](/docs/components/radio-group), Label fades with a disabled one and shows the not-allowed cursor.",
        example: "label-checkbox",
      },
      {
        id: "api",
        title: "API",
        text: "A label element with our type role; every native label attribute passes through.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["htmlFor", "`Label`", "the id of the control it names", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A real label: clicking it focuses or toggles its control, and screen readers read it as the control's name.",
        points: [
          "Always point it at its control with htmlFor; a label beside a control without it names nothing.",
        ],
      },
    ],
  },
  textarea: {
    demo: "textarea-demo",
    usage: {
      when: "Several lines of text: a message, notes, a description. It grows with its content. For one line use an [Input](/docs/components/input); for a label, a description and an error around it, a [Field](/docs/components/field).",
      code: "import { Field, FieldLabel } from \"@/components/ui/field\"\nimport { Textarea } from \"@/components/ui/textarea\"\n\n<Field>\n  <FieldLabel>Message</FieldLabel>\n  <Textarea />\n</Field>",
    },
    keyboard: [
      ["Tab", "Moves to the field (Tab never types a tab character)."],
    ],
    sections: [
      {
        id: "states",
        title: "States",
        text: "Invalid with its error, read-only and disabled. A disabled field is native disabled, so put its reason in a FieldDescription.",
        example: "textarea-states",
      },
      {
        id: "rows",
        title: "Height",
        text: "rows sets how many lines tall the field starts. It still grows as you type past them.",
        example: "textarea-rows",
      },
      {
        id: "api",
        title: "API",
        text: "A native textarea; every textarea attribute passes through.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["rows", "`Textarea`", "the least height in lines; it still grows with its content", "80px"],
            ["aria-invalid", "`Textarea`", "draws the error ring; inside a Field, set by the Field", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A native textarea, named by a FieldLabel or an aria-label.",
        points: [
          "Text is 16px on phones, so iOS does not zoom on focus.",
          "aria-invalid draws the error ring; FieldError says why, and a screen reader reads it once.",
        ],
      },
    ],
  },
  "segmented-control": {
    demo: "segmented-control-demo",
    usage: {
      when: "Picks one of a few values and is never empty: a view (List · Grid), a period (Day · Week · Month). It changes something on the page at once. For panels of content use [Tabs](/docs/components/tabs); for a choice inside a form, a [Radio Group](/docs/components/radio-group); for buttons that stay pressed, a [Toggle Group](/docs/components/toggle-group).",
      code: "import { SegmentedControl, SegmentedControlItem } from \"@/components/ui/segmented-control\"\n\n<SegmentedControl defaultValue=\"week\" aria-label=\"Period\">\n  <SegmentedControlItem value=\"day\">Day</SegmentedControlItem>\n  <SegmentedControlItem value=\"week\">Week</SegmentedControlItem>\n</SegmentedControl>",
    },
    keyboard: [
      ["Tab", "Moves into the control, onto the chosen item."],
      ["Arrow Left · Arrow Right", "Moves to the next item and chooses it (mirrored right to left)."],
      ["Home · End", "The first or last item."],
    ],
    sections: [
      {
        id: "sizes",
        title: "Sizes and pill",
        text: "The same heights, padding and type as [Button](/docs/components/button). Every item is as wide as the widest one, so the control reads as one piece.",
        example: "segmented-control-sizes",
      },
      { id: "full-width", title: "Full width", text: "Give it a width and the items share it equally.", example: "segmented-control-full-width" },
      { id: "icons", title: "Icons", text: "Icons follow Button's spacing. An icon-only item is square and needs an aria-label.", example: "segmented-control-icons" },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled item fades to 60% and nobody can pick it, but it stays focusable: arrow keys land on it without selecting it, and screen readers announce it as dimmed. Put it in a [Tooltip](/docs/components/tooltip) to say why, on hover and on focus.",
        example: "segmented-control-disabled",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Items flow from the right on their own. For the arrow keys to follow, wrap the app in Base UI's DirectionProvider with direction=\"rtl\", beside dir=\"rtl\" on the page.",
        example: "segmented-control-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "On [Base UI's RadioGroup](https://base-ui.com/react/components/radio-group): one value, never empty. Our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["size", "`SegmentedControl`", "`xs` · `sm` · `default` · `lg`", "`default`"],
            ["shape", "`SegmentedControl`", "`default` · `pill`", "`default`"],
            ["value · defaultValue · onValueChange", "`SegmentedControl`", "one value (not an array)", "—"],
            ["disabled", "`SegmentedControlItem`", "`boolean`: stays reachable so a Tooltip can say why", "`false`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A radio group to a screen reader: it needs a name (aria-label), and each item is a radio.",
        points: [
          "One Tab stop; the arrows move and choose, following the reading direction.",
          "The arrows still reach a disabled item, and screen readers announce it as dimmed.",
          "A raised fill sets the chosen item apart, never color alone.",
        ],
      },
    ],
  },
  tabs: {
    demo: "tabs-demo",
    usage: {
      when: "Switches between panels of content on the same page: Overview · Activity · Settings. Each tab has a panel. To pick a value without panels, use a [Segmented Control](/docs/components/segmented-control); to go to another page, links or a [Navigation Menu](/docs/components/navigation-menu); for sections that open one under another, an [Accordion](/docs/components/accordion).",
      code: "import { Tabs, TabsContent, TabsList, TabsTrigger } from \"@/components/ui/tabs\"\n\n<Tabs defaultValue=\"account\">\n  <TabsList aria-label=\"Settings\">\n    <TabsTrigger value=\"account\">Account</TabsTrigger>\n    <TabsTrigger value=\"password\">Password</TabsTrigger>\n  </TabsList>\n  <TabsContent value=\"account\">…</TabsContent>\n  <TabsContent value=\"password\">…</TabsContent>\n</Tabs>",
    },
    composition: "Tabs\n├── TabsList\n│   └── TabsTrigger\n└── TabsContent",
    keyboard: [
      ["Tab", "Moves into the tab list, then into the panel."],
      ["Arrow Left · Arrow Right", "Moves to the next tab and shows it (Up and Down when vertical; mirrored right to left)."],
      ["Home · End", "The first or last tab."],
    ],
    sections: [
      {
        id: "sizes",
        title: "Sizes and pill",
        text: "The same heights, padding and type as [Button](/docs/components/button). Each tab is as wide as its label.",
        example: "tabs-sizes",
      },
      { id: "full-width", title: "Full width", text: "Give the list a width and the tabs grow to fill it, each by the same amount.", example: "tabs-full-width" },
      {
        id: "line",
        title: "Line",
        text: "variant=\"line\" drops the track: a hairline runs under the whole list and the selected tab's line lies on it, sliding with the selection.",
        example: "tabs-line",
      },
      {
        id: "vertical",
        title: "Vertical",
        text: "orientation=\"vertical\" on Tabs puts the list beside its panel. Every tab is as wide as the widest, labels start-aligned, and the arrow keys go up and down. Both variants work.",
        example: "tabs-vertical",
      },
      {
        id: "overflow",
        title: "Scrollable tabs",
        text: "When the tabs do not fit, the list scrolls sideways by touch, wheel or arrow keys, with no scrollbar. A fade marks each edge that hides more, and the selected tab stays in view.",
        example: "tabs-overflow",
      },
      { id: "icons", title: "Icons", text: "Icons follow Button's spacing. An icon-only tab is square and needs an aria-label.", example: "tabs-icons" },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled tab fades to 60% and does not open. It keeps focus, so arrow keys still reach it and screen readers announce it as dimmed. Put it in a [Tooltip](/docs/components/tooltip) to say why, on hover and on focus.",
        example: "tabs-disabled",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Tabs flow from the right on their own. For the arrow keys to follow, wrap the app in Base UI's DirectionProvider with direction=\"rtl\", beside dir=\"rtl\" on the page.",
        example: "tabs-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Tabs](https://base-ui.com/react/components/tabs) (value, defaultValue, onValueChange, orientation…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["variant", "`TabsList`", "`default` (a raised pill) · `line` (an underline)", "`default`"],
            ["size", "`TabsList`", "`xs` · `sm` · `default` · `lg`", "`default`"],
            ["shape", "`TabsList`", "`default` · `pill`", "`default`"],
            ["disabled", "`TabsTrigger`", "`boolean`: stays reachable by the arrows so a Tooltip can say why", "`false`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The WAI-ARIA tabs pattern: a tablist with a name, tabs that name their panels.",
        points: [
          "One Tab stop for the list; the arrows move between tabs, following the reading direction.",
          "The arrows still reach a disabled tab, and screen readers announce it as dimmed.",
          "A raised fill or line and a heavier weight set the selected tab apart, never color alone.",
        ],
      },
    ],
  },
  checkbox: {
    demo: "checkbox-demo",
    usage: {
      when: "An on/off choice inside a form, which the form sends on submit. For a setting that takes effect at once use a [Switch](/docs/components/switch); for one choice out of several, a [Radio Group](/docs/components/radio-group).",
      code: "import { Checkbox } from \"@/components/ui/checkbox\"\nimport { Field, FieldLabel } from \"@/components/ui/field\"\n\n<Field orientation=\"horizontal\">\n  <Checkbox />\n  <FieldLabel>Accept the terms</FieldLabel>\n</Field>",
    },
    keyboard: [
      ["Tab", "Moves to the checkbox."],
      ["Space", "Checks or unchecks it."],
    ],
    sections: [
      {
        id: "group",
        title: "Group",
        text: "CheckboxGroup holds a list that shares one value, an array of the checked values. Give it allValues and mark one checkbox parent: the parent checks or clears every child, and is mixed while only some are checked. Name it with a FieldLegend inside, which screen readers hear when focus enters the group (or aria-label when the heading is elsewhere). Give each child the same name and its own value, and a form submits one entry per checked child; the parent submits nothing.",
        example: "checkbox-group",
      },
      {
        id: "invalid",
        title: "Invalid",
        text: "An invalid checkbox draws its ring in red. Red is never the only signal: pair it with a [FieldError](/docs/components/field) that says what to do.",
        example: "checkbox-invalid",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled checkbox fades with its label, nobody can change it, and a form leaves it out. It stays focusable and keeps pointer events, so a [Tooltip](/docs/components/tooltip) around the box can say why: it opens on hover over the box and on keyboard focus, not over the label's text. Keep the tooltip on the box, so screen readers hear it with the checkbox; if the reason matters to everyone, write it in a FieldDescription instead.",
        example: "checkbox-disabled",
      },
      {
        id: "read-only",
        title: "Read-only",
        text: "readOnly shows a value someone else controls. Unlike disabled, it stays at full strength and a form submits it; it cannot change, so it drops the pointer and the hover. Screen readers hear \"read-only\". Say who controls it in a FieldDescription.",
        example: "checkbox-read-only",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Checkbox](https://base-ui.com/react/components/checkbox) and CheckboxGroup (checked, defaultChecked, onCheckedChange, indeterminate, value, allValues…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["disabled", "`Checkbox`", "`boolean`: stays focusable so a Tooltip can say why", "`false`"],
            ["readOnly", "`Checkbox`", "`boolean`: full strength, sent with the form, cannot change", "`false`"],
            ["aria-invalid", "`Checkbox`", "draws the error ring; inside a Field, set by the Field", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Screen readers hear the label, the state (checked, not checked or mixed) and \"dimmed\" when disabled. Space toggles it.",
        points: [
          "Wrap it in FieldLabel with its text, so the label names it and a click on the text toggles it.",
          "The box is 16px; the area that takes a click is 24px, and the whole label.",
          "A screen reader reads a FieldDescription after the label.",
        ],
      },
    ],
  },
  select: {
    demo: "select-demo",
    usage: {
      when: "Picks one value (or several) from a list that opens over the trigger. For a list worth searching use a [Combobox](/docs/components/combobox); for a few visible choices, a [Radio Group](/docs/components/radio-group); for the system's own list on phones, a [Native Select](/docs/components/native-select).",
      code: "import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from \"@/components/ui/select\"\n\n<Select defaultValue=\"apple\">\n  <SelectTrigger aria-label=\"Fruit\"><SelectValue /></SelectTrigger>\n  <SelectContent>\n    <SelectItem value=\"apple\">Apple</SelectItem>\n    <SelectItem value=\"pear\">Pear</SelectItem>\n  </SelectContent>\n</Select>",
    },
    composition: "Select\n├── SelectTrigger\n│   └── SelectValue\n└── SelectContent\n    ├── SelectGroup > SelectLabel\n    ├── SelectItem\n    └── SelectSeparator",
    keyboard: [
      ["Enter · Space · Arrow Down", "Opens the list on the chosen item."],
      ["Arrow Down · Arrow Up", "Moves through the items; a letter jumps to the next starting with it."],
      ["Enter · Space", "Chooses the item and closes."],
      ["Escape", "Closes without changing."],
    ],
    sections: [
      {
        id: "usage",
        title: "Usage",
        text: "Pass the options to Select as items ({ label, value }), so the trigger shows the chosen item's label; render each one as a SelectItem. The items also set the trigger's width: as wide as the longest label, as a native select is, so it never changes width with the choice; className=\"w-full\" fills a form column. With a mouse or the keyboard the list opens over the trigger, the chosen item on the trigger's text, so the pointer is already on it. On touch, or when there is no room, it opens below. To always open it below, see [Opening below](#below).",
        points: [
          "The trigger is [Native Select](/docs/components/native-select)'s: the same surfaces, sizes and placeholder color, so the two match in a form.",
          "For plain text options in a form that must work before JavaScript loads, or a list of hundreds, Native Select is lighter and uses the system's own list on phones.",
        ],
      },
      {
        id: "variants",
        title: "Variants",
        text: "soft, the default, is [Input](/docs/components/input)'s surface, for forms. variant=\"outline\" and variant=\"secondary\" are the outline and secondary [Button](/docs/components/button) surfaces, for a select on its own: a sort, a filter, a page size.",
        example: "select-variants",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "Button's and Input's four heights, 28 · 32 · 36 · 40, and shape=\"pill\". The size goes on SelectTrigger, and the list follows it: each item is 4px shorter than the trigger, its text where the trigger's is.",
        example: "select-sizes",
      },
      {
        id: "groups",
        title: "Groups and placeholder",
        text: "SelectGroup with a SelectLabel heads a group of items; SelectSeparator draws a line between groups. A disabled item fades and cannot be chosen. The arrow keys still reach it, so a screen reader says it is there and dimmed; typing skips it. Without a value, SelectValue shows its placeholder in the muted color.",
        example: "select-groups",
      },
      {
        id: "scrollable",
        title: "Long lists",
        text: "A list taller than the screen scrolls. With a mouse, an arrow appears at each end that has more items, and hovering it scrolls the list; on touch it scrolls by hand. Typing the first letters of an item jumps to it.",
        example: "select-scrollable",
      },
      {
        id: "multiple",
        title: "Multiple values",
        text: "With multiple, a click checks or unchecks an item and the list stays open; the form sends every value chosen. The trigger shows the first choice and how many more, \"JavaScript (+1 more)\", so it keeps one line and one width. formatMore translates the count; children, a function of the value, draws your own.",
        example: "select-multiple",
      },
      {
        id: "objects",
        title: "Objects as values",
        text: "A value can be an object. Give each item its object and Select shows the item's label. When the value arrives as a copy, from a server or a URL, isItemEqualToValue tells Select which item it matches; itemToStringValue says what the form sends.",
        example: "select-objects",
      },
      {
        id: "button-group",
        title: "In a group",
        text: "In a [Button Group](/docs/components/button-group) a soft select joins its neighbors like a field: square corners where they meet and one line at the seam. Give the group a width; the [Input](/docs/components/input) beside it takes the rest.",
        example: "select-group",
      },
      {
        id: "below",
        title: "Opening below",
        text: "alignItemWithTrigger={false} on SelectContent opens the list below the trigger every time, as a menu does. It suits a sort or a filter, where the list should not cover what it changes. side and align, with their offsets, set where it opens.",
        example: "select-below",
      },
      {
        id: "invalid",
        title: "Invalid",
        text: "In an invalid [Field](/docs/components/field) the edge and the focus outline turn red, and FieldError says why, with an icon and words.",
        example: "select-invalid",
      },
      {
        id: "read-only",
        title: "Read-only",
        text: "readOnly shows a value someone else controls. It stays at full strength and the form sends it. The list still opens so people can see the other options, but a click, Enter or a typed letter changes nothing. Screen readers hear \"read-only\". Say who controls it in a [FieldDescription](/docs/components/field).",
        example: "select-read-only",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled select fades, does not open, and the form leaves it out. It stays focusable and keeps pointer events, so a [Tooltip](/docs/components/tooltip) around the trigger can say why, on hover and on keyboard focus; screen readers announce it as dimmed. If the reason matters to everyone, phones included, write it in a FieldDescription, as under Region in the example: a Tooltip, as on Plan, never shows on a tap.",
        example: "select-disabled",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Select](https://base-ui.com/react/components/select) (value, defaultValue, onValueChange, multiple, items…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["variant", "`SelectTrigger`", "`soft` · `outline` · `secondary`", "`soft`"],
            ["size", "`SelectTrigger`", "`xs` · `sm` · `default` · `lg`", "`default`"],
            ["shape", "`SelectTrigger`", "`default` · `pill`", "`default`"],
            ["disabled", "`SelectTrigger`", "`boolean`: stays focusable so a Tooltip can say why", "`false`"],
            ["formatMore", "`SelectValue`", "`(count) => ReactNode`: the \"(+N more)\" text with multiple", "English"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The trigger is a combobox and the list a listbox. Space, Enter or the arrow keys open it on the chosen item; the arrows move, Home and End go to the ends, typing jumps to an item, Enter picks it and Escape closes the list and returns focus to the trigger. Screen readers hear the label, the chosen value and \"pop-up button\" or \"combo box\".",
        points: [
          "Give it a label: a FieldLabel in a [Field](/docs/components/field), or aria-label on SelectTrigger when it stands alone.",
          "Keep it out of a [Toolbar](/docs/components/toolbar): a toolbar moves focus with the arrow keys, which open a select and move inside its list.",
          "A check marks the selected item, never color alone.",
        ],
      },
    ],
  },
  switch: {
    demo: "switch-demo",
    usage: {
      when: "A setting that turns on or off and takes effect at once, like in system settings. For a choice sent with a form, use a [Checkbox](/docs/components/checkbox); for a button that stays pressed in a toolbar, a [Toggle](/docs/components/toggle).",
      code: "import { Switch } from \"@/components/ui/switch\"\nimport { Field, FieldLabel } from \"@/components/ui/field\"\n\n<Field orientation=\"horizontal\">\n  <Switch defaultChecked />\n  <FieldLabel>Notifications</FieldLabel>\n</Field>",
    },
    keyboard: [
      ["Tab", "Moves to the switch."],
      ["Space · Enter", "Turns it on or off."],
    ],
    sections: [
      {
        id: "settings",
        title: "Settings list",
        text: "For a list of settings, put the label and a FieldDescription in a FieldContent and the switch after it in a horizontal [Field](/docs/components/field): the text takes the start of the row and the switch sits at the end. Point the label at the switch with htmlFor and an id.",
        example: "switch-settings",
      },
      {
        id: "controlled",
        title: "Controlled",
        text: "Pass checked and onCheckedChange to hold the state yourself, when the page reacts to it at once. Without them the switch keeps its own state; defaultChecked sets where it starts.",
        example: "switch-controlled",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "The default switch is 40×20, the height of a label's line. size=\"sm\" is 32×16, for dense lists; it sits on the label's first line too.",
        example: "switch-sizes",
      },
      {
        id: "invalid",
        title: "Invalid",
        text: "An invalid switch draws its ring in red while it is off. Red is never the only signal: pair it with a [FieldError](/docs/components/field) that says what to do.",
        example: "switch-invalid",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled switch fades with its label, nobody can change it, and a form leaves it out. It stays focusable and keeps pointer events, so a [Tooltip](/docs/components/tooltip) around the switch can say why, on hover and on keyboard focus. If the reason matters to everyone, write it in a FieldDescription instead.",
        example: "switch-disabled",
      },
      {
        id: "read-only",
        title: "Read-only",
        text: "readOnly shows a value someone else controls. Unlike disabled, it stays at full strength and a form submits it; it cannot change, so it drops the pointer and the hover. Screen readers hear \"read-only\". Say who controls it in a FieldDescription.",
        example: "switch-readonly",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Switch](https://base-ui.com/react/components/switch) (checked, defaultChecked, onCheckedChange, name, readOnly…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["size", "`Switch`", "`default` · `sm`", "`default`"],
            ["disabled", "`Switch`", "`boolean`: stays focusable so a Tooltip can say why", "`false`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Screen readers hear the label, \"switch\" and its state (on or off), and \"dimmed\" when disabled. Space toggles it.",
        points: [
          "Use a switch for a setting that takes effect at once. When the choice applies only on submit, a Checkbox says so better.",
          "Keep the label the same in both states: the switch already says on or off, so a label that changes (\"Enabled\" / \"Disabled\") makes a screen reader say the state twice.",
          "The track is 40×20; the area that takes a click is at least 24px high, and the whole label.",
        ],
      },
    ],
  },
  toggle: {
    demo: "toggle-demo",
    usage: {
      when: "A button that stays pressed or not: Bold, Mute, Pin. For a setting use a [Switch](/docs/components/switch); for one of several, a [Toggle Group](/docs/components/toggle-group) or [Segmented Control](/docs/components/segmented-control).",
      code: "import { Toggle } from \"@/components/ui/toggle\"\n\n<Toggle aria-label=\"Bold\"><BoldIcon /></Toggle>",
    },
    keyboard: [
      ["Tab", "Moves to the toggle."],
      ["Space · Enter", "Presses or releases it."],
    ],
    sections: [
      {
        id: "outline",
        title: "Outline",
        text: "variant=\"outline\" keeps a border at rest. On, it fills a step lighter than the default toggle, so the border still shows.",
        example: "toggle-outline",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "[Button](/docs/components/button)'s four sizes, 28 · 32 · 36 · 40, with the same padding: the side holding an icon is tighter. An icon alone makes a square toggle at every size, with no size of its own.",
        example: "toggle-sizes",
      },
      {
        id: "item-state",
        title: "Item state",
        text: "For a mode or format (bold, a view, a filter) the pressed background says it is on. For the state of an item (saved, starred, pinned) add fill: the icon fills while on, so the shape carries the state and it reads without color. fill works with every variant; variant=\"ghost\" drops the background when on, so the icon alone says it. Use an icon that has a filled form.",
        example: "toggle-item-state",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled toggle fades and does not change. It stays focusable and keeps pointer events, so a [Tooltip](/docs/components/tooltip) around it can say why, on hover and on keyboard focus.",
        example: "toggle-disabled",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Toggle](https://base-ui.com/react/components/toggle) (pressed, defaultPressed, onPressedChange); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["variant", "`Toggle`", "`default` · `outline` · `ghost`", "`default`"],
            ["size", "`Toggle`", "`xs` · `sm` · `default` · `lg`", "`default`"],
            ["shape", "`Toggle`", "`default` · `pill`", "`default`"],
            ["fill", "`Toggle`", "`boolean`: an icon fills while pressed", "`false`"],
            ["disabled", "`Toggle`", "`boolean`: stays focusable so a Tooltip can say why", "`false`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Screen readers hear the name, \"toggle button\" and whether it is pressed, and \"dimmed\" when disabled. Space and Enter toggle it.",
        points: [
          "Keep the name the same in both states: aria-pressed already says on or off. A name that changes (\"Bookmark\" / \"Remove bookmark\") as well makes a screen reader say \"Remove bookmark, pressed\", which contradicts itself.",
          "An icon-only toggle needs an aria-label.",
          "Use a [Switch](/docs/components/switch) for a setting that takes effect at once, a Toggle for a tool or a state you switch while working.",
          "Several toggles that belong together (a formatting toolbar) go in a [Toggle Group](/docs/components/toggle-group): one tab stop and arrow keys between them.",
        ],
      },
    ],
  },
  "toggle-group": {
    demo: "toggle-group-demo",
    usage: {
      when: "A set of toggles that work together: text alignment, formatting. One or several can be pressed. To pick one value that is never empty use a [Segmented Control](/docs/components/segmented-control); for a whole row of tools, a [Toolbar](/docs/components/toolbar).",
      code: "import { ToggleGroup, ToggleGroupItem } from \"@/components/ui/toggle-group\"\n\n<ToggleGroup aria-label=\"Alignment\" defaultValue={[\"left\"]}>\n  <ToggleGroupItem value=\"left\" aria-label=\"Left\"><AlignLeftIcon /></ToggleGroupItem>\n  <ToggleGroupItem value=\"center\" aria-label=\"Center\"><AlignCenterIcon /></ToggleGroupItem>\n</ToggleGroup>",
    },
    keyboard: [
      ["Tab", "Moves into the group."],
      ["Arrow keys", "Move between the items (mirrored right to left)."],
      ["Space · Enter", "Presses or releases the focused item."],
    ],
    sections: [
      {
        id: "single",
        title: "Single",
        text: "Without multiple, one item is on at a time, and pressing it again turns it off, so the group can be empty. When one must always be chosen, use a [Segmented Control](/docs/components/segmented-control).",
        example: "toggle-group-single",
      },
      {
        id: "joined",
        title: "Joined",
        text: "spacing={0} joins the items into one control; outline items share one border at each seam. orientation=\"vertical\" stacks them, and the arrow keys go up and down. variant, size, shape and fill on the group apply to every item.",
        example: "toggle-group-outline",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "size on the group sets every item to one of [Button](/docs/components/button)'s sizes, 28 · 32 · 36 · 40. shape=\"pill\" rounds the ends, joined or apart.",
        example: "toggle-group-sizes",
      },
      {
        id: "item-state",
        title: "Item state",
        text: "fill on the group fills each item's icon while it is on, for the state of an item (saved, starred, pinned) rather than a format. With variant=\"ghost\" the icon alone says it. Use icons that have a filled form.",
        example: "toggle-group-item-state",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled item fades and never changes. It stays in reach of Tab and the arrow keys and keeps pointer events, so a [Tooltip](/docs/components/tooltip) around it can say why. disabled on the group does the same for every item.",
        example: "toggle-group-disabled",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's ToggleGroup](https://base-ui.com/react/components/toggle-group) (value, defaultValue, onValueChange, multiple…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["variant · size · shape · fill", "`ToggleGroup`", "Toggle's, applied to every item", "Toggle's"],
            ["spacing", "`ToggleGroup`", "the gap between items in Tailwind units; `0` joins them into one control", "`1`"],
            ["orientation", "`ToggleGroup`", "`horizontal` · `vertical`", "`horizontal`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Tab enters the group once, on the first item and afterwards on the one focused last; the arrow keys move between items, Home and End go to the ends, and Space or Enter toggles. Screen readers hear the group's name, then each item's name and whether it is pressed.",
        points: [
          "Name the group with aria-label, e.g. \"Text formatting\"; a development warning says when it has none.",
          "An icon-only item needs an aria-label, and its name stays the same in both states.",
          "A disabled item, or a whole disabled group, stays reachable by Tab and the arrow keys but never changes, so a Tooltip can say why.",
        ],
      },
    ],
  },
  combobox: {
    demo: "combobox-demo",
    usage: {
      when: "A field you type into to filter a long list, then pick one value, or several as chips. For a short list with no typing, use a [Select](/docs/components/select); for free text with suggestions, an [Input](/docs/components/input).",
      code: "import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from \"@/components/ui/combobox\"\n\n<Combobox items={frameworks}>\n  <ComboboxInput placeholder=\"Pick a framework\" aria-label=\"Framework\" />\n  <ComboboxContent>\n    <ComboboxList>{(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>\n  </ComboboxContent>\n</Combobox>",
    },
    composition: "Combobox\n├── ComboboxInput  (or ComboboxChips > ComboboxChip, ComboboxChipsTrigger)\n└── ComboboxContent\n    ├── ComboboxSearch\n    ├── ComboboxEmpty\n    └── ComboboxList\n        ├── ComboboxGroup > ComboboxLabel\n        ├── ComboboxItem\n        └── ComboboxSeparator",
    keyboard: [
      ["Arrow Down · Arrow Up", "Opens the list and moves through the items."],
      ["Enter", "Picks the highlighted item."],
      ["Escape", "Closes the list; again, clears the text."],
      ["Backspace", "In an empty chips field, removes the last chip."],
      ["Arrow Left · Arrow Right", "Moves between chips."],
    ],
    sections: [
      {
        id: "usage",
        title: "Usage",
        text: "Pass the options to Combobox as items ({ label, value }) and render each one from ComboboxList as a ComboboxItem: typing filters the list, Base UI matches on the label. The field is [Input](/docs/components/input)'s surface, with its sizes and shape=\"pill\"; the list is [Select](/docs/components/select)'s, the chosen item checked at the end. While there is a value, an × before the chevron empties the field; showClear={false} or showTrigger={false} on ComboboxInput leaves either out.",
        points: [
          "For a short, fixed list where nobody types, Select is simpler: it opens on the chosen item and needs no filtering.",
          "ComboboxEmpty shows when nothing matches; Base UI announces it to screen readers.",
        ],
      },
      {
        id: "multiple",
        title: "Multiple values",
        text: "With multiple, each value is a chip in ComboboxChips, with its own × to remove it; chips wrap onto new rows and the field grows. The dashed + button after them (ComboboxChipsTrigger) opens the list, and ComboboxSearch at the list's top takes the typing. Its placeholder (\"Select\") shows inside it while nothing is chosen, and starts its name meanwhile (\"Select Frameworks\"), so the visible text is in the name; the label still names it on its own. The list stays open while you pick, and the form sends every value chosen.",
        example: "combobox-multiple",
        points: [
          "From the + button, the Left arrow moves into the chips (Right in a right-to-left layout); Backspace or Delete removes the focused chip.",
          "Name the chips with aria-label on ComboboxChips (\"Selected frameworks\"): they are a toolbar. While there are chips, the + button tells a screen reader how many and how to reach them (\"2 selected. Press Left Arrow to reach them.\").",
          "The strings are English by default: removeLabel and aria-description on ComboboxChip, formatChipsDescription on ComboboxChipsTrigger translate them.",
          "A text field among the chips, as in shadcn's examples, is ComboboxChipsInput: it still works, and Backspace in it removes the last chip.",
        ],
      },
      {
        id: "groups",
        title: "Groups",
        text: "Pass groups ({ value, items }) as items and render each with ComboboxGroup, a ComboboxLabel and a ComboboxCollection of its items, so a filtered list keeps every label above its matches. ComboboxSeparator draws a line between groups.",
        example: "combobox-groups",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "Input's four heights, 28 · 32 · 36 · 40, and shape=\"pill\", on ComboboxInput. The list follows the field: each item is 4px shorter, its text where the field's is.",
        example: "combobox-sizes",
      },
      {
        id: "auto-highlight",
        title: "Highlight the first match",
        text: "autoHighlight on Combobox lights the first item that matches as you type, so Enter picks it without an arrow key. It suits a list people search by name, like cities or people.",
        example: "combobox-auto-highlight",
      },
      {
        id: "field-buttons",
        title: "Without the × or the chevron",
        text: "showClear={false} on ComboboxInput leaves the × out, for a value that should never be empty. showTrigger={false} leaves the chevron out too, so the field reads as a search box that opens its list as you type.",
        example: "combobox-field-buttons",
      },
      {
        id: "invalid",
        title: "Invalid",
        text: "aria-invalid on ComboboxInput (or an invalid Field) turns the edge and the focus outline red, and FieldError says why, with an icon and words.",
        example: "combobox-invalid",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled combobox is a disabled text field: it fades, Tab skips it and the form leaves it out, as with Input. Say why in a FieldDescription.",
        example: "combobox-disabled",
      },
      {
        id: "read-only",
        title: "Read-only",
        text: "readOnly on Combobox shows the value at full strength and sends it with the form, but nothing changes it: the field has no × and no chevron, chips lose their ×, and the list never opens. There is nothing to add, so the + does not show, but the field keeps one Tab stop with its focus outline, as a read-only input does: a screen reader hears it is read-only and how many are chosen, and the Left Arrow reaches the chips. Say who can change it in a FieldDescription.",
        example: "combobox-read-only",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Combobox](https://base-ui.com/react/components/combobox) (items, value, defaultValue, onValueChange, multiple, filter…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["size", "`ComboboxInput`", "`xs` · `sm` · `default` · `lg`", "`default`"],
            ["shape", "`ComboboxInput`", "`default` · `pill`", "`default`"],
            ["showTrigger", "`ComboboxInput`", "`boolean`: the chevron that opens the list", "`true`"],
            ["showClear", "`ComboboxInput`", "`boolean`: the × that clears the value", "`true`"],
            ["showRemove", "`ComboboxChip`", "`boolean`: the × on a chip", "`true`"],
            ["removeLabel", "`ComboboxChip`", "the ×'s name (\"Remove\")", "`\"Remove\"`"],
            ["placeholder", "`ComboboxChipsTrigger`", "text beside the + while there are no chips, read with its name", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The field is a combobox and the list a listbox. Typing opens and filters it, the Down and Up arrows move through it, Enter picks the highlighted item and Escape closes the list. Screen readers hear the label and the value as focus arrives, each item as the arrows reach it, and ComboboxEmpty's text when nothing matches.",
        points: [
          "Give it a label: a FieldLabel in a Field, or aria-label on ComboboxInput when it stands alone. With chips the + button is the field's control: a FieldLabel names it, or an aria-label (\"Add framework\") outside a Field. Name the search field and the list too.",
          "Base UI leaves the × and the chevron out of the Tab order: from the keyboard, select the text and delete it, or open the list with the Down arrow.",
          "A check marks the chosen item, never color alone.",
        ],
      },
    ],
  },
  dialog: {
    demo: "dialog-demo",
    usage: {
      when: "A window over the page that keeps focus until it closes: a form, settings, details. For a yes/no before something that cannot be undone, use an [Alert Dialog](/docs/components/alert-dialog); for a small panel that leaves the page usable, a [Popover](/docs/components/popover).",
      code: "import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from \"@/components/ui/dialog\"\n\n<Dialog>\n  <DialogTrigger render={<Button variant=\"outline\" />}>Edit profile</DialogTrigger>\n  <DialogContent>\n    <DialogHeader>\n      <DialogTitle>Edit profile</DialogTitle>\n      <DialogDescription>Changes are saved when you click Save.</DialogDescription>\n    </DialogHeader>\n    …\n  </DialogContent>\n</Dialog>",
    },
    composition: "Dialog\n├── DialogTrigger\n└── DialogContent\n    ├── DialogHeader\n    │   ├── DialogTitle\n    │   └── DialogDescription\n    ├── …\n    └── DialogFooter\n        └── DialogClose",
    keyboard: [
      ["Tab · Shift + Tab", "Moves between the controls; focus stays inside."],
      ["Escape", "Closes the dialog; focus goes back to what opened it."],
    ],
    sections: [
      {
        id: "usage",
        title: "Usage",
        text: "Pass the button that opens it through render: render={<Button variant=\"outline\" />}. DialogContent draws the backdrop, the dialog and an × in the corner; DialogHeader holds the title and description, DialogFooter the actions, at the end, the secondary first and the primary last. Close a dialog with a DialogClose rendered as a [Button](/docs/components/button). Give it an async onClick for a Save: the dialog waits, the button loading, and closes when the work is done (it stays open if the promise rejects or resolves to false; Cancel and the × still leave). Escape, a click on the backdrop and the × close it too, and focus goes back to the button that opened it.",
        points: [
          "showCloseButton={false} leaves the × out. Keep it unless a button in the footer already closes the dialog: on a phone it is the obvious way out.",
          "On a phone the dialog sits 16px from the edges and the footer's buttons stack full width, the primary on top.",
          "A [Select](/docs/components/select), menus and tooltips inside a dialog open above it, and the first Escape closes only them.",
        ],
      },
      {
        id: "scrollable",
        title: "Long content",
        text: "Put long content in a body that scrolls between the header and the footer, so the title and the actions never leave the screen. The body is a plain div with overflow-y-auto (no part needed); -mx-6 px-6 puts its scrollbar at the dialog's edge, and tabIndex={0} with a name lets a keyboard scroll it. Without one the whole dialog scrolls inside, never the page behind it.",
        example: "dialog-scrollable",
      },
      {
        id: "tabs",
        title: "Tabs in a dialog",
        text: "[Tabs](/docs/components/tabs) inside a dialog keep the height of their tallest panel, so a centered dialog stays still when you switch tabs instead of growing and shrinking around a shorter one. Nothing to set: Tabs do this in a Dialog, an Alert Dialog and a Popover, and fit their content everywhere else.",
        example: "dialog-tabs",
      },
      {
        id: "outside-scroll",
        title: "Scrolling the whole dialog",
        text: "scroll=\"outside\" on DialogContent lets a dialog much taller than the screen run past the bottom, and the whole of it scrolls over the page, as a page of its own. For long reading. A form with actions is better with the default, where the buttons stay on screen.",
        example: "dialog-outside-scroll",
      },
      {
        id: "outside-close",
        title: "A part outside the dialog",
        text: "With scroll=\"outside\" the dialog no longer clips at its edge, so a part can sit outside it: a close button above the corner of a preview. Keep it inside DialogContent, so Tab still reaches it and a click on it is not a click outside.",
        example: "dialog-outside-close",
      },
      {
        id: "no-close-button",
        title: "Without the close button",
        text: "When there is nothing to save and one way out, showCloseButton={false} on DialogContent leaves the × out and showCloseButton on DialogFooter adds an outline Close button (closeLabel translates it). A button of your own, as a DialogClose, works the same.",
        example: "dialog-no-close-button",
      },
      {
        id: "detached-triggers",
        title: "One dialog, many triggers",
        text: "For an Edit button on every row, render one dialog and link the buttons to it with a handle: createDialogHandle<Member>(), passed as handle to Dialog and to each DialogTrigger, with the row's data as payload. Dialog's children become a function of the payload. Triggers can sit anywhere on the page, and focus returns to the one someone pressed. handle.open(), openWithPayload() and close() open and close it from code.",
        example: "dialog-detached-triggers",
      },
      {
        id: "confirm-close",
        title: "Unsaved changes",
        text: "To ask before closing a form with changes, control open and cancel the close in onOpenChange (details.cancel()), then open an [Alert Dialog](/docs/components/alert-dialog). Put it inside DialogContent: it is then nested, the dialog steps back behind it (a little smaller, lower and dimmer) and only one backdrop covers the page. \"Keep editing\" returns to the form as it was.",
        example: "dialog-confirm-close",
      },
      {
        id: "loading",
        title: "Saving from your own state",
        text: "When your code tracks the work itself and has no promise to return (mutate() and isPending in a data library, a transition), pass loading={isPending} to the DialogClose. The button loads while it is true, Escape and a click on the backdrop wait, and the dialog stays open until your code closes it on success (setOpen(false) in onSuccess). Cancel and the × still leave.",
        example: "dialog-loading",
      },
      {
        id: "focus",
        title: "Where focus goes",
        text: "Focus moves to the first control when the dialog opens and back to its trigger when it closes. initialFocus and finalFocus on DialogContent change that: a ref to the element, or false to leave focus where it is. Send it to the field people came for, and after an action that removes the trigger, to where the result shows.",
        example: "dialog-focus",
      },
      {
        id: "non-modal",
        title: "Non-modal",
        text: "modal={false} on Dialog keeps the page working behind it: no backdrop, no scroll lock, and focus may leave. Place it out of the way with className. modal=\"trap-focus\" keeps focus inside but still leaves the page clickable. Use these for something that stays open while people work; a question or a form wants the default.",
        example: "dialog-non-modal",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the × moves to the top left and the actions to the left on their own. Base UI portals the dialog to the end of the body, so put dir and lang on <html> (or on DialogContent, as this example does inside an LTR page); wrap the app in Base UI's DirectionProvider as for Tabs.",
        example: "dialog-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Our props on top of [Base UI's Dialog](https://base-ui.com/react/components/dialog) (open, defaultOpen, onOpenChange, modal, disablePointerDismissal, actionsRef, handle and the rest work as in Base UI). The width is 448; change it with className.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["scroll", "`DialogContent`", "`\"inside\"` · `\"outside\"`", "`\"inside\"`"],
            ["showCloseButton", "`DialogContent`", "`true` · `false`", "`true`, the × in the corner"],
            ["closeLabel", "`DialogContent`", "text", "`\"Close\"`, the ×'s name"],
            ["showCloseButton", "`DialogFooter`", "`true` · `false`", "`false`, an outline Close at the end"],
            ["closeLabel", "`DialogFooter`", "text", "`\"Close\"`, the button's text"],
            ["onClick", "`DialogClose`", "a function; when it returns a promise the dialog waits for it, and stays open on a rejection or `false`", "—"],
            ["loading", "`DialogClose`", "`true` · `false`: your own work state; the button loads and your code closes the dialog", "—"],
            ["createDialogHandle()", "—", "links triggers anywhere to one dialog, with a payload", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The popup is a dialog named by its DialogTitle and described by its DialogDescription. Focus moves to the first control inside when it opens (the dialog itself when opened by touch, so no keyboard pops up), Tab and Shift+Tab stay inside, and the page behind is inert and does not scroll.",
        points: [
          "Always give it a DialogTitle; when the title should not show, give it className=\"sr-only\".",
          "The ×'s name is \"Close\"; closeLabel translates it.",
          "For a question that needs an answer before anything else happens (deleting, discarding), use [Alert Dialog](/docs/components/alert-dialog).",
        ],
      },
    ],
  },
  "alert-dialog": {
    demo: "alert-dialog-demo",
    usage: {
      when: "Asks before something that cannot be undone, like deleting a project. Someone has to answer it: a click outside never closes it. For a form, details or settings, use a [Dialog](/docs/components/dialog).",
      code: "import {\n  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,\n  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,\n} from \"@/components/ui/alert-dialog\"\n\n<AlertDialog>\n  <AlertDialogTrigger render={<Button variant=\"destructive\" />}>Delete project</AlertDialogTrigger>\n  <AlertDialogContent>\n    <AlertDialogHeader>\n      <AlertDialogTitle>Delete this project?</AlertDialogTitle>\n      <AlertDialogDescription>Its pages and files are removed for everyone.</AlertDialogDescription>\n    </AlertDialogHeader>\n    <AlertDialogFooter>\n      <AlertDialogCancel>Cancel</AlertDialogCancel>\n      <AlertDialogAction>Delete</AlertDialogAction>\n    </AlertDialogFooter>\n  </AlertDialogContent>\n</AlertDialog>",
    },
    composition: "AlertDialog\n├── AlertDialogTrigger\n└── AlertDialogContent\n    ├── AlertDialogHeader\n    │   ├── AlertDialogMedia\n    │   ├── AlertDialogTitle\n    │   └── AlertDialogDescription\n    └── AlertDialogFooter\n        ├── AlertDialogCancel\n        └── AlertDialogAction",
    keyboard: [
      ["Tab · Shift + Tab", "Moves between the buttons; focus stays inside the dialog."],
      ["Enter · Space", "Presses the focused button. Focus starts on Cancel."],
      ["Escape", "Cancels and closes, unless an action is running."],
    ],
    sections: [
      {
        id: "usage",
        title: "Usage",
        text: "An Alert Dialog asks a question someone must answer before something that cannot be undone. For anything else, a form, a setting, a long text, use [Dialog](/docs/components/dialog). It is Dialog's surface without the ×: the choice is a button. AlertDialogCancel goes first and AlertDialogAction last; the action names what happens (\"Delete project\", not \"OK\") and takes variant=\"destructive\" when it destroys something. Both close the alert (the action after its work, when its onClick is async); a click on the backdrop does not, Escape does, as Cancel.",
        points: [
          "Ask only when it matters: an alert for every small action teaches people to click through without reading.",
        ],
      },
      {
        id: "layout",
        title: "Layout",
        text: "layout decides the text and the buttons, and nothing else. \"start\", the default above, puts the text at the start and the buttons at the end, stacked on a phone with the action on top, as Dialog: for a question with more to read. \"center\" centers the text in balanced lines and gives the buttons equal shares of the row at every width, as macOS and iOS alerts: for a short, clear question, usually with an icon.",
        example: "alert-dialog-media",
      },
      {
        id: "size",
        title: "Size",
        text: "size decides the width, and nothing else: 448px at the start, 384px centered, 320px at \"sm\". As shadcn's sm, size=\"sm\" centers unless you pass a layout. For a short yes or no.",
        example: "alert-dialog-small",
      },
      {
        id: "icon",
        title: "Icon",
        text: "AlertDialogMedia, first in the header, holds an icon in a 40px square, with a 16px glyph as every icon here. It looks best centered, above the title; at the start it sits beside the title and description. tone paints it as the subtle [Badge](/docs/components/badge) of that tone; match the action, tone=\"destructive\" for a delete. Screen readers skip it, so the title must say everything.",
      },
      {
        id: "from-menu",
        title: "From a menu",
        text: "\"Delete…\" in a [Dropdown Menu](/docs/components/dropdown-menu) or [Context Menu](/docs/components/context-menu) opens the alert: control open and set it in the item's onClick. The menu closes first, and when the alert closes focus goes back to the menu's button. End the item's label with an ellipsis: it asks before it acts.",
        example: "alert-dialog-from-menu",
      },
      {
        id: "async",
        title: "Loading state",
        text: "When the action waits for a server, give AlertDialogAction an async onClick (or return the promise). The alert stays open while it runs: the action shows its loading state, Escape is off, and it closes when the work is done, so a delete is never left running with nothing on screen to say so. If the promise rejects or resolves to false the alert stays open, ready to show the error and try again (show it in the alert with role=\"alert\", so a screen reader hears it). Cancel still works while it loads, so a request that never answers locks no one in; abort the request in onOpenChange if it should stop. Screen readers announce loadingText (\"Working\" by default).",
        points: [
          "When your code tracks the work itself and has no promise to return (mutate() and isPending in a data library, a transition), pass loading={isPending}. The action then loads while it is true and never closes the alert by itself; close it from your code when the work succeeds (setOpen(false) in onSuccess).",
          "Code pasted from shadcn's Base UI alert, where the action never closes, works when its onClick is async and closes the alert itself.",
        ],
        example: "alert-dialog-async",
      },
      {
        id: "api",
        title: "API",
        text: "Our props on top of [Base UI's AlertDialog](https://base-ui.com/react/components/alert-dialog) (open, defaultOpen, onOpenChange, actionsRef, handle and the rest work as in Base UI). A click outside never closes an alert.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["layout", "`AlertDialogContent`", "`\"start\"` · `\"center\"`", "`\"start\"`, `\"center\"` at size=\"sm\""],
            ["size", "`AlertDialogContent`", "`\"default\"` · `\"sm\"`", "`\"default\"` (448, centered 384; sm 320)"],
            ["tone", "`AlertDialogMedia`", "neutral · brand · accent · success · info · warning · destructive", "`\"neutral\"`"],
            ["variant", "`AlertDialogAction`", "Button's variants", "`\"default\"`"],
            ["onClick", "`AlertDialogAction`", "a function; when it returns a promise the alert waits for it, and stays open on a rejection or `false`", "—"],
            ["loading", "`AlertDialogAction`", "`true` · `false`: your own work state; the action loads and your code closes the alert", "—"],
            ["loadingText", "`AlertDialogAction`", "text announced when the work starts", "`\"Working\"`"],
            ["variant", "`AlertDialogCancel`", "Button's variants", "`\"outline\"`"],
            ["createAlertDialogHandle()", "—", "links triggers anywhere to one alert, with a payload", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The popup is an alertdialog, named by its title and described by its description, which screen readers read as it opens. Focus starts on Cancel, wherever it sits in the footer, so Enter on a freshly opened alert never deletes anything (on the alert itself when it opens from a tap, as Dialog does); Tab stays inside, and focus returns to the trigger when it closes.",
      },
    ],
  },
  "context-menu": {
    demo: "context-menu-demo",
    usage: {
      when: "Actions on whatever was right-clicked or long-pressed: a file, a row, a canvas object. Every action in it must also be reachable another way (a button or a [Dropdown Menu](/docs/components/dropdown-menu)), since many people never right-click.",
      code: "import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from \"@/components/ui/context-menu\"\n\n<ContextMenu>\n  <ContextMenuTrigger>Right-click here</ContextMenuTrigger>\n  <ContextMenuContent>\n    <ContextMenuItem>Rename</ContextMenuItem>\n    <ContextMenuItem variant=\"destructive\">Delete</ContextMenuItem>\n  </ContextMenuContent>\n</ContextMenu>",
    },
    composition: "ContextMenu\n├── ContextMenuTrigger\n└── ContextMenuContent\n    ├── ContextMenuGroup > ContextMenuLabel\n    ├── ContextMenuItem > ContextMenuShortcut\n    ├── ContextMenuLinkItem\n    ├── ContextMenuCheckboxItem\n    ├── ContextMenuRadioGroup > ContextMenuRadioItem\n    ├── ContextMenuSeparator\n    └── ContextMenuSub\n        ├── ContextMenuSubTrigger\n        └── ContextMenuSubContent",
    keyboard: [
      ["Shift + F10 · Menu key (Windows)", "Opens the menu on the focused element, with focus on the first item."],
      ["Arrow Down · Arrow Up", "Moves through the items."],
      ["Arrow Right · Arrow Left", "Opens or closes a submenu (mirrored right to left)."],
      ["Enter · Space", "Chooses the item."],
      ["Escape · Tab · Shift + Tab", "Closes the menu; focus goes back to where it was."],
    ],
    sections: [
      {
        id: "usage",
        title: "Usage",
        text: "Wrap the area in ContextMenuTrigger: a right click opens the menu at the pointer, a long press (half a second) opens it on a phone or tablet, and Shift+F10 or the Menu key opens it from a focused element inside the area. The menu is [Dropdown Menu](/docs/components/dropdown-menu)'s, with the same parts under ContextMenu names: icons, ContextMenuShortcut, checkbox and radio items, ContextMenuSub, variant=\"destructive\", inset. The trigger is a div with no style of its own; nothing changes on it while the menu is open, and data-popup-open is there if you want the row lit.",
        points: [
          "A long press never selects the text under the finger; on a desktop the text stays selectable.",
        ],
      },
      {
        id: "list",
        title: "In a list",
        text: "Wrap each row in its own ContextMenu, so the menu acts on the row someone clicked. Put the same actions behind a visible button too (a DropdownMenu on an icon button): a context menu is a shortcut, and nothing on a phone says it is there.",
        example: "context-menu-list",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Context Menu](https://base-ui.com/react/components/context-menu); the same parts as Dropdown Menu. Our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["variant", "`ContextMenuItem`", "`default` · `destructive` (red text, for a delete)", "`default`"],
            ["inset", "`ContextMenuItem` · `ContextMenuLinkItem` · `ContextMenuCheckboxItem` · `ContextMenuRadioItem` · `ContextMenuSubTrigger`", "`boolean`: lines the text up with items that have an icon", "`false`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The popup is a menu of menuitems, menuitemcheckboxes and menuitemradios, with Dropdown Menu's keys: the arrows move, Home and End go to the ends, typing jumps to an item, ArrowRight opens a submenu and ArrowLeft closes it, Escape closes it and returns focus to where it was.",
        points: [
          "Never put an action only in a context menu. Keyboard and touch users rarely find it; keep it reachable another way, as Apple's Human Interface Guidelines ask.",
          "A keyboard opens it with Shift+F10 or the Menu key, which reach only a focused element: put the trigger around rows that hold a link or button, or give the area tabIndex={0} and a focus style.",
          "A Mac has no such key: without VoiceOver (which opens it with VO+Shift+M) a keyboard user there cannot open a context menu at all, one more reason to keep its actions in a visible control.",
          "A context menu has no button to take its name from, so give ContextMenuContent an aria-label that says what it acts on (aria-label=\"Q3 report.pdf\"). Without one a screen reader says only \"menu\", and in development the console says so.",
          "Screen readers skip the shortcut text; the item carries the keys as aria-keyshortcuts instead.",
        ],
      },
    ],
  },
  "dropdown-menu": {
    demo: "dropdown-menu-demo",
    usage: {
      when: "A list of actions opened from a button: Edit, Duplicate, Delete, with icons, shortcuts, check and radio items and submenus. For picking a value use a [Select](/docs/components/select); for site navigation, a [Navigation Menu](/docs/components/navigation-menu); for actions on a right click, a [Context Menu](/docs/components/context-menu).",
      code: "import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from \"@/components/ui/dropdown-menu\"\n\n<DropdownMenu>\n  <DropdownMenuTrigger render={<Button variant=\"outline\" />}>Options</DropdownMenuTrigger>\n  <DropdownMenuContent>\n    <DropdownMenuItem>Duplicate</DropdownMenuItem>\n    <DropdownMenuItem variant=\"destructive\">Delete</DropdownMenuItem>\n  </DropdownMenuContent>\n</DropdownMenu>",
    },
    composition: "DropdownMenu\n├── DropdownMenuTrigger\n└── DropdownMenuContent\n    ├── DropdownMenuGroup > DropdownMenuLabel\n    ├── DropdownMenuItem > DropdownMenuShortcut\n    ├── DropdownMenuLinkItem\n    ├── DropdownMenuCheckboxItem\n    ├── DropdownMenuRadioGroup > DropdownMenuRadioItem\n    ├── DropdownMenuSeparator\n    └── DropdownMenuSub\n        ├── DropdownMenuSubTrigger\n        └── DropdownMenuSubContent",
    keyboard: [
      ["Enter · Space · Arrow Down", "Opens the menu from its button."],
      ["Arrow Down · Arrow Up", "Moves through the items; a letter jumps to the next item starting with it."],
      ["Arrow Right · Arrow Left", "Opens or closes a submenu (mirrored right to left)."],
      ["Enter · Space", "Chooses the item."],
      ["Escape", "Closes the menu; focus goes back to the button."],
    ],
    sections: [
      {
        id: "usage",
        title: "Usage",
        text: "Pass the control the trigger should look like through render: render={<Button variant=\"outline\" />}. The menu opens 6px below it, its start edge on the trigger's, at least as wide as the trigger, and the trigger keeps its hover fill while the menu is open. An icon goes first in an item and takes the muted color; DropdownMenuShortcut goes last, in muted text (\"⇧⌘P\", \"Ctrl+K\", \"F2\"). A DropdownMenuSub opens beside its row, its first item level with it. variant=\"destructive\" turns an item's text and icon red; put it last, after a separator. inset on an item, label or sub-trigger without an icon lines its text up with the rows that have one.",
        points: [
          "A menu holds actions. To pick a value for a form, use [Select](/docs/components/select); to switch views, [Tabs](/docs/components/tabs) or a [Segmented Control](/docs/components/segmented-control).",
        ],
      },
      {
        id: "checkboxes",
        title: "Checkbox and radio items",
        text: "DropdownMenuCheckboxItem turns a setting on or off and the menu stays open, so someone can change several in a row; DropdownMenuRadioItem in a DropdownMenuRadioGroup picks one. The check and the dot sit in a column at the start of the row, as in macOS and Windows menus, so the state reads first and the checks line up; give a label or a plain item beside them inset, so its text starts on the same line. A DropdownMenuLabel inside a group names it for screen readers.",
        example: "dropdown-menu-checkboxes",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled item fades and does nothing, but the arrow keys still reach it, so a keyboard user learns it exists. Say why in the item's text when it is short (\"Team (Business plan)\").",
        example: "dropdown-menu-disabled",
      },
      {
        id: "links",
        title: "Links",
        text: "An item that goes to a page is a DropdownMenuLinkItem: a real link, so Cmd/Ctrl-click, a middle click and \"Open in new tab\" work, which an item with onClick cannot do. It looks like any item and closes the menu when clicked. With a router, render its link: render={<Link href=\"/docs/cli\" />}. Keep DropdownMenuItem for actions that stay on the page.",
        example: "dropdown-menu-links",
      },
      {
        id: "toolbar",
        title: "In a toolbar",
        text: "In a [Toolbar](/docs/components/toolbar), render ToolbarButton as the trigger: it stays in the toolbar's arrow-key order, and Enter, Space or ArrowDown opens the menu. At the end of a bar, align=\"end\" keeps the menu under it.",
        example: "dropdown-menu-toolbar",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Menu](https://base-ui.com/react/components/menu) (open, onOpenChange, side, align, sideOffset…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["variant", "`DropdownMenuItem`", "`default` · `destructive` (red text, for a delete)", "`default`"],
            ["inset", "`DropdownMenuItem` · `DropdownMenuLinkItem` · `DropdownMenuCheckboxItem` · `DropdownMenuRadioItem` · `DropdownMenuSubTrigger`", "`boolean`: lines the text up with items that have an icon", "`false`"],
            ["closeOnClick", "`DropdownMenuLinkItem`", "`boolean`: a link closes the menu (Base UI keeps it open)", "`true`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The trigger is a button with aria-haspopup and aria-expanded; the popup is a menu of menuitems, menuitemcheckboxes and menuitemradios. Enter, Space or ArrowDown open it on the first item, ArrowUp on the last; the arrows move, Home and End go to the ends, typing jumps to an item, ArrowRight opens a submenu and ArrowLeft closes it. Escape closes the menu and returns focus to the trigger; Tab closes it and moves on.",
        points: [
          "An icon-only trigger needs aria-label.",
          "Screen readers skip the shortcut text; the item carries the keys as aria-keyshortcuts (\"Meta+D\") instead, so a screen reader never says \"Duplicate command D\".",
          "Shortcuts shown in a menu are a promise: wire the keys themselves in your app.",
          "Show the keys of the platform the reader is on: ⌘ exists only on a Mac. Pass the text for each, e.g. isMac ? \"⌘D\" : \"Ctrl+D\" (isMac from /Mac|iPhone|iPad/.test(navigator.platform), read after mount), as VS Code and Linear do. aria-keyshortcuts follows the text.",
        ],
      },
    ],
  },
  toolbar: {
    demo: "toolbar-demo",
    usage: {
      when: "A row of tools for one area: an editor's formatting, a canvas's actions. One Tab stop, arrows between the tools. For two or three buttons, a [Button Group](/docs/components/button-group) is enough.",
      code: "import { Toolbar, ToolbarButton, ToolbarSeparator } from \"@/components/ui/toolbar\"\n\n<Toolbar aria-label=\"Formatting\">\n  <ToolbarButton aria-label=\"Bold\"><BoldIcon /></ToolbarButton>\n  <ToolbarSeparator />\n  <ToolbarButton>Share</ToolbarButton>\n</Toolbar>",
    },
    composition: "Toolbar\n├── ToolbarGroup\n│   ├── ToolbarButton\n│   ├── ToolbarToggle\n│   ├── ToolbarToggleGroup > ToolbarToggleItem\n│   └── ToolbarLink\n└── ToolbarSeparator",
    keyboard: [
      ["Tab", "Moves into the toolbar, then out of it."],
      ["Arrow Left · Arrow Right", "Moves between the tools (Up and Down when vertical; mirrored right to left)."],
      ["Home · End", "The first or last tool."],
      ["Enter · Space", "Presses the focused tool."],
    ],
    sections: [
      {
        id: "variants",
        title: "Variants",
        text: "By default the toolbar has no surface of its own, so it sits in a card header or an editor's frame. variant=\"outline\" draws the bar with the outline [Button](/docs/components/button)'s edge; variant=\"soft\" raises it, for a toolbar that floats over content. The items stay the same in all three. A toolbar wider than its container never wraps: it scrolls sideways, with no scrollbar, and fades out at each edge that hides items; the focused item stays in view.",
        example: "toolbar-variants",
      },
      {
        id: "vertical",
        title: "Vertical",
        text: "orientation=\"vertical\" stacks the items, and the arrow keys go up and down. In a container with a height (a full-height side rail) it scrolls up and down when the items do not fit, with a fade at the top and bottom. size sets the size of every item: Button's 28 · 32 · 36 · 40. A ToolbarButton or ToolbarLink with size=\"icon\" is the square icon-only button of the toolbar's size; a toggle group takes the toolbar's orientation.",
        example: "toolbar-vertical",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled item fades and does nothing, but stays in the arrow-key order and keeps pointer events, so a [Tooltip](/docs/components/tooltip) around it can say why.",
        example: "toolbar-disabled",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Toolbar](https://base-ui.com/react/components/toolbar) (orientation, loop…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["size", "`Toolbar`", "`xs` · `sm` · `default` · `lg`, for every tool", "`default`"],
            ["variant", "`ToolbarButton` · `ToolbarLink`", "`ghost` · `outline` · `soft`", "`ghost`"],
            ["disabled", "`ToolbarButton`", "`boolean`: stays reachable by the arrows so a Tooltip can say why", "`false`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Tab enters the toolbar once, on the first item that is not disabled and afterwards on the one focused last, and the arrow keys move across every item, the toggle groups' and links included; Home and End go to the ends, and Tab again leaves it. Screen readers hear the toolbar's name, then each item.",
        points: [
          "Name the toolbar with aria-label, e.g. \"Text formatting\"; a development warning says when it has none.",
          "Naming each toggle group (\"Style\", \"Alignment\") helps a screen reader say where focus is; give every icon-only item an aria-label.",
          "Use ToolbarLink for a link, so it joins the arrow-key order; a plain <a> inside would be a second tab stop.",
          "Use a toolbar for three or more controls; for two or three toggles alone, a [Toggle Group](/docs/components/toggle-group) is enough.",
        ],
      },
    ],
  },
  "native-select": {
    demo: "native-select-demo",
    usage: {
      when: "The browser's own select, styled: on phones it opens the system's list. Choose it for long or plain lists in forms that must work everywhere; for icons, groups with styling or search, use a [Select](/docs/components/select) or [Combobox](/docs/components/combobox).",
      code: "import { NativeSelect, NativeSelectOption } from \"@/components/ui/native-select\"\n\n<NativeSelect aria-label=\"Country\" defaultValue=\"ch\">\n  <NativeSelectOption value=\"ch\">Switzerland</NativeSelectOption>\n  <NativeSelectOption value=\"de\">Germany</NativeSelectOption>\n</NativeSelect>",
    },
    composition: "NativeSelect\n├── NativeSelectOptGroup\n│   └── NativeSelectOption\n└── NativeSelectOption",
    keyboard: [
      ["Tab", "Moves to the select."],
      ["Arrow Down · Arrow Up", "Changes the value (on some systems, opens the list)."],
      ["Space · Alt + Arrow Down", "Opens the system's list."],
      ["A letter", "Jumps to the next option starting with it."],
    ],
    sections: [
      {
        id: "when",
        title: "When to use it",
        text: "The styles reach only the closed control; the open list is the system's: a wheel on iOS, a sheet on Android, a menu on the desktop. That list is large, familiar and fast on every device, it handles hundreds of options, and the select works before JavaScript loads and submits with the form like any other field. Use it when the options are plain text; options with icons, descriptions or a search need a custom select.",
        points: [
          "Options are NativeSelectOption and NativeSelectOptGroup: <option> and <optgroup> with a data-slot, so plain ones work too.",
          "className styles the select's surface, which owns the layout. It is as wide as its longest option; className=\"w-full\" fills the container.",
          "Keep it out of a [Toolbar](/docs/components/toolbar): a toolbar moves focus with the arrow keys, and on a closed select the same keys change the value.",
        ],
      },
      {
        id: "variants",
        title: "Variants",
        text: "soft, the default, is [Input](/docs/components/input)'s surface, so a select in a form matches the fields around it. variant=\"outline\" and variant=\"secondary\" are the outline and secondary [Button](/docs/components/button) surfaces, for a select on its own: a sort, a filter, a table's page size. Beside an Input in a form they would not match.",
        example: "native-select-variants",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "Button's and Input's four heights, 28 · 32 · 36 · 40, so a select lines up with a button or a field of the same size. shape=\"pill\" rounds both ends.",
        example: "native-select-sizes",
      },
      {
        id: "placeholder-and-groups",
        title: "Placeholder and groups",
        text: "A first option with value=\"\" and disabled is a placeholder: it shows in the muted color until someone makes a choice, and nobody can pick it again. An empty option that is not disabled (\"All countries\") is a real choice and keeps the full color. With required, the form will not submit while it is chosen. NativeSelectOptGroup labels a group of options in the open list.",
        example: "native-select-groups",
      },
      {
        id: "button-group",
        title: "In a group",
        text: "In a [Button Group](/docs/components/button-group) a select joins its neighbors like a field: one shape, square corners where they meet and one line at each seam. Beside an Input it keeps its width and the Input takes the rest; give the group a width (w-full). An outline select shares its border with outline buttons.",
        example: "native-select-group",
      },
      {
        id: "invalid",
        title: "Invalid",
        text: "In an invalid [Field](/docs/components/field) the edge and the focus outline turn red, and FieldError says why, with an icon and words.",
        example: "native-select-invalid",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled select fades, does not open, and the form leaves it out, as with a native one. Tab skips it, so a tooltip could never say why: put the reason in a FieldDescription under it, where everyone sees it, phones included.",
        example: "native-select-disabled",
      },
      {
        id: "api",
        title: "API",
        text: "A native select element; every select attribute passes through. Our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["variant", "`NativeSelect`", "`soft` · `outline` · `secondary`", "`soft`"],
            ["size", "`NativeSelect`", "`xs` · `sm` · `default` · `lg`", "`default`"],
            ["shape", "`NativeSelect`", "`default` · `pill`", "`default`"],
            ["onValueChange", "`NativeSelect`", "`(value: string) => void`", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "It is the browser's own select, so every screen reader, keyboard and switch device already knows it: Space or Alt+Down opens it, arrows move, typing jumps to an option. Screen readers hear the label, \"pop-up button\" or \"combo box\", and the chosen option.",
        points: [
          "Give it a label: a FieldLabel in a Field, or aria-label when it stands alone (\"Sort by\").",
          "Text is 16px on phones, so iOS does not zoom the page in when it opens.",
          "The open list takes no styles, so never rely on color or icons there; the text carries the meaning.",
        ],
      },
    ],
  },
  "radio-group": {
    demo: "radio-group-demo",
    usage: {
      when: "One choice out of a few, all visible at once. For more than about seven options use a [Select](/docs/components/select); for an on/off choice, a [Checkbox](/docs/components/checkbox) or [Switch](/docs/components/switch); for switching views, a [Segmented Control](/docs/components/segmented-control).",
      code: "import { RadioGroup, RadioGroupItem } from \"@/components/ui/radio-group\"\nimport { Field, FieldLabel } from \"@/components/ui/field\"\n\n<RadioGroup defaultValue=\"email\" aria-label=\"Contact by\">\n  <Field orientation=\"horizontal\">\n    <RadioGroupItem value=\"email\" />\n    <FieldLabel>Email</FieldLabel>\n  </Field>\n</RadioGroup>",
    },
    keyboard: [
      ["Tab", "Moves into the group, onto the chosen radio."],
      ["Arrow keys", "Move to the next or previous radio and choose it (mirrored right to left)."],
      ["Space", "Chooses the focused radio."],
    ],
    sections: [
      {
        id: "descriptions",
        title: "Descriptions",
        text: "Put a FieldDescription in an item's FieldItem, under its label: it lines up with the label's text, and a screen reader reads it after the label. Items move 16 apart instead of 12.",
        example: "radio-group-descriptions",
      },
      {
        id: "horizontal",
        title: "Horizontal",
        text: "orientation=\"horizontal\" puts the items in a row, 24 apart, and the legend on its own line above. Keep it to two or three short options; a longer list reads better stacked.",
        example: "radio-group-horizontal",
      },
      {
        id: "invalid",
        title: "Invalid",
        text: "The Field around the group holds one error for all of it. An invalid group rings every radio in red; red is never the only signal, so pair it with a [FieldError](/docs/components/field) that says what to do.",
        example: "radio-group-invalid",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled option fades with its label, and nobody can pick it. Arrow keys still land on it, without selecting it, and it keeps pointer events, so a [Tooltip](/docs/components/tooltip) around the radio can say why, on hover and on keyboard focus. disabled on the RadioGroup turns off every option.",
        example: "radio-group-disabled",
      },
      {
        id: "read-only",
        title: "Read-only",
        text: "readOnly shows a value someone else controls. Unlike disabled, it stays at full strength and a form submits it; it cannot change, so it drops the pointer and the hover. Screen readers hear \"read-only\". Say who controls it in a FieldDescription.",
        example: "radio-group-read-only",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's RadioGroup](https://base-ui.com/react/components/radio-group) and Radio (value, defaultValue, onValueChange, name, disabled, readOnly…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["orientation", "`RadioGroup`", "`vertical` · `horizontal`: the arrows follow it", "`vertical`"],
            ["disabled", "`RadioGroupItem`", "`boolean`: stays reachable by the arrows so a Tooltip can say why", "`false`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Screen readers hear the legend when focus enters the group, then the label, whether it is chosen, and its place in the group. Tab enters on the chosen option; arrow keys move and choose.",
        points: [
          "Put each option in a FieldItem with a FieldLabel: the label names the radio and a click on its text picks it. A Field around the group holds its validity and one FieldError. Outside a Field, a [Label](/docs/components/label) after the radio with htmlFor works too.",
          "Name the group with a FieldLegend inside it, or aria-label when the heading is elsewhere.",
          "The circle is 16px; the area that takes a click is 24px, and the whole label.",
          "Once one option is chosen, one always is: use radios when the choice is required, a Checkbox when it can be undone.",
        ],
      },
    ],
  },
  tooltip: {
    demo: "tooltip-demo",
    usage: {
      when: "A short text that appears on hover or focus: what an icon button does, why something is disabled. Never the only place for something important: phones have no hover. For a panel with buttons or fields, use a [Popover](/docs/components/popover).",
      code: "import { Tooltip, TooltipContent, TooltipTrigger } from \"@/components/ui/tooltip\"\n\n<Tooltip>\n  <TooltipTrigger render={<Button size=\"icon\" aria-label=\"Copy\" />}><CopyIcon /></TooltipTrigger>\n  <TooltipContent>Copy</TooltipContent>\n</Tooltip>",
    },
    composition: "TooltipProvider\n└── Tooltip\n    ├── TooltipTrigger\n    └── TooltipContent",
    keyboard: [
      ["Tab", "Focusing the trigger shows the tooltip."],
      ["Escape", "Hides it."],
    ],
    sections: [
      {
        id: "sides",
        title: "Placement",
        text: "side sets where it opens: top (the default), bottom, inline-start or inline-end. It flips when there is no room. inline-start and inline-end follow Base UI's DirectionProvider, so a right-to-left app wraps its root in <DirectionProvider direction=\"rtl\"> beside dir=\"rtl\".",
        example: "tooltip-sides",
      },
      {
        id: "disabled",
        title: "On a disabled button",
        text: "A disabled [Button](/docs/components/button) stays focusable and keeps pointer events, so a tooltip can say why it is disabled, on hover and on focus.",
        example: "tooltip-disabled",
      },
      {
        id: "api",
        title: "API",
        text: "[Base UI's Tooltip](https://base-ui.com/react/components/tooltip) (open, onOpenChange, delay, side, align…); our additions:",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["type", "`Tooltip`", "`description` (adds to the trigger's name) · `label` (is its name)", "`description`"],
            ["shortcut", "`TooltipContent`", "a keyboard shortcut shown beside the text", "—"],
            ["delay", "`TooltipProvider`", "ms before a tooltip opens; tooltips inside switch at once", "`0`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Screen readers hear the tooltip when the trigger takes focus, before it shows. Escape closes it, and the pointer can move onto it without closing it.",
        points: [
          "By default it describes a control and the control keeps its own name. On an icon-only button, type=\"label\" makes the tooltip its name instead, so it needs no aria-label and a reader hears it once.",
          "A shortcut goes in shortcut (\"⌘B\"): it shows on screen but stays out of the name. Give it to screen readers as aria-keyshortcuts on the trigger (\"Meta+B\").",
          "Wrap a toolbar or the app in TooltipProvider: one tooltip shows at a time, and moving along the row switches at once.",
          "Keep it short and plain. No links, buttons or other controls inside; use a [Popover](/docs/components/popover) for those.",
          "It opens on hover and focus, not on a tap, so never put the only copy of something important in it. On touch screens nobody sees it.",
          "Put it on something focusable, such as a button or a link, so keyboard users reach it.",
        ],
      },
    ],
  },
  separator: {
    demo: "separator-demo",
    usage: {
      when: "Draws a line between two pieces of content: sections of a page, links in a row, rows of a list. Between the fields of a form, use FieldSeparator from [Field](/docs/components/field), which can carry text; inside a [Dropdown Menu](/docs/components/dropdown-menu), a [Toolbar](/docs/components/toolbar) or a [Button Group](/docs/components/button-group), use that component's own separator.",
      code: "import { Separator } from \"@/components/ui/separator\"\n\n<Separator />",
    },
    sections: [
      {
        id: "vertical",
        title: "Vertical",
        text: "orientation=\"vertical\" turns the line upright. It takes the height of the row it sits in, so the row is a flex box, here 20px tall with three links.",
        example: "separator-vertical",
      },
      {
        id: "menu",
        title: "Between blocks",
        text: "Between blocks of two lines a vertical separator is as tall as the tallest block. On a phone the blocks wrap and the example hides the lines.",
        example: "separator-menu",
      },
      {
        id: "list",
        title: "Between rows",
        text: "A horizontal separator between the rows of a list. The rows already say where one ends, so each line takes aria-hidden and a screen reader skips it.",
        example: "separator-list",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "A separator has no start or end side, so a right-to-left page needs nothing from it.",
        example: "separator-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Separator takes className and the props of [Base UI's Separator](https://base-ui.com/react/components/separator), which renders a div.",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["orientation", "`horizontal` · `vertical`", "The direction of the line. `horizontal` by default: 1px tall and as wide as its container. `vertical` is 1px wide and as tall as its flex row."],
            ["className", "`string` · `(state) => string`", "Your classes, merged over ours. `bg-*` changes the color, `my-*` or `mx-*` the space around the line."],
            ["render", "`ReactElement` · `(props, state) => ReactElement`", "Another element in place of the div, with the same props."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Separator is a div with role=\"separator\" and aria-orientation, from Base UI.",
        points: [
          "A screen reader announces it as a separator between the two pieces of content. When the line only decorates, such as between the rows of a list, pass aria-hidden so the reader skips it.",
          "Nothing focuses it and no key acts on it.",
          "The line uses --border, which is fainter than 3:1 on the page. WCAG asks for no contrast from a line that only groups content, so the content around it must make sense without the line.",
          "In Windows High Contrast the line takes the system's text color, so it stays visible.",
        ],
      },
    ],
  },
  skeleton: {
    demo: "skeleton-demo",
    usage: {
      when: "Holds the place of content that is loading, in its shape, so the page does not jump when the content arrives. For a task with a known length use [Progress](/docs/components/progress); for a short wait with no shape to show, such as a button that saves, a [Spinner](/docs/components/spinner).",
      code: "import { Skeleton } from \"@/components/ui/skeleton\"\n\n<Skeleton className=\"h-4 w-48\" />",
    },
    sections: [
      {
        id: "text",
        title: "Text",
        text: "Lines of a paragraph. Each line is h-4, close to the height of 14px text, and the last one is shorter, as real text ends.",
        example: "skeleton-text",
      },
      {
        id: "card",
        title: "Card",
        text: "The [Card](/docs/components/card) is real and only its content waits: a title, a line under it and a 16:9 picture. The edge of the card stays where it is when the content arrives.",
        example: "skeleton-card",
      },
      {
        id: "form",
        title: "Form",
        text: "Each block takes the height of what replaces it: h-4 for a label, h-9 and rounded-lg for a 36px [Input](/docs/components/input) or [Button](/docs/components/button).",
        example: "skeleton-form",
      },
      {
        id: "table",
        title: "Table",
        text: "Rows of a table that is loading. The first cell fills the row and the other two have a set width, so the columns line up.",
        example: "skeleton-table",
      },
      {
        id: "loaded",
        title: "Loading, then content",
        text: "The skeleton and the content have the same size, 40px tall here, so the swap moves nothing. The region carries aria-busy while it loads, and a visually hidden role=\"status\" line tells a screen reader when the content is there. Press the button to switch between the two.",
        example: "skeleton-loaded",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "A skeleton follows the layout around it: under dir=\"rtl\" the avatar sits on the right and the lines start from it.",
        example: "skeleton-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Skeleton is a div and takes every prop of one. It has no props of its own: className gives it a size and a shape.",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["className", "`string`", "The size and the shape: `h-4 w-48` for a line of text, `size-10 rounded-full` for an avatar, `aspect-video w-full rounded-lg` for a picture. The corners are `rounded-md` (6px) by default."],
            ["aria-hidden", "`boolean`", "`true` by default, so a screen reader skips the block. Pass `false` only when the block holds something a reader must hear."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A skeleton is a picture of content that is not there yet, so a screen reader skips it.",
        points: [
          "Every Skeleton has aria-hidden. Say that the content is loading once: aria-busy on the region, and a visually hidden text such as \"Loading profile\".",
          "When the content arrives, a screen reader does not notice by itself. A role=\"status\" line that changes to \"Profile loaded\" says it, or focus moves to the new content.",
          "The block pulses between full and half strength. When the system asks for reduced motion the pulse stops and the block stays.",
          "In Windows High Contrast the fill is gone, so the block keeps an outline in the system's gray text color.",
          "Give the skeleton the size of the real content. A skeleton of another height moves the page when the content arrives, which is what it is there to prevent.",
        ],
      },
    ],
  },
  spinner: {
    demo: "spinner-demo",
    usage: {
      when: "Shows that work is going on when nobody knows how long it takes: a payment, a check, a list that loads. For a task with a known length use [Progress](/docs/components/progress); for content with a known shape, a [Skeleton](/docs/components/skeleton); inside a [Button](/docs/components/button), the button's own loading prop.",
      code: "import { Spinner } from \"@/components/ui/spinner\"\n\n<Spinner />",
    },
    sections: [
      {
        id: "alone",
        title: "On its own",
        text: "With no text beside it the spinner is the whole message. Its name is \"Loading\"; aria-label says what is loading, here \"Loading comments\".",
        example: "spinner-alone",
      },
      {
        id: "size",
        title: "Size",
        text: "A size-* class sets the size: 12, 16 (the default), 20, 24 and 32px here. The line follows the size, 1.5px below 24px and thicker from there up, as Lucide's icons. The spinner reads the size from className, so a size behind a breakpoint (md:size-6) keeps the line of the base size.",
        example: "spinner-size",
      },
      {
        id: "color",
        title: "Color",
        text: "The arc takes the text color. Set a text-* class on the spinner or on the element that holds it.",
        example: "spinner-color",
      },
      {
        id: "button",
        title: "Button",
        text: "A Button draws this spinner itself. Its loading prop keeps the button's width, blocks a second press, and tells a screen reader that work has started, so do not put a Spinner inside a Button by hand. Press Save changes to see it for two seconds.",
        example: "spinner-button",
      },
      {
        id: "badge",
        title: "Badge",
        text: "A spinner before the label of a [Badge](/docs/components/badge) for a status that is still changing. The badge sizes it to 12px. The label already says what is going on, so the spinner takes aria-hidden.",
        example: "spinner-badge",
      },
      {
        id: "input-group",
        title: "Input Group",
        text: "At the end of an [Input Group](/docs/components/input-group) while the page checks what the field holds. The spinner's name says what the check is.",
        example: "spinner-input-group",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the spinner sits on the right of its text. It turns clockwise in both directions.",
        example: "spinner-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Spinner is an svg and takes every prop of one. To draw another icon, edit the path in components/ui/spinner.tsx: the file is yours.",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["className", "`string`", "A `size-*` class for the size (16px without one) and a `text-*` class for the color."],
            ["aria-label", "`string`", "The name a screen reader says. `Loading` by default; pass your own to say what is loading, or to translate it."],
            ["aria-hidden", "`boolean`", "`true` when a text beside the spinner already says what is loading."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Spinner is an svg with role=\"status\" and the name \"Loading\".",
        points: [
          "A screen reader reads the name when it reaches the spinner. It does not announce a spinner that only appears, so when the wait matters, put the words in a role=\"status\" element that is on the page before the text changes, as the first example does, or use a [Toast](/docs/components/toast).",
          "Beside a text that says the same thing, pass aria-hidden, or a screen reader hears it twice.",
          "When the system asks for reduced motion the arc turns once in two seconds, half the speed. It never stops, because a still arc no longer reads as work in progress.",
          "The arc is the text color, so it keeps the contrast of the text around it and stays visible in Windows High Contrast.",
          "A spinner says nothing about how long the wait is. After about ten seconds, say what is happening in words or show [Progress](/docs/components/progress).",
        ],
      },
    ],
  },
  kbd: {
    demo: "kbd-demo",
    usage: {
      when: "Shows which key to press: a shortcut beside a command, the keys that move through a list, a hint in a search field. Kbd only shows the keys, your code listens for them. A [Tooltip](/docs/components/tooltip) draws one from its shortcut prop, and a [Dropdown Menu](/docs/components/dropdown-menu) a plain one from DropdownMenuShortcut at the end of a row.",
      code: "import { Kbd, KbdGroup } from \"@/components/ui/kbd\"\n\n<KbdGroup>\n  <Kbd>Ctrl</Kbd>\n  <Kbd>K</Kbd>\n</KbdGroup>",
    },
    sections: [
      {
        id: "group",
        title: "Group",
        text: "KbdGroup holds the keys of one shortcut, 4px apart, and keeps them on one line inside a sentence. Put a plus sign between keys pressed together and nothing between keys pressed one after another.",
        example: "kbd-group",
      },
      {
        id: "icons",
        title: "Icons",
        text: "An icon in a cap is 12px: arrows for Up and Down, a return sign for Enter. The word for the key sits beside the icon in a visually hidden span, so a screen reader says \"Up\" and never skips the key.",
        example: "kbd-icons",
      },
      {
        id: "plain",
        title: "Plain",
        text: "variant=\"plain\" drops the fill, the edge and the padding and leaves the key as text. Use it at the end of a row that changes its background under the pointer, where a cap would be a second box on the fill. The items of a [Dropdown Menu](/docs/components/dropdown-menu) and a [Command](/docs/components/command) draw their keys this way.",
        example: "kbd-plain",
      },
      {
        id: "button",
        title: "Button",
        text: "Inside a [Button](/docs/components/button) the key is plain text in the label's color, so nothing sits on the button's fill when the pointer changes it. The key is part of the button's name: this one is \"Accept Enter\".",
        example: "kbd-button",
      },
      {
        id: "tooltip",
        title: "Tooltip",
        text: "Inside a TooltipContent the caps take the tooltip's light text on its dark fill. Hover or focus a button to see its name and its keys.",
        example: "kbd-tooltip",
      },
      {
        id: "input-group",
        title: "Input Group",
        text: "At the end of an [Input Group](/docs/components/input-group), the shortcut that focuses the field. The cap sits as far from the field's end as from its top and bottom. aria-keyshortcuts on the input tells a screen reader the same keys.",
        example: "kbd-input-group",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Key names stay as the keyboard prints them. In right-to-left text, dir=\"ltr\" on the KbdGroup keeps Ctrl before K.",
        example: "kbd-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Both parts are kbd elements and take every prop of one. Kbd adds variant: `default` is the cap, `plain` is the key as text with no fill, edge or padding.",
        table: {
          head: ["Part", "Element", "What it does"],
          rows: [
            ["Kbd", "`kbd`", "One key as a cap, 20px tall and at least 20px wide, or as plain text with `variant=\"plain\"`. The children are the key's name, a symbol or an icon."],
            ["KbdGroup", "`kbd`", "The keys of one shortcut in a row. HTML writes a key combination as a kbd around kbds, and this is that outer one."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Kbd is the HTML kbd element. It has no role, so a screen reader reads its text with the sentence around it.",
        points: [
          "Screen readers say symbols such as ⌘, ⇧ and ↵ in different ways, or not at all. Hide the symbol with aria-hidden and add the word in a visually hidden span, as the first example does.",
          "Kbd shows a shortcut and never listens for one. On the control the shortcut acts on, aria-keyshortcuts gives a screen reader the keys.",
          "The cap's text keeps 4.5:1 on the page, a card, a muted surface, a popup and a tooltip, in both modes.",
          "In Windows High Contrast the cap keeps a border in the system's text color.",
          "Not every visitor has the same keys: Ctrl on Windows is ⌘ on a Mac. Show the keys of the visitor's system once the page knows it.",
        ],
      },
    ],
  },
  "aspect-ratio": {
    demo: "aspect-ratio-demo",
    usage: {
      when: "Keeps a picture, a video or a map at one shape while its width follows the layout, and holds its place before it loads. For one fixed shape, Tailwind's aspect-video or aspect-square on the image does the same with no component; use AspectRatio when the ratio is a number that comes from data. An [Avatar](/docs/components/avatar) is for a person's photo, a [Card](/docs/components/card) takes an image as its first child.",
      code: "import { AspectRatio } from \"@/components/ui/aspect-ratio\"\n\n<AspectRatio ratio={16 / 9}>\n  <img src=\"/photo.jpg\" alt=\"A team at work\" className=\"size-full object-cover\" />\n</AspectRatio>",
    },
    sections: [
      {
        id: "square",
        title: "Square",
        text: "ratio={1}, which is also the default. object-cover on the image crops it to the square from its center.",
        example: "aspect-ratio-square",
      },
      {
        id: "portrait",
        title: "Portrait",
        text: "ratio={9 / 16} is taller than wide, the shape of a phone screen. A ratio below 1 is always a portrait.",
        example: "aspect-ratio-portrait",
      },
      {
        id: "grid",
        title: "Grid",
        text: "Three columns of any width with every cell at 4:3. The pictures keep one height in a row on a phone and on a wide screen, whatever size the files are.",
        example: "aspect-ratio-grid",
      },
      {
        id: "content",
        title: "Other content",
        text: "The box holds anything: here the place of a video that has not loaded. AspectRatio is position: relative, so a [Badge](/docs/components/badge) with absolute sits on top of it.",
        example: "aspect-ratio-content",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "A ratio has no direction. What sits on top follows the page: end-2 puts the badge on the left under dir=\"rtl\".",
        example: "aspect-ratio-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "AspectRatio is a div and takes every prop of one.",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["ratio", "`number`", "Width divided by height: `16 / 9`, `4 / 3`, `1`. `1` by default. It reaches the CSS as the `--ratio` variable."],
            ["className", "`string`", "The rest of the look: `overflow-hidden rounded-lg` for round corners, `bg-muted` for a fill while the picture loads."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "AspectRatio is a div with no role. A screen reader meets only what is inside it.",
        points: [
          "Give the image inside an alt that says what it shows, or alt=\"\" when it only decorates.",
          "The box takes its height before the image loads, so the text below it does not move. That steadiness helps people who use a screen magnifier or read slowly.",
          "object-cover crops the picture to the box. Keep what matters away from the edges, or set object-position.",
        ],
      },
    ],
  },
  empty: {
    demo: "empty-demo",
    usage: {
      when: "Fills a list, a table, a search or a page that has nothing to show: it says what is missing, why, and what to do next. For a message about something that happened, use an [Alert](/docs/components/alert); while content loads and its shape is known, a [Skeleton](/docs/components/skeleton).",
      code: "import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from \"@/components/ui/empty\"\n\n<Empty>\n  <EmptyHeader>\n    <EmptyMedia variant=\"icon\">\n      <Inbox />\n    </EmptyMedia>\n    <EmptyTitle>No messages yet</EmptyTitle>\n    <EmptyDescription>New messages show up here.</EmptyDescription>\n  </EmptyHeader>\n  <EmptyContent>\n    <Button>Write a message</Button>\n  </EmptyContent>\n</Empty>",
    },
    composition: "Empty\n├── EmptyHeader\n│   ├── EmptyMedia\n│   ├── EmptyTitle\n│   └── EmptyDescription\n└── EmptyContent",
    sections: [
      {
        id: "outline",
        title: "Outline",
        text: "Empty has no edge of its own. The border class draws a dashed one, the look of a place where something can go: an upload, a first item.",
        example: "empty-outline",
      },
      {
        id: "background",
        title: "Background",
        text: "A bg-muted fill sets the empty state apart from the page with no edge. The icon square then takes bg-background, so it still shows on the fill.",
        example: "empty-background",
      },
      {
        id: "avatar",
        title: "Avatar",
        text: "EmptyMedia without a variant holds anything. Here it is the [Avatar](/docs/components/avatar) of the person the empty state is about.",
        example: "empty-avatar",
      },
      {
        id: "avatar-group",
        title: "Avatar Group",
        text: "A group of avatars above an invitation to add teammates. The pictures only decorate, since nobody is on the team yet, so the media takes aria-hidden.",
        example: "empty-avatar-group",
      },
      {
        id: "input-group",
        title: "Input Group",
        text: "A page that was not found, with no media: the title, one line, and a search field in an [Input Group](/docs/components/input-group) as the way out. A second EmptyDescription under the field carries a link, which is underlined.",
        example: "empty-input-group",
      },
      {
        id: "loading",
        title: "Loading",
        text: "A wait that fills the whole panel: a [Spinner](/docs/components/spinner) in the icon square, a title that says what is going on, and a way to cancel. The header has role=\"status\".",
        example: "empty-loading",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Everything is centered, so under dir=\"rtl\" only the order of the buttons changes: the main one sits on the right.",
        example: "empty-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Every part is a div and takes className and the props of one.",
        table: {
          head: ["Part", "Prop", "What it does"],
          rows: [
            ["Empty", "`className`", "The frame: centers its children, 24px of padding, 12px corners. `border` adds a dashed edge, `bg-muted` a fill. It grows to fill a flex parent."],
            ["EmptyHeader", "`className`", "Holds the media, the title and the description, 384px wide at most."],
            ["EmptyMedia", "`variant`: `default` · `icon`", "`default` holds anything: an avatar, a picture. `icon` is a 40px square for one 16px icon, hidden from a screen reader."],
            ["EmptyTitle", "`render`", "What is missing, in a few words. A div by default; `render={<h2 />}` makes it the heading its place on the page calls for."],
            ["EmptyDescription", "`className`", "Why it is empty and what to do next. A link inside is underlined."],
            ["EmptyContent", "`className`", "The way out: buttons, a field, a link, 12px apart."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Empty is plain content: no role, nothing to focus but the controls you put in it.",
        points: [
          "Give EmptyTitle a heading level with render when the empty state stands for a section of the page, so a screen reader user finds it by its heading.",
          "The icon in EmptyMedia variant=\"icon\" has aria-hidden: the title says the same in words. The default variant stays readable, so an avatar keeps its name.",
          "When a list becomes empty after an action (a filter, a delete), a screen reader does not notice by itself. Put the empty state in a role=\"status\" region that is already on the page, or move focus to its first button.",
          "Links in the description are underlined, so color is not their only sign, and they take the same focus outline as a button.",
          "In Windows High Contrast the icon square and a dashed edge keep a border in the system's text color.",
        ],
      },
    ],
  },
  item: {
    demo: "item-demo",
    usage: {
      when: "Lays out one row of content: media at the start, a title and a description, actions at the end. Use it for people, files, settings links and notifications, alone or in an ItemGroup. For a row with a form control in it (a checkbox, a switch, an input), use [Field](/docs/components/field); for a block with a header and a footer, a [Card](/docs/components/card).",
      code: "import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from \"@/components/ui/item\"\n\n<Item variant=\"outline\">\n  <ItemMedia variant=\"icon\">\n    <FileText />\n  </ItemMedia>\n  <ItemContent>\n    <ItemTitle>Quarterly report</ItemTitle>\n    <ItemDescription>Updated two days ago</ItemDescription>\n  </ItemContent>\n  <ItemActions>\n    <Button variant=\"outline\" size=\"sm\">Open</Button>\n  </ItemActions>\n</Item>",
    },
    composition: "ItemGroup\n├── Item\n│   ├── ItemHeader\n│   ├── ItemMedia\n│   ├── ItemContent\n│   │   ├── ItemTitle\n│   │   └── ItemDescription\n│   ├── ItemActions\n│   └── ItemFooter\n└── ItemSeparator",
    sections: [
      {
        id: "variant",
        title: "Variants",
        text: "variant sets the surface. default has no edge and no fill, for a row in a list or a card. outline has a 1px border, for a row that stands alone. muted has a faint fill, for a row that matters less.",
        example: "item-variant",
      },
      {
        id: "size",
        title: "Sizes",
        text: "size sets the padding and the gap: 16px around the content by default, 12px above and below at sm, 8px at xs. At xs the description drops to 12px, for a menu or a sidebar.",
        example: "item-size",
      },
      {
        id: "icon",
        title: "Icon",
        text: "ItemMedia variant=\"icon\" sizes one icon to 16px in the muted text color. Beside a title and a description the icon lines up with the title, not with the middle of the two lines.",
        example: "item-icon",
      },
      {
        id: "avatar",
        title: "Avatar",
        text: "ItemMedia without a variant holds anything, here an [Avatar](/docs/components/avatar). The name is in the title, so the avatar takes aria-hidden and a screen reader says the name once.",
        example: "item-avatar",
      },
      {
        id: "image",
        title: "Image",
        text: "ItemMedia variant=\"image\" is a 40px square that crops a picture to fill it: 32px at sm, 24px at xs. A second ItemContent hugs its text at the row's end, here for a date.",
        example: "item-image",
      },
      {
        id: "group",
        title: "Group",
        text: "ItemGroup is a list and each Item in it a list item, so a screen reader says how many rows there are. ItemSeparator draws a line between two rows. Name the group with aria-label when a heading does not.",
        example: "item-group",
      },
      {
        id: "header",
        title: "Header",
        text: "ItemHeader takes the full width above the content, and ItemFooter below it. With a picture in the header and the group laid out as a grid, each item reads as a small card.",
        example: "item-header",
      },
      {
        id: "link",
        title: "Link",
        text: "render={<a href=\"…\" />} makes the whole row one link: one Tab stop, a gray fill on hover and the focus outline around the row. Do not put buttons inside a row that is a link.",
        example: "item-link",
      },
      {
        id: "dropdown",
        title: "Dropdown Menu",
        text: "An xs Item inside a [Dropdown Menu](/docs/components/dropdown-menu) row gives the row an avatar and two lines of text. The menu row keeps its own padding and highlight, and the Item only lays out the content.",
        example: "item-dropdown",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the media moves to the right and the actions to the left on their own. A chevron that points onward is the left one there.",
        example: "item-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Every part takes className and the props of its element.",
        table: {
          head: ["Part", "Prop", "What it does"],
          rows: [
            ["Item", "`variant`: `default` · `outline` · `muted`", "The surface: none, a 1px border, or a faint fill."],
            ["Item", "`size`: `default` · `sm` · `xs`", "The padding and the gap around the content."],
            ["Item", "`render`", "Another element in place of the div: `<a href />` or `<button />` makes the whole row one control with a hover fill and a focus outline."],
            ["ItemGroup", "`div`", "A list of items (`role=\"list\"`). Rows with a border or a fill sit 8px apart; plain rows sit flush."],
            ["ItemSeparator", "the props of [Separator](/docs/components/separator)", "A line between two rows, hidden from a screen reader."],
            ["ItemMedia", "`variant`: `default` · `icon` · `image`", "`default` holds anything. `icon` sizes an icon to 16px. `image` is a square that crops a picture."],
            ["ItemContent", "`div`", "Holds the title and the description and takes the free width. A second one beside it hugs its text."],
            ["ItemTitle", "`div`", "The name of the row, 14px medium. A badge or an icon can sit beside the text."],
            ["ItemDescription", "`p`", "Muted text under the title, two lines at most. A link inside is underlined."],
            ["ItemActions", "`div`", "Buttons, a badge or a chevron at the row's end, 8px apart."],
            ["ItemHeader · ItemFooter", "`div`", "A full-width line above or below the content."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "An Item is a div with no role. Inside an ItemGroup it is a list item of that list.",
        points: [
          "A row made a link with render keeps the link role. In a group it gets a wrapper with role=\"listitem\", so the list still counts it.",
          "The name of a link row is all the text in it. Keep it short, and hide decoration such as a chevron or an avatar beside the name with aria-hidden.",
          "A link row is one control. A button inside a link is invalid HTML and a keyboard cannot reach it, so a row with its own buttons stays a div and the title becomes the link.",
          "ItemDescription cuts its text after two lines. A screen reader still reads all of it; a sighted reader does not, so keep what matters in the first two lines.",
          "ItemSeparator has aria-hidden: a list may hold only its items, and the rows already say where one ends.",
          "In Windows High Contrast every item shows its border, the default and muted ones too.",
        ],
      },
    ],
  },
  collapsible: {
    demo: "collapsible-demo",
    usage: {
      when: "Shows and hides one piece of content from one button: the rest of a list, advanced settings, a folder in a tree. For several sections under headings, where opening one can close another, use an [Accordion](/docs/components/accordion); for content that floats over the page, a [Popover](/docs/components/popover).",
      code: "import { Button } from \"@/components/ui/button\"\nimport { Collapsible, CollapsibleContent, CollapsibleTrigger } from \"@/components/ui/collapsible\"\n\n<Collapsible>\n  <CollapsibleTrigger render={<Button variant=\"ghost\" />}>Show details</CollapsibleTrigger>\n  <CollapsibleContent>Three more rows.</CollapsibleContent>\n</Collapsible>",
    },
    composition: "Collapsible\n├── CollapsibleTrigger\n└── CollapsibleContent",
    keyboard: [
      ["Tab", "Moves to the trigger, then into the content when it shows."],
      ["Enter · Space", "Shows or hides the content. Focus stays on the trigger."],
    ],
    sections: [
      {
        id: "basic",
        title: "Basic",
        text: "CollapsibleTrigger has no look of its own: render gives it one, here a ghost [Button](/docs/components/button) with a chevron. The class in-aria-expanded:rotate-180 on the icon turns it up while the content shows.",
        example: "collapsible-basic",
      },
      {
        id: "controlled",
        title: "Controlled",
        text: "open and onOpenChange keep the state in your code. Here the button's label follows it: \"Show 4 more teams\" becomes \"Show fewer teams\". Without them the collapsible keeps its own state, and defaultOpen starts it open.",
        example: "collapsible-controlled",
      },
      {
        id: "settings",
        title: "Advanced settings",
        text: "A form shows the field most people need and keeps the rest behind a button. Inside a form the trigger needs type=\"button\", or the browser submits the form.",
        example: "collapsible-settings",
      },
      {
        id: "file-tree",
        title: "File tree",
        text: "Collapsibles inside collapsibles make a file tree: each folder is a button that shows its files. Every row is a Tab stop. A tree where the arrow keys move between rows is a different widget, which YolkUI does not have yet.",
        example: "collapsible-file-tree",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "disabled on Collapsible stops it from opening. The trigger keeps focus (aria-disabled), so Tab still reaches it, and a [Tooltip](/docs/components/tooltip) around it says why.",
        example: "collapsible-disabled",
      },
      {
        id: "find",
        title: "Find in page",
        text: "hiddenUntilFound on CollapsibleContent keeps the closed content in the page as hidden=\"until-found\". The browser's find (Ctrl+F or Cmd+F) searches it and opens it on a match, and search engines index it. Search this page for \"carbon\".",
        example: "collapsible-find",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the trigger starts at the right and its chevron sits on its left. The content needs nothing.",
        example: "collapsible-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Each part takes className and the props of [Base UI's Collapsible](https://base-ui.com/react/components/collapsible).",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["defaultOpen", "Collapsible", "`boolean`", "Starts open. The collapsible then keeps its own state."],
            ["open · onOpenChange", "Collapsible", "`boolean` · `(open, details) => void`", "The state in your code. `details.cancel()` refuses a change."],
            ["disabled", "Collapsible", "`boolean`", "Stops it from opening or closing. The trigger stays focusable."],
            ["render", "CollapsibleTrigger", "`ReactElement`", "The element the trigger looks like, most often a Button. With an element that is not a button, add `nativeButton={false}`."],
            ["keepMounted", "CollapsibleContent", "`boolean`", "Keeps the closed content in the page, hidden. Without it the closed content leaves the page."],
            ["hiddenUntilFound", "CollapsibleContent", "`boolean`", "Keeps the closed content in the page so the browser's find can search and open it."],
            ["className", "CollapsibleContent", "`string` · `(state) => string`", "Your classes beside the height animation. Put padding on what is inside, not here, or the closing content stops at the padding's height."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Collapsible follows the WAI-ARIA disclosure pattern, from Base UI.",
        points: [
          "The trigger is a button with aria-expanded, and while the content shows, aria-controls points at it. A screen reader says \"collapsed\" or \"expanded\" with the button's name.",
          "The name stays the same in both states when the label does not change, which is what the pattern asks for. An icon-only trigger needs an aria-label; in development the console warns without one.",
          "When the content closes with focus inside it, focus moves to the trigger and never drops to the top of the page.",
          "The content opens over 150ms. When the system asks for reduced motion it opens at once.",
          "The content clips what is taller than it while it moves, so a focus outline on its first or last element can lose its top or bottom edge. A few pixels of padding inside the content keeps the outline whole.",
        ],
      },
    ],
  },
  drawer: {
    demo: "drawer-demo",
    usage: {
      when: "Slides a panel in from an edge of the screen for a small task or more detail, and closes with a swipe: a bottom sheet on a phone, a side panel on a wide screen. For a window in the middle of the screen use a [Dialog](/docs/components/dialog); to ask before something that cannot be undone, an [Alert Dialog](/docs/components/alert-dialog); for a small panel beside its button, a [Popover](/docs/components/popover).",
      code: "import { Button } from \"@/components/ui/button\"\nimport { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from \"@/components/ui/drawer\"\n\n<Drawer>\n  <DrawerTrigger render={<Button variant=\"outline\" />}>Open</DrawerTrigger>\n  <DrawerContent>\n    <DrawerHeader>\n      <DrawerTitle>Move goal</DrawerTitle>\n      <DrawerDescription>Set your daily activity goal.</DrawerDescription>\n    </DrawerHeader>\n    <DrawerFooter>\n      <Button>Save</Button>\n      <DrawerClose render={<Button variant=\"outline\" />}>Cancel</DrawerClose>\n    </DrawerFooter>\n  </DrawerContent>\n</Drawer>",
    },
    composition: "Drawer\n├── DrawerTrigger\n└── DrawerContent\n    ├── DrawerHeader\n    │   ├── DrawerTitle\n    │   └── DrawerDescription\n    └── DrawerFooter\n        └── DrawerClose",
    keyboard: [
      ["Enter · Space", "On the trigger: opens the drawer and moves focus into it."],
      ["Tab · Shift+Tab", "Moves through the controls inside. Focus stays in a modal drawer."],
      ["Escape", "Closes the drawer and returns focus to the trigger."],
    ],
    sections: [
      {
        id: "sides",
        title: "Position",
        text: "swipeDirection names the edge the drawer leaves through, which is also the edge it sits on: down (the default) for a bottom sheet, up, left or right. A side drawer is three quarters of a phone's width and 384px from 640px up.",
        example: "drawer-sides",
      },
      {
        id: "swipe-handle",
        title: "Swipe handle",
        text: "showSwipeHandle draws a small bar on the drawer's swipe edge, a sign that a swipe moves it. The whole drawer takes the swipe, with or without the bar.",
        example: "drawer-swipe-handle",
      },
      {
        id: "scroll",
        title: "Scrolling content",
        text: "A long body scrolls between a header and a footer that stay in place. Make the scroll box a flex item with flex-1 overflow-y-auto, and give it tabIndex={0} and a name so a keyboard can scroll it. A bottom drawer stops 96px short of the top of the screen.",
        example: "drawer-scroll",
      },
      {
        id: "nested",
        title: "Nested",
        text: "A drawer can open another. The first one steps back, 5% smaller and dimmed, with 16px of it showing above the second, and comes forward when the second closes.",
        example: "drawer-nested",
      },
      {
        id: "non-modal",
        title: "Non-modal",
        text: "modal={false} draws no backdrop and leaves the page usable while the drawer is open: an inspector beside a canvas. disablePointerDismissal keeps it open when someone clicks the page. modal=\"trap-focus\" keeps focus inside and still leaves the page to the pointer.",
        example: "drawer-non-modal",
      },
      {
        id: "snap-points",
        title: "Snap points",
        text: "snapPoints gives a bottom drawer heights to rest at: a fraction of the screen (1 is the full height) or a length such as \"12rem\". snapPoint and onSnapPointChange keep the current one in your code. A drawer with snap points shows the swipe handle, and the buttons here do what the swipe does for someone who cannot swipe.",
        example: "drawer-snap-points",
      },
      {
        id: "dialog",
        title: "Dialog on a wide screen",
        text: "One task in two shells: a [Dialog](/docs/components/dialog) from 768px up and a Drawer below it, picked with a media query. Both read the same open state, so resizing the window keeps the task open.",
        example: "drawer-dialog",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "left and right are sides of the screen and do not flip. In a right-to-left app a panel that sits on the right in English belongs on the left, so pass swipeDirection=\"left\". The text inside follows dir=\"rtl\" on DrawerContent.",
        example: "drawer-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Each part takes className and the props of [Base UI's Drawer](https://base-ui.com/react/components/drawer). createDrawerHandle() links a DrawerTrigger anywhere on the page to a Drawer through their handle props.",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["swipeDirection", "Drawer", "`down` · `up` · `left` · `right`", "The edge the drawer sits on and leaves through. `down` by default."],
            ["showSwipeHandle", "Drawer", "`boolean`", "Draws the bar on the swipe edge. On by default with snap points."],
            ["open · onOpenChange", "Drawer", "`boolean` · `(open, details) => void`", "The state in your code. `defaultOpen` starts it open."],
            ["modal", "Drawer", "`true` · `false` · `trap-focus`", "`true` by default: a backdrop, a focus trap and no page scroll. `false` leaves the page usable."],
            ["disablePointerDismissal", "Drawer", "`boolean`", "Keeps the drawer open when something outside it is pressed."],
            ["snapPoints", "Drawer", "`(number | string)[]`", "Heights a bottom drawer rests at. With `snapPoint` and `onSnapPointChange` your code holds the current one."],
            ["handle", "Drawer · DrawerTrigger", "`createDrawerHandle()`", "Links a trigger outside the Drawer to it. `payload` on the trigger reaches a function child of Drawer."],
            ["render", "DrawerTrigger · DrawerClose", "`ReactElement`", "The control each one looks like, most often a Button."],
            ["className", "DrawerContent", "`string` · `(state) => string`", "The size: `h-*` and `max-h-*` for a top or bottom drawer, `w-*` for a side one. `[--drawer-inset:--spacing(2)]` floats it off the edge."],
            ["initialFocus · finalFocus", "DrawerContent", "`ref` · `function`", "Where focus goes when the drawer opens and when it closes."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Drawer is a dialog to a screen reader and follows the WAI-ARIA dialog pattern, from Base UI.",
        points: [
          "DrawerTitle names the drawer and DrawerDescription describes it. A drawer with no visible title still needs one: give DrawerTitle className=\"sr-only\". In development the console warns without it.",
          "Focus moves into the drawer when it opens and returns to the trigger when it closes. A modal drawer keeps Tab inside and hides the page behind from a screen reader.",
          "A swipe is never the only way out. Escape closes the drawer, and every drawer needs a DrawerClose button inside, since a screen reader or a switch cannot swipe. The same holds for snap points: add buttons that move between them.",
          "The swipe handle is decoration and has aria-hidden.",
          "The drawer slides over 450ms and follows the finger during a swipe. When the system asks for reduced motion it appears and leaves at once.",
          "In Windows High Contrast the drawer keeps a border in the system's text color.",
        ],
      },
    ],
  },
  sheet: {
    demo: "sheet-demo",
    usage: {
      when: "Opens a panel at an edge of the screen with the page still in view behind it: a form that edits what the page shows, filters, the details of a row. It is a [Dialog](/docs/components/dialog) in another place, so it traps focus the same way. For a panel that follows a finger and closes with a swipe, such as a bottom sheet on a phone, use a [Drawer](/docs/components/drawer).",
      code: "import { Button } from \"@/components/ui/button\"\nimport { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from \"@/components/ui/sheet\"\n\n<Sheet>\n  <SheetTrigger render={<Button variant=\"outline\" />}>Edit profile</SheetTrigger>\n  <SheetContent>\n    <SheetHeader>\n      <SheetTitle>Edit profile</SheetTitle>\n      <SheetDescription>Change your name and your photo.</SheetDescription>\n    </SheetHeader>\n    <SheetFooter>\n      <SheetClose render={<Button />}>Save</SheetClose>\n    </SheetFooter>\n  </SheetContent>\n</Sheet>",
    },
    composition: "Sheet\n├── SheetTrigger\n└── SheetContent\n    ├── SheetHeader\n    │   ├── SheetTitle\n    │   └── SheetDescription\n    └── SheetFooter\n        └── SheetClose",
    keyboard: [
      ["Enter · Space", "On the trigger: opens the sheet and moves focus to the first control inside."],
      ["Tab · Shift+Tab", "Moves through the controls inside. Focus stays in the sheet."],
      ["Escape", "Closes the sheet and returns focus to the trigger."],
    ],
    sections: [
      {
        id: "side",
        title: "Side",
        text: "side on SheetContent picks the edge: right (the default), left, top or bottom. A side sheet is as tall as the screen, three quarters of a phone's width and 384px from 640px up. A top or bottom sheet is as tall as its content and stops 96px short of the far edge.",
        example: "sheet-side",
      },
      {
        id: "no-close-button",
        title: "No close button",
        text: "showCloseButton={false} drops the × in the corner. Keep a SheetClose button in the footer then, so there is still a visible way out.",
        example: "sheet-no-close-button",
      },
      {
        id: "scroll",
        title: "Scrolling content",
        text: "Content longer than the screen scrolls inside the sheet, never the page behind. sticky top-0 on the header and sticky bottom-0 on the footer keep both in view over the list, each with bg-popover so the rows pass under them.",
        example: "sheet-scroll",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "left and right are sides of the screen and do not flip. In a right-to-left app a sheet that sits on the right in English belongs on the left, so pass side=\"left\". Inside the sheet the × follows the text direction, and closeLabel translates its name.",
        example: "sheet-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Sheet uses the parts of [Dialog](/docs/components/dialog) and takes the same props: open and onOpenChange, modal, handles from createSheetHandle(), and a SheetClose that waits for an async onClick.",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["side", "SheetContent", "`right` · `left` · `top` · `bottom`", "The edge of the screen. `right` by default."],
            ["showCloseButton", "SheetContent", "`boolean`", "The × in the corner. `true` by default."],
            ["closeLabel", "SheetContent", "`string`", "The ×'s name for a screen reader. `Close` by default."],
            ["className", "SheetContent", "`string` · `(state) => string`", "The size: `sm:max-w-md` or `w-full` for a side sheet, `max-h-*` for a top or bottom one."],
            ["open · onOpenChange", "Sheet", "`boolean` · `(open, details) => void`", "The state in your code. `defaultOpen` starts it open."],
            ["modal", "Sheet", "`true` · `false` · `trap-focus`", "`true` by default: a backdrop and a focus trap. `false` leaves the page usable and draws no backdrop."],
            ["render", "SheetTrigger · SheetClose", "`ReactElement`", "The control each one looks like, most often a Button."],
            ["onClick", "SheetClose", "`(event) => unknown`", "When it returns a promise, the button loads and the sheet closes once the work is done."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Sheet is a dialog to a screen reader and follows the WAI-ARIA dialog pattern, from Base UI.",
        points: [
          "SheetTitle names the sheet and SheetDescription describes it. A sheet with no visible title still needs one: give SheetTitle className=\"sr-only\". In development the console warns without it.",
          "Focus moves to the first control inside when the sheet opens, stays inside while it is open, and returns to the trigger when it closes. The page behind stays hidden from a screen reader.",
          "The × is the last control in the sheet, a button named Close. Escape and a click on the backdrop close the sheet too.",
          "The sheet fades in over 200ms and moves the last 40px from its edge. When the system asks for reduced motion it only fades.",
          "In Windows High Contrast the sheet keeps a border in the system's text color.",
        ],
      },
    ],
  },
  "scroll-area": {
    demo: "scroll-area-demo",
    usage: {
      when: "Scrolls content in a box of a set size and draws a thin scrollbar that looks the same on macOS, Windows and Linux. The scrolling itself is the browser's, so the wheel, touch and the keyboard work as they always do. A plain overflow-auto is enough when the system's own scrollbar is fine; a row of [Tabs](/docs/components/tabs) or a [Toolbar](/docs/components/toolbar) already scrolls on its own.",
      code: "import { ScrollArea } from \"@/components/ui/scroll-area\"\n\n<ScrollArea aria-label=\"Tags\" className=\"h-72 w-48 rounded-lg border\">\n  <div className=\"p-4\">…</div>\n</ScrollArea>",
    },
    keyboard: [
      ["Tab", "Moves to the scroll area when its content does not fit."],
      ["Arrow keys", "Scroll a little."],
      ["Page Up · Page Down · Space", "Scroll one box at a time."],
      ["Home · End", "Go to the start and to the end."],
    ],
    sections: [
      {
        id: "horizontal",
        title: "Horizontal",
        text: "ScrollArea draws the vertical scrollbar itself. For content wider than the box, give the content w-max and add <ScrollBar orientation=\"horizontal\" /> after it.",
        example: "scroll-area-horizontal",
      },
      {
        id: "both",
        title: "Both ways",
        text: "Long and wide content, such as code, scrolls both ways. The two scrollbars leave a corner free so they never cross. scrollbars=\"always\" keeps them in view, which is the clearest sign that there is more.",
        example: "scroll-area-both",
      },
      {
        id: "fade",
        title: "Fade",
        text: "fade dims the content toward each edge that hides more of it, up to 40px. At the top there is no fade until the text scrolls, and at the bottom it goes when the text reaches its end.",
        example: "scroll-area-fade",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the vertical scrollbar moves to the left edge and a horizontal one starts from the right, on their own.",
        example: "scroll-area-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "ScrollArea and ScrollBar take className and the props of [Base UI's Scroll Area](https://base-ui.com/react/components/scroll-area).",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["className", "ScrollArea", "`string` · `(state) => string`", "The size of the box: a height or a max height for vertical scrolling, a width for horizontal."],
            ["aria-label · aria-labelledby", "ScrollArea", "`string`", "The name of the scrolling box. With one it is a region a screen reader can name and list."],
            ["scrollbars", "ScrollArea", "`hover` · `always`", "`hover` by default: the scrollbars show under the pointer, while scrolling and on keyboard focus. `always` keeps them in view."],
            ["fade", "ScrollArea", "`boolean`", "Fades the content at each edge that hides more of it."],
            ["orientation", "ScrollBar", "`vertical` · `horizontal`", "The way the scrollbar scrolls. `vertical` by default."],
            ["keepMounted", "ScrollBar", "`boolean`", "Keeps the scrollbar in the page when there is nothing to scroll."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The content scrolls in a native scroll container, so a screen reader reads all of it and every system shortcut works.",
        points: [
          "When the content does not fit, the box is a Tab stop, so a keyboard can scroll it. Give ScrollArea an aria-label or aria-labelledby: the box becomes a named region, and a screen reader says what the Tab stop is.",
          "The drawn scrollbars are for a pointer only and a screen reader does not meet them.",
          "By default the scrollbars are out of sight until the pointer is over the box, the content scrolls, or the keyboard focuses the box. Where people must see that there is more, use scrollbars=\"always\" or fade, or let a row be cut by the edge.",
          "The scrollbar sits over the content's edge and takes no room, so nothing moves when it shows. Leave about 12px of padding at that edge so it never covers text.",
          "In Windows High Contrast the scrollbars always show, in the system's text color, and the fade is off.",
        ],
      },
    ],
  },
  "number-field": {
    demo: "number-field-demo",
    usage: {
      when: "Takes a number that people step up and down as often as they type it: a quantity, a count of guests, a price, a percent. For a value picked by feel along a range use a [Slider](/docs/components/slider); for a number nobody steps, such as a phone or a card number, a plain [Input](/docs/components/input) with inputMode=\"numeric\".",
      code: "import { Field, FieldLabel } from \"@/components/ui/field\"\nimport { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from \"@/components/ui/number-field\"\n\n<Field>\n  <FieldLabel>Guests</FieldLabel>\n  <NumberField defaultValue={2} min={1} max={8}>\n    <NumberFieldGroup>\n      <NumberFieldDecrement />\n      <NumberFieldInput />\n      <NumberFieldIncrement />\n    </NumberFieldGroup>\n  </NumberField>\n</Field>",
    },
    composition: "NumberField\n├── NumberFieldScrubArea\n└── NumberFieldGroup\n    ├── NumberFieldDecrement\n    ├── NumberFieldInput\n    └── NumberFieldIncrement",
    keyboard: [
      ["Arrow Up · Arrow Down", "Step the value by step."],
      ["Shift + Arrow", "Steps by largeStep, 10 by default."],
      ["Alt + Arrow", "Steps by smallStep, 0.1 by default."],
      ["Home · End", "Go to min and to max, when the field has them."],
    ],
    sections: [
      {
        id: "format",
        title: "Currency, percent and units",
        text: "format takes the options of Intl.NumberFormat and writes the value that way: $49.00, 15%, 2.5 kg. The field still holds a plain number, and a percent is a fraction, so 0.15 shows as 15%. locale sets the language of the digits and the separators; it is the visitor's by default.",
        example: "number-field-format",
      },
      {
        id: "step",
        title: "Min, max and step",
        text: "step sets how far a button or an arrow key moves the value, and min and max stop it. A button dims when the value reaches its end. snapOnStep rounds a typed 12 to the nearest step on the next press. Shift with an arrow takes largeStep and Alt takes smallStep.",
        example: "number-field-step",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "size on NumberField sets the height of the field and its buttons: 28, 32, 36 (the default) and 40px, the sizes of [Button](/docs/components/button) and Input.",
        example: "number-field-sizes",
      },
      {
        id: "end",
        title: "Buttons at the end",
        text: "The parts go in any order. With the field first and both buttons after it, the number reads from the start, which suits a form where other fields do the same. NumberFieldGroup draws a line between each two parts.",
        example: "number-field-end",
      },
      {
        id: "scrub",
        title: "Scrub area",
        text: "NumberFieldScrubArea around the label lets a pointer drag the label sideways to change the value, as in a design tool. The label still names the field, and the buttons and the keyboard work as before.",
        example: "number-field-scrub",
      },
      {
        id: "states",
        title: "Disabled, read-only and invalid",
        text: "disabled fades the whole control and takes no input. readOnly keeps the value at full strength on a muted fill and still submits it. An invalid [Field](/docs/components/field) turns the ring red and shows its FieldError, so the color is never the only sign.",
        example: "number-field-states",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the minus button moves to the right and the plus to the left. locale=\"ar-EG\" writes Arabic digits, and aria-label on each button translates its name.",
        example: "number-field-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Each part takes className and the props of [Base UI's Number Field](https://base-ui.com/react/components/number-field).",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["value · onValueChange", "NumberField", "`number` · `null`", "The value in your code. `null` is an empty field. `defaultValue` lets the field keep it."],
            ["min · max", "NumberField", "`number`", "The lowest and the highest value. Typing past them clamps on blur unless `allowOutOfRange` is set."],
            ["step · smallStep · largeStep", "NumberField", "`number`", "How far the buttons and the arrow keys move: `1`, `0.1` with Alt, `10` with Shift."],
            ["format", "NumberField", "`Intl.NumberFormatOptions`", "How the value is written: `{ style: \"currency\", currency: \"USD\" }`."],
            ["locale", "NumberField", "`string`", "The language of the digits and the separators."],
            ["size", "NumberField", "`xs` · `sm` · `default` · `lg`", "The height of the field and its buttons."],
            ["name", "NumberField", "`string`", "The name the value has when a form submits it."],
            ["disabled · readOnly · required", "NumberField", "`boolean`", "The state of the whole control."],
            ["allowWheelScrub", "NumberField", "`boolean`", "Lets the mouse wheel step the value while the field has focus."],
            ["aria-label", "NumberFieldDecrement · NumberFieldIncrement", "`string`", "The button's name. `Decrease` and `Increase` by default."],
            ["direction · pixelSensitivity", "NumberFieldScrubArea", "`horizontal` · `vertical` · `number`", "The way the label is dragged, and how many pixels make one step."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The field is a text input a screen reader calls a number field, with every key of a spin button.",
        points: [
          "Name it with a FieldLabel around the NumberField in a Field, or with aria-label on NumberFieldInput. In development the console warns when nothing names it.",
          "The two buttons have the names Decrease and Increase and are not Tab stops, so one Tab reaches the field and the next one leaves it. The arrow keys do what the buttons do.",
          "A button at min or max dims and stays in the page, so the layout never moves.",
          "On a phone the field opens the numeric keyboard, and the decimal one when the format has fractions.",
          "The value a screen reader hears is the formatted one, with its currency or unit.",
          "Dragging the scrub area is a shortcut for a pointer. Everything it does, the keys and the buttons do too.",
        ],
      },
    ],
  },
  meter: {
    demo: "meter-demo",
    usage: {
      when: "Shows a level inside a known range: storage used, battery, a score, a quota. For a task that moves toward its end, such as an upload, use [Progress](/docs/components/progress); a screen reader announces the two differently. For a value someone sets, use a [Slider](/docs/components/slider).",
      code: "import { Meter, MeterLabel, MeterValue } from \"@/components/ui/meter\"\n\n<Meter value={37}>\n  <MeterLabel>Storage used</MeterLabel>\n  <MeterValue />\n</Meter>",
    },
    composition: "Meter\n├── MeterLabel\n├── MeterValue\n└── MeterTrack\n    └── MeterIndicator",
    sections: [
      {
        id: "format",
        title: "Your own range and words",
        text: "min and max set the range (0 to 100 by default). MeterValue writes the value as a percentage; a function child writes your own text, here \"18.4 of 50 GB\", and getAriaValueText gives a screen reader the same words. format and locale on Meter change how the number is written.",
        example: "meter-format",
      },
      {
        id: "tones",
        title: "Tones",
        text: "The meter does not know which end of its range is the good one, so the page sets tone: here warning from 80% and destructive from 95%. The label says the same in words, \"almost full\" and \"full\", so the color is never the only sign.",
        example: "meter-tones",
      },
      {
        id: "bar-only",
        title: "Just the bar",
        text: "Without MeterLabel, name the meter with aria-label. Without a name a screen reader hears only \"meter, 64%\", and in development the console warns.",
        example: "meter-bar-only",
      },
      {
        id: "card",
        title: "In a card",
        text: "A meter under a [Card](/docs/components/card) title that already says what it measures. The MeterLabel takes sr-only, so a screen reader still gets a name, and the value moves to the start with ms-0.",
        example: "meter-card",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the bar fills from the right and the value moves to the left on their own. locale writes the digits the page's way.",
        example: "meter-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Every part takes className and the props of its element. Meter takes the props of [Base UI's Meter](https://base-ui.com/react/components/meter).",
        table: {
          head: ["Prop", "Type", "What it does"],
          rows: [
            ["value", "`number`", "On Meter: the level. Required."],
            ["min · max", "`number`", "On Meter: the range. 0 and 100 by default."],
            ["tone", "`neutral` · `accent` · `success` · `info` · `warning` · `destructive`", "On Meter: the fill's color. `neutral` by default."],
            ["format", "`Intl.NumberFormatOptions`", "On Meter: how the number is written, e.g. `{ style: \"unit\", unit: \"gigabyte\" }`."],
            ["locale", "`string`", "On Meter: the language the number is written in."],
            ["getAriaValueText", "`(formatted, value) => string`", "On Meter: what a screen reader hears for the value."],
            ["MeterLabel", "`span`", "The name, linked to the meter."],
            ["MeterValue", "`span`", "The value as text, a percentage by default; a function child writes your own."],
            ["MeterTrack · MeterIndicator", "`div`", "The bar and its fill. Meter adds them after its children."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Meter has role=\"meter\" with its value, minimum and maximum, from Base UI.",
        points: [
          "MeterLabel names the meter through aria-labelledby; without it, pass aria-label. In development the console warns when the meter has no name.",
          "A screen reader says the value as a percentage unless getAriaValueText gives it better words, such as \"18.4 of 50 GB\".",
          "A screen reader does not announce a change of the level. When a change matters (the disk is full), say so where a reader speaks it, such as an [Alert](/docs/components/alert).",
          "The fill keeps 3:1 against the track and the page in every tone and both modes; a tone is also said in words. In Windows High Contrast the bar keeps an outline and its fill.",
          "When the system asks for reduced motion the fill jumps to each new value.",
        ],
      },
    ],
  },
  "input-otp": {
    demo: "input-otp-demo",
    usage: {
      when: "Takes a short code one character a box: the digits from a text message or an authenticator app, a PIN, a backup code. Use it only for codes of a known length that people copy from somewhere else. A password goes in a PasswordInput from [Input](/docs/components/input), and any other number in a [Number Field](/docs/components/number-field).",
      code: "import { Field, FieldLabel } from \"@/components/ui/field\"\nimport { InputOTP, InputOTPGroup, InputOTPSlot } from \"@/components/ui/input-otp\"\n\n<Field>\n  <FieldLabel>Verification code</FieldLabel>\n  <InputOTP maxLength={4}>\n    <InputOTPGroup>\n      <InputOTPSlot index={0} />\n      <InputOTPSlot index={1} />\n      <InputOTPSlot index={2} />\n      <InputOTPSlot index={3} />\n    </InputOTPGroup>\n  </InputOTP>\n</Field>",
    },
    composition: "InputOTP\n├── InputOTPGroup\n│   └── InputOTPSlot\n└── InputOTPSeparator",
    keyboard: [
      ["A digit or a letter", "Fills the box and moves to the next one."],
      ["Backspace", "Clears the box, or moves back to the one before when it is empty."],
      ["Arrow Left · Arrow Right", "Move between the boxes."],
      ["Home · End", "Go to the first box and to the last filled one."],
      ["Paste", "Fills every box from the pasted code."],
    ],
    sections: [
      {
        id: "four-digits",
        title: "Four digits, masked",
        text: "maxLength sets how many boxes the code has; here four in one group, for a PIN. mask shows a dot in place of each digit, as a password field does.",
        example: "input-otp-four-digits",
      },
      {
        id: "alphanumeric",
        title: "Letters and digits",
        text: "Without pattern the boxes take digits only and a phone shows its number keyboard. pattern={REGEXP_ONLY_DIGITS_AND_CHARS} lets letters in, for a backup or an invite code. Characters that do not match never land in a box, also when they come from a paste.",
        example: "input-otp-alphanumeric",
      },
      {
        id: "controlled",
        title: "Controlled",
        text: "value and onValueChange keep the code in your state as one string. onValueComplete runs once, when the last box fills: the moment to check the code. The line under the boxes is a role=\"status\" that says how far the code is.",
        example: "input-otp-controlled",
      },
      {
        id: "states",
        title: "Disabled, read-only and invalid",
        text: "disabled fades the boxes and takes no input. readOnly keeps the code at full strength on a muted fill. In an invalid [Field](/docs/components/field) every box takes a red ring and the FieldError says what is wrong, so the color is never the only sign.",
        example: "input-otp-states",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "size sets each box: sm is 32px square, the default 36px and lg 40px. The text stays 16px, so a phone never zooms into the field.",
        example: "input-otp-sizes",
      },
      {
        id: "form",
        title: "In a form",
        text: "With name the code is one value in the form, whatever the number of boxes. autoSubmit sends the form when the last digit lands, and the button stays for anyone who wants to check the code first. required makes an empty code stop the submit.",
        example: "input-otp-form",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "People type a code left to right in every language, so the boxes keep dir=\"ltr\" inside a right-to-left page and the label follows the page. slotLabel translates the names a screen reader says for the boxes.",
        example: "input-otp-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "InputOTP takes the props of [Base UI's OTP Field](https://base-ui.com/react/components/otp-field) root, and InputOTPSlot those of its input. REGEXP_ONLY_DIGITS, REGEXP_ONLY_CHARS and REGEXP_ONLY_DIGITS_AND_CHARS come from the same file.",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["maxLength", "InputOTP", "`number`", "How many characters the code has. `length` is the same prop under Base UI's name."],
            ["value · onValueChange", "InputOTP", "`string`", "The code in your state. `defaultValue` lets the field keep it."],
            ["onValueComplete", "InputOTP", "`(value) => void`", "Runs when the last box fills, also from a paste."],
            ["pattern", "InputOTP", "`string`", "A regular expression each character must match. Digits only without it."],
            ["validationType", "InputOTP", "`numeric` · `alpha` · `alphanumeric` · `none`", "Base UI's way to say what the boxes take. With `none`, `normalizeValue` sets the rule."],
            ["mask", "InputOTP", "`boolean`", "Shows a dot for each character."],
            ["autoSubmit", "InputOTP", "`boolean`", "Submits the form around the field when the code is complete."],
            ["name", "InputOTP", "`string`", "The name the whole code has in a form."],
            ["size", "InputOTP", "`sm` · `default` · `lg`", "The size of each box."],
            ["slotLabel", "InputOTP", "`(position, length) => string`", "The name of each box after the first. \"Character 2 of 6\" by default."],
            ["disabled · readOnly · required", "InputOTP", "`boolean`", "The state of the whole field."],
            ["index", "InputOTPSlot", "`number`", "The box's place in the code, from 0."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Each box is a real text input, so a screen reader, a paste and the browser's autofill work as they do in any field.",
        points: [
          "The FieldLabel names the group and its first box, and the other boxes say where they are: \"Character 2 of 6\". A FieldDescription describes the group. In development the console warns when nothing names the field.",
          "An aria-label on the first box does nothing: the name comes from a label. With no visible label, give InputOTP an id and a label with htmlFor and className=\"sr-only\", as the sizes example does.",
          "The first box has autocomplete=\"one-time-code\", so iOS and Android offer the code from a text message, and one tap fills every box.",
          "Typing a character moves focus to the next box and Backspace moves it back, so nobody needs Tab to type the code. Each box is still a Tab stop of its own.",
          "The separator between two groups only splits the code for the eye. It has aria-hidden and a screen reader skips it.",
          "A code that expires is a time limit: say how long it lasts and offer a way to get a new one.",
          "In Windows High Contrast each box keeps a border in the system's text color.",
        ],
      },
    ],
  },
  "hover-card": {
    demo: "hover-card-demo",
    usage: {
      when: "Shows a preview of where a link goes while the pointer rests on it: the person behind a name, the page behind a title. The card is an extra for a pointer, so everything in it must also be on the page the link opens. For a short description of a control use a [Tooltip](/docs/components/tooltip); for content people act on, a [Popover](/docs/components/popover) opened by a button.",
      code: "import { HoverCard, HoverCardContent, HoverCardTrigger } from \"@/components/ui/hover-card\"\n\n<HoverCard>\n  <HoverCardTrigger href=\"/people/ada\">@ada</HoverCardTrigger>\n  <HoverCardContent>Ada Lovelace, joined in March.</HoverCardContent>\n</HoverCard>",
    },
    composition: "HoverCard\n├── HoverCardTrigger\n└── HoverCardContent",
    keyboard: [
      ["Tab", "Moves to the link. The card shows while the link has focus."],
      ["Enter", "Follows the link."],
      ["Escape", "Hides the card."],
    ],
    sections: [
      {
        id: "text",
        title: "In a sentence",
        text: "HoverCardTrigger is an a element with no look of its own, so in a sentence it takes the classes of the links around it: an underline and the focus outline. Give it an href.",
        example: "hover-card-text",
      },
      {
        id: "sides",
        title: "Sides",
        text: "side on HoverCardContent picks the edge of the link the card opens on: top, right, bottom (the default) or left. align moves it to the start, the center or the end of that edge. The card flips to the other side when there is no room.",
        example: "hover-card-sides",
      },
      {
        id: "delay",
        title: "Delays",
        text: "The card opens 600ms after the pointer arrives, so it does not flash as the pointer crosses a page of links, and closes 300ms after it leaves. delay and closeDelay on the trigger change both, in milliseconds.",
        example: "hover-card-delay",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Inside a DirectionProvider with direction=\"rtl\", align=\"start\" lines the card up with the link's right edge. The card sits in a portal, so it takes dir and lang of its own.",
        example: "hover-card-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Each part takes className and the props of [Base UI's Preview Card](https://base-ui.com/react/components/preview-card). createHoverCardHandle() links a HoverCardTrigger anywhere on the page to a HoverCard through their handle props.",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["href", "HoverCardTrigger", "`string`", "Where the link goes. The trigger is an `a` element."],
            ["delay · closeDelay", "HoverCardTrigger", "`number`", "Milliseconds before the card opens and before it closes. 600 and 300 by default."],
            ["render", "HoverCardTrigger", "`ReactElement`", "Another link in its place, such as a ButtonLink or your router's Link."],
            ["side", "HoverCardContent", "`top` · `right` · `bottom` · `left`", "The edge of the link the card opens on. `bottom` by default."],
            ["align", "HoverCardContent", "`start` · `center` · `end`", "Where along that edge. `center` by default."],
            ["sideOffset · alignOffset", "HoverCardContent", "`number`", "The distance from the link, 6px by default, and the shift along the edge."],
            ["open · onOpenChange", "HoverCard", "`boolean` · `(open, details) => void`", "The state in your code. `defaultOpen` starts it open."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The link is the whole interface: a screen reader reads it as a link, and nothing announces the card.",
        points: [
          "The card has no role, nothing points at it and nothing in it takes focus. That is on purpose: a preview read out at every link would stand between a reader and the page. Put nothing in the card that is not also at the link's destination.",
          "A touch screen has no hover, so a tap follows the link and the card never shows. Do not put buttons or links inside the card.",
          "With a keyboard the card shows while the link has focus and Escape hides it. Enter follows the link as always.",
          "The card opens with a 150ms fade. When the system asks for reduced motion it does not scale.",
          "In Windows High Contrast the card keeps a border in the system's text color.",
        ],
      },
    ],
  },
  menubar: {
    demo: "menubar-demo",
    usage: {
      when: "Puts the commands of an application in a row of menus that is always in view: File, Edit, View. It suits a tool people work in for hours, such as an editor. For one menu behind one button use a [Dropdown Menu](/docs/components/dropdown-menu); for the links of a site, a [Navigation Menu](/docs/components/navigation-menu); for a row of buttons that act at once, a [Toolbar](/docs/components/toolbar).",
      code: "import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger } from \"@/components/ui/menubar\"\n\n<Menubar aria-label=\"Document\">\n  <MenubarMenu>\n    <MenubarTrigger>File</MenubarTrigger>\n    <MenubarContent>\n      <MenubarItem>\n        New tab <MenubarShortcut>⌘T</MenubarShortcut>\n      </MenubarItem>\n      <MenubarSeparator />\n      <MenubarItem>Print</MenubarItem>\n    </MenubarContent>\n  </MenubarMenu>\n</Menubar>",
    },
    composition: "Menubar\n└── MenubarMenu\n    ├── MenubarTrigger\n    └── MenubarContent\n        ├── MenubarLabel\n        ├── MenubarItem\n        │   └── MenubarShortcut\n        ├── MenubarCheckboxItem\n        ├── MenubarRadioGroup\n        │   └── MenubarRadioItem\n        ├── MenubarSeparator\n        └── MenubarSub\n            ├── MenubarSubTrigger\n            └── MenubarSubContent",
    keyboard: [
      ["Tab", "Moves to the bar, then out of it: the bar is one Tab stop."],
      ["Arrow Left · Arrow Right", "In the bar: move between the menus, round at the ends. In an open menu: open the menu before or after."],
      ["Arrow Down · Enter · Space", "On a menu's name: open the menu and move to its first item."],
      ["Arrow Up · Arrow Down", "In a menu: move between its items."],
      ["Arrow Right · Arrow Left", "On a submenu's row: open it. Inside it: close it."],
      ["Home · End", "The first and the last item."],
      ["A letter", "The next item that starts with it."],
      ["Enter · Space", "On an item: run it and close the menu. A check or radio item changes and the menu stays open."],
      ["Escape", "Closes the menu and returns focus to its name in the bar."],
    ],
    sections: [
      {
        id: "checkbox",
        title: "Check items",
        text: "MenubarCheckboxItem turns a setting on and off, with a checkmark at the start of its row. The menu stays open after a change, so several settings can change in one visit. inset on a plain item lines its text up with the checked rows.",
        example: "menubar-checkbox",
      },
      {
        id: "radio",
        title: "Radio items",
        text: "MenubarRadioGroup holds MenubarRadioItems, of which one is chosen: here the profile a window uses. value and onValueChange keep the choice in your state. A MenubarLabel inside the group names it.",
        example: "menubar-radio",
      },
      {
        id: "icons",
        title: "Icons",
        text: "An icon at the start of a row is 16px. variant=\"destructive\" turns an item's text and icon red; put it last, after a separator.",
        example: "menubar-icons",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Inside a DirectionProvider with direction=\"rtl\" the first menu sits on the right, Arrow Left moves to the next one, and each menu lines up with the right edge of its name. The menus sit in a portal, so each MenubarContent takes dir and lang of its own.",
        example: "menubar-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Menubar takes the props of [Base UI's Menubar](https://base-ui.com/react/components/menubar). Every part inside a menu is the [Dropdown Menu](/docs/components/dropdown-menu) part of the same name and takes the same props.",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["aria-label", "Menubar", "`string`", "The bar's name: what its menus act on."],
            ["loopFocus", "Menubar", "`boolean`", "Whether the arrow keys go round at the ends of the bar. `true` by default."],
            ["disabled", "Menubar · MenubarTrigger · MenubarItem", "`boolean`", "Turns the whole bar, one menu or one item off. A disabled menu or item stays reachable with the arrow keys."],
            ["open · onOpenChange", "MenubarMenu", "`boolean` · `(open, details) => void`", "One menu's state in your code."],
            ["side · align · sideOffset · alignOffset", "MenubarContent", "", "Where the menu opens. Below the bar, its start edge on the bar's, by default."],
            ["variant", "MenubarItem", "`default` · `destructive`", "`destructive` turns the text and the icon red."],
            ["inset", "MenubarItem · MenubarLabel · MenubarSubTrigger", "`boolean`", "Leaves room for an icon or a checkmark, so the text lines up with rows that have one."],
            ["checked · onCheckedChange", "MenubarCheckboxItem", "`boolean` · `(checked) => void`", "A check item's state."],
            ["value · onValueChange", "MenubarRadioGroup", "`string` · `(value) => void`", "The chosen radio item."],
            ["href", "MenubarLinkItem", "`string`", "An item that is a link, a real `a` element."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Menubar follows the WAI-ARIA menubar pattern, from Base UI.",
        points: [
          "The bar has role=\"menubar\" and needs a name: aria-label, such as \"Document\". In development the console warns without one.",
          "Each name in the bar is a menu item that says it opens a menu and whether the menu is open. The bar is one Tab stop, and it remembers the menu that last had focus.",
          "A MenubarShortcut is hidden from a screen reader as text, and its item says the keys through aria-keyshortcuts instead. The shortcut is a hint only: your code listens for the keys.",
          "A disabled menu or item keeps its place in the arrow order and says that it is dimmed.",
          "A screen reader on a phone has no arrow keys and a menubar is a desktop pattern. On a narrow screen, put the same commands behind one [Dropdown Menu](/docs/components/dropdown-menu) or in a [Drawer](/docs/components/drawer).",
          "In Windows High Contrast the bar and its menus keep a border, and the highlighted item takes the system's selection colors.",
        ],
      },
    ],
  },
  autocomplete: {
    demo: "autocomplete-demo",
    usage: {
      when: "A text field that suggests ways to finish what someone is typing: a search box, a tag, a city. The text stays free, and a suggestion only fills it in. When the value must be one of a list, use a [Combobox](/docs/components/combobox), which remembers the choice; for a short list with no typing, a [Select](/docs/components/select).",
      code: "import { Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList } from \"@/components/ui/autocomplete\"\nimport { Field, FieldLabel } from \"@/components/ui/field\"\n\n<Field>\n  <FieldLabel>City</FieldLabel>\n  <Autocomplete items={cities}>\n    <AutocompleteInput placeholder=\"Start typing…\" />\n    <AutocompleteContent>\n      <AutocompleteEmpty>No city matches.</AutocompleteEmpty>\n      <AutocompleteList>\n        {(city) => (\n          <AutocompleteItem key={city} value={city}>\n            {city}\n          </AutocompleteItem>\n        )}\n      </AutocompleteList>\n    </AutocompleteContent>\n  </Autocomplete>\n</Field>",
    },
    composition: "Autocomplete\n├── AutocompleteInput\n└── AutocompleteContent\n    ├── AutocompleteStatus\n    ├── AutocompleteEmpty\n    └── AutocompleteList\n        ├── AutocompleteItem\n        ├── AutocompleteSeparator\n        └── AutocompleteGroup\n            ├── AutocompleteLabel\n            └── AutocompleteCollection",
    keyboard: [
      ["A letter", "Types into the field and narrows the suggestions."],
      ["Arrow Down · Arrow Up", "Light the next or the previous suggestion. Focus stays in the field."],
      ["Enter", "Writes the lit suggestion into the field and closes the list."],
      ["Escape", "Closes the list and keeps the text."],
      ["Arrow Left · Arrow Right · Home · End", "Move the caret in the text, as in any field."],
    ],
    sections: [
      {
        id: "inline",
        title: "Inline completion",
        text: "mode=\"both\" writes the lit suggestion into the field as the arrow keys move through the list, so Tab or Enter keeps it. mode=\"list\", the default, leaves the text alone until someone picks a suggestion. Here the field is for a tag, and a tag that is not in the list is fine.",
        example: "autocomplete-inline",
      },
      {
        id: "groups",
        title: "Groups",
        text: "items can be groups: objects with a heading and their own items. AutocompleteGroup with an AutocompleteLabel keeps the heading above its suggestions, and a group with no match leaves with its heading. AutocompleteSeparator draws a line between groups.",
        example: "autocomplete-groups",
      },
      {
        id: "async",
        title: "Async search",
        text: "For suggestions that come from a server, keep the text in your state with value and onValueChange, load the items as it changes, and pass filter={null} so the list shows what the request returned. AutocompleteStatus above the list says \"Searching…\" and then how many results came back, and a screen reader hears each change.",
        example: "autocomplete-async",
      },
      {
        id: "icon",
        title: "Search box",
        text: "An icon in an [Input Group](/docs/components/input-group) addon at the start, shape=\"pill\", and openOnInputClick so recent searches show on the first click, before any typing.",
        example: "autocomplete-icon",
      },
      {
        id: "states",
        title: "Disabled, read-only and invalid",
        text: "A disabled field takes no text, and a FieldDescription under it says why. A read-only field keeps its text, shows no × and opens no list. An invalid [Field](/docs/components/field) turns the ring red and shows its FieldError.",
        example: "autocomplete-states",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Inside a DirectionProvider with direction=\"rtl\" the × sits at the left end of the field and the list lines up with the field's right edge. The list sits in a portal, so AutocompleteContent takes dir and lang of its own.",
        example: "autocomplete-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Each part takes className and the props of [Base UI's Autocomplete](https://base-ui.com/react/components/autocomplete). useAutocompleteFilter() gives Base UI's filter for lists you filter yourself.",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["items", "Autocomplete", "`array`", "The suggestions: strings, objects, or groups of them as `{ value, items }`."],
            ["value · onValueChange", "Autocomplete", "`string` · `(value, details) => void`", "The text in your state. `defaultValue` lets the field keep it."],
            ["mode", "Autocomplete", "`list` · `both` · `inline` · `none`", "`list` (the default) filters the list. `both` also writes the lit suggestion into the field. `inline` only writes it. `none` shows the list unfiltered."],
            ["filter", "Autocomplete", "`function` · `null`", "Your own match, or `null` when the items are already the results."],
            ["autoHighlight", "Autocomplete", "`boolean`", "Lights the first suggestion as you type, so Enter picks it."],
            ["openOnInputClick", "Autocomplete", "`boolean`", "Opens the list on a click in the field, before any typing."],
            ["itemToStringValue", "Autocomplete", "`(item) => string`", "For object items: the text a pick writes into the field."],
            ["limit", "Autocomplete", "`number`", "The most suggestions to show."],
            ["name", "Autocomplete", "`string`", "The name the text has in a form."],
            ["size · shape", "AutocompleteInput", "`xs` · `sm` · `default` · `lg` · `pill`", "The field's height and ends, as [Input](/docs/components/input)."],
            ["showClear", "AutocompleteInput", "`boolean`", "The × that empties the field while it holds text. `true` by default."],
            ["value", "AutocompleteItem", "the item", "The suggestion this row stands for."],
            ["side · align · sideOffset", "AutocompleteContent", "", "Where the list opens. Below the field and as wide as it by default."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Autocomplete follows the WAI-ARIA combobox pattern for an editable field with a list of suggestions, from Base UI.",
        points: [
          "The field has role=\"combobox\" and says whether its list is open and that it autocompletes. Name it with a FieldLabel or aria-label; in development the console warns without a name.",
          "Focus never leaves the field. The arrow keys move a highlight through the list, and the field points at the lit suggestion, so a screen reader reads it while typing goes on.",
          "The list takes the field's name, so a screen reader says what the suggestions are for.",
          "AutocompleteEmpty and AutocompleteStatus are live regions: a screen reader says \"No city matches\" and \"3 results\" when they change.",
          "The × is not a Tab stop, since Backspace empties the field too, and it has the name Clear for a pointer and for touch.",
          "A suggestion is never required: any text is a valid value. If only listed values are valid, that is a Combobox, which also says so to a screen reader.",
        ],
      },
    ],
  },
  table: {
    demo: "table-demo",
    usage: {
      when: "Shows data that has rows and columns, where people compare values down a column: invoices, members, files. It is the native table element, styled. For a list of rows with no columns to compare use [Item](/docs/components/item); for a few numbers side by side, a [Card](/docs/components/card).",
      code: "import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from \"@/components/ui/table\"\n\n<Table>\n  <TableCaption>Invoices from this year</TableCaption>\n  <TableHeader>\n    <TableRow>\n      <TableHead>Invoice</TableHead>\n      <TableHead className=\"text-end\">Amount</TableHead>\n    </TableRow>\n  </TableHeader>\n  <TableBody>\n    <TableRow>\n      <TableCell>INV-001</TableCell>\n      <TableCell className=\"text-end\">$250.00</TableCell>\n    </TableRow>\n  </TableBody>\n</Table>",
    },
    composition: "Table\n├── TableCaption\n├── TableHeader\n│   └── TableRow\n│       └── TableHead\n├── TableBody\n│   └── TableRow\n│       └── TableCell\n└── TableFooter\n    └── TableRow\n        └── TableCell",
    sections: [
      {
        id: "footer",
        title: "Footer",
        text: "TableFooter holds totals under the rows, on a faint fill in medium weight. colSpan on its first cell lets the label run under the columns before the amount. Numbers sit at the end of their column with text-end and tabular-nums, so the digits line up.",
        example: "table-footer",
      },
      {
        id: "sort",
        title: "Sorting",
        text: "The table does not sort: your code does, and the heading shows it. Put a [Button](/docs/components/button) in the TableHead that changes the order, and set aria-sort on that TableHead to ascending or descending, so a screen reader says which column the rows follow. The arrow shows the same to the eye.",
        example: "table-sort",
      },
      {
        id: "selection",
        title: "Row selection",
        text: "A [Checkbox](/docs/components/checkbox) in each row picks it, and one in the heading picks them all, mixed while only some are picked. Each checkbox names its row with aria-label. A picked row takes aria-selected and stays lit. The line under the table is a role=\"status\" that says how many are picked.",
        example: "table-selection",
      },
      {
        id: "actions",
        title: "Row actions",
        text: "A [Dropdown Menu](/docs/components/dropdown-menu) at the end of each row. Its button names the row it acts on (\"Actions for USB-C hub\"), and its column has a heading that only a screen reader reads.",
        example: "table-actions",
      },
      {
        id: "scroll",
        title: "Wide tables",
        text: "When the columns do not fit, the table scrolls sideways inside its own box and the page stays still. While it scrolls, the box is a Tab stop named by the caption, so the arrow keys scroll it. Cells stay on one line; whitespace-normal on a TableCell lets a long text wrap.",
        example: "table-scroll",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the first column sits on the right. text-end, not text-right, puts the amounts on the left there.",
        example: "table-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Each part is the table element of its name and takes every prop of it: colSpan, rowSpan, scope and the rest.",
        table: {
          head: ["Part", "Element", "What it does"],
          rows: [
            ["Table", "`table`", "The table, in a div that scrolls sideways when it must. `className` and the other props go to the table."],
            ["TableHeader · TableBody · TableFooter", "`thead` · `tbody` · `tfoot`", "The headings, the rows and the totals."],
            ["TableRow", "`tr`", "A row. It lights under the pointer; `aria-selected` or `data-state=\"selected\"` keeps it lit."],
            ["TableHead", "`th`", "A column's heading, 40px tall. `aria-sort` says how the column is sorted."],
            ["TableCell", "`td`", "A cell, with 8px of padding, on one line."],
            ["TableCaption", "`caption`", "What the table holds, under it. It is the table's name for a screen reader."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A native table: a screen reader reads each cell with its column's heading and says the row and the column it is in.",
        points: [
          "Name the table with a TableCaption, or with aria-label when a heading above already says it. A caption that should not show takes className=\"sr-only\".",
          "A heading for the rows, such as a name in the first column, is a th too: render that cell as TableHead with scope=\"row\".",
          "A column with no visible heading, such as row actions, still needs one for a screen reader: a span with className=\"sr-only\".",
          "A control in a row names the row: \"Select homepage.fig\", \"Actions for USB-C hub\". Ten buttons all called \"Actions\" say nothing.",
          "The sideways scroll is reachable with the keyboard: the box takes focus only while the table is wider than it.",
          "In Windows High Contrast a selected row takes the system's selection colors.",
        ],
      },
    ],
  },
  command: {
    demo: "command-demo",
    usage: {
      when: "Lists commands and narrows them as you type: the palette that opens on Ctrl+K, or a search over a list that is always in view. An item runs something and the text stays free of it. To fill a field with a value from a list use a [Combobox](/docs/components/combobox); for suggestions under a text field, an [Autocomplete](/docs/components/autocomplete); for a few actions behind a button, a [Dropdown Menu](/docs/components/dropdown-menu).",
      code: "import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from \"@/components/ui/command\"\n\n<Command label=\"Commands\">\n  <CommandInput placeholder=\"Type a command…\" />\n  <CommandList>\n    <CommandEmpty>No command found.</CommandEmpty>\n    <CommandGroup heading=\"Suggestions\">\n      <CommandItem onSelect={openCalendar}>Calendar</CommandItem>\n      <CommandItem onSelect={openSettings}>Settings</CommandItem>\n    </CommandGroup>\n  </CommandList>\n</Command>",
    },
    composition: "CommandDialog\n└── Command\n    ├── CommandInput\n    └── CommandList\n        ├── CommandEmpty\n        ├── CommandGroup\n        │   └── CommandItem\n        │       └── CommandShortcut\n        └── CommandSeparator",
    keyboard: [
      ["A letter", "Types into the field and narrows the list. The first match is lit."],
      ["Arrow Down · Arrow Up", "Light the next or the previous item, round at the ends. Focus stays in the field."],
      ["Enter", "Runs the lit item."],
      ["Escape", "In a CommandDialog: closes it and returns focus to what opened it."],
    ],
    sections: [
      {
        id: "dialog",
        title: "Dialog",
        text: "CommandDialog puts a Command in a [Dialog](/docs/components/dialog): the palette over the page. Your code opens it, from a button and from a key, and an item's onSelect runs the command and closes it. The dialog sits a fifth down the screen and grows downward, so the field stays put as the list changes length. This page keeps Ctrl+K for its own search, so the example listens for Ctrl+J.",
        example: "command-dialog",
      },
      {
        id: "checked",
        title: "A current choice",
        text: "data-checked=\"true\" on a CommandItem draws a check at its end, and aria-selected says the same to a screen reader: a searchable list to pick one of, such as a time zone. For a value in a form, a [Combobox](/docs/components/combobox) does this with a field.",
        example: "command-checked",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the icons sit on the right and the shortcuts on the left. A CommandShortcut reads left to right by itself, so ⌘P stays in the order of the keys.",
        example: "command-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "The parts carry the names and the props of shadcn/ui's Command, so code written for it works. The engine is Base UI's Autocomplete with its list always shown, and no other package.",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["label", "Command", "`string`", "The name of the field and of the list, for a screen reader. \"Command menu\" by default."],
            ["shouldFilter", "Command", "`boolean`", "`false` shows every item, for results that come from a server."],
            ["filter", "Command", "`(value, search, keywords) => boolean | number`", "Your own match. True, or a number above 0, keeps the item."],
            ["search · onSearchChange", "Command", "`string` · `(search) => void`", "The text in the field, when your code holds it."],
            ["onSelect", "CommandItem", "`(value) => void`", "Runs when the item is picked, by a click or by Enter."],
            ["value", "CommandItem", "`string`", "The text matched against what is typed and passed to onSelect. The item's own words when left out."],
            ["keywords", "CommandItem", "`string[]`", "More words the item answers to: \"preferences\" for Settings."],
            ["disabled", "CommandItem", "`boolean`", "Dims the item. The arrow keys still reach it and it never runs."],
            ["heading", "CommandGroup", "`ReactNode`", "The group's name, above its items."],
            ["open · onOpenChange", "CommandDialog", "`boolean` · `(open) => void`", "Whether the palette shows."],
            ["title · description", "CommandDialog", "`string`", "The dialog's name and what it is for, for a screen reader only."],
            ["showCloseButton", "CommandDialog", "`boolean`", "Adds a × in the corner. Off by default."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Command is an editable combobox over a list box that is always shown, the WAI-ARIA pattern a command palette follows.",
        points: [
          "label on Command names the field and the list. A placeholder is a hint, not a name.",
          "Focus never leaves the field. The arrow keys move a highlight through the list and the field points at the lit item, so a screen reader reads each one.",
          "An item matches while every word typed is in its text or its keywords, in any order. The order of the items stays yours: Command ranks and moves nothing.",
          "A group with no match leaves the list with its heading, and CommandEmpty is a role=\"status\" beside the list, so a screen reader says \"No command found\" when it appears.",
          "While nothing matches, the field points at no item. Base UI would keep pointing at the one that was lit.",
          "A CommandShortcut is a hint only. Your code listens for the keys, and it should say them where the command lives too, since a palette is not the only way to find a command.",
        ],
      },
    ],
  },
  "code-block": {
    demo: "code-block-demo",
    usage: {
      when: "Shows code, terminal output, a log or a diff in a frame: a copy button, line numbers, lines that scroll or wrap. It colors nothing by itself, so add a highlighter such as Shiki for [syntax colors](#syntax-highlighting). For a word of code inside a sentence, a plain code element is enough; for a key to press, use [Kbd](/docs/components/kbd); to file content under a heading that opens, a [Card](/docs/components/card) or a [Collapsible](/docs/components/collapsible).",
      code: "import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from \"@/components/ui/code-block\"\n\n<CodeBlock>\n  <CodeBlockHeader>\n    <CodeBlockTitle>Terminal</CodeBlockTitle>\n    <CodeBlockActions>\n      <CodeBlockCopyButton value={output} />\n    </CodeBlockActions>\n  </CodeBlockHeader>\n  <CodeBlockContent>{output}</CodeBlockContent>\n</CodeBlock>",
    },
    composition: "CodeBlock\n├── CodeBlockHeader\n│   ├── CodeBlockTitle\n│   └── CodeBlockActions\n│       └── CodeBlockCopyButton\n├── CodeBlockActions (floating, when there is no header)\n├── CodeBlockContent\n│   └── CodeBlockLine\n└── CodeBlockFooter",
    keyboard: [
      ["Tab", "Moves to the buttons, then to the code."],
      ["Arrow keys", "Scroll the code when it has focus and overflows."],
      ["Enter · Space", "Presses the copy button."],
    ],
    sections: [
      {
        id: "destructive",
        title: "Destructive",
        text: "variant=\"destructive\" turns the text and the edge red, for an error or a run that failed. The title says what went wrong in words, so the color is not the only sign.",
        example: "code-block-destructive",
      },
      {
        id: "size",
        title: "Size",
        text: "size=\"sm\" sets 12px text and tighter padding, for tool output and logs that sit beside other content. The default is 14px text with 16px of padding at the sides.",
        example: "code-block-size",
      },
      {
        id: "basic",
        title: "Basic",
        text: "A string inside CodeBlockContent, with no header and no numbers. The string stays one text node, so output that arrives piece by piece costs little to draw.",
        example: "code-block-basic",
      },
      {
        id: "header",
        title: "Header",
        text: "CodeBlockHeader holds a CodeBlockTitle at its start and CodeBlockActions at its end. The title names what the block holds, a file or \"Terminal\", and a long one ends in an ellipsis. Wrap the title in a link to point at the file.",
        example: "code-block-header",
      },
      {
        id: "actions",
        title: "Actions",
        text: "CodeBlockActions takes any number of buttons. Here a ghost [Button](/docs/components/button) with aria-pressed turns wrapping on and off beside the copy button. You keep the state and pass it to CodeBlockContent as wrap.",
        example: "code-block-actions",
      },
      {
        id: "floating-actions",
        title: "Floating actions",
        text: "Without a header, put CodeBlockActions straight inside CodeBlock. The buttons float at the top end and show when the pointer is over the block or focus is inside it. A touch screen always shows them.",
        example: "code-block-floating-actions",
      },
      {
        id: "line-numbers",
        title: "Line numbers",
        text: "lineNumbers on CodeBlockContent splits a string into lines and numbers them. CSS draws the numbers, so selecting and copying the code leaves them out, and a screen reader does not read them.",
        example: "code-block-line-numbers",
      },
      {
        id: "start-line",
        title: "Start line",
        text: "startLine sets the number of the first line, for a piece from the middle of a file. The number column grows to fit the widest number.",
        example: "code-block-start-line",
      },
      {
        id: "wrap",
        title: "Wrap",
        text: "A long line scrolls sideways by default, which keeps code as it was written. wrap breaks it at the edge of the block: better for output and error messages that people read and do not copy.",
        example: "code-block-wrap",
      },
      {
        id: "highlighted-lines",
        title: "Highlighted lines",
        text: "Write each line as a CodeBlockLine and set variant=\"highlighted\" on the ones to point at. The fill runs from edge to edge of the block.",
        example: "code-block-highlighted-lines",
      },
      {
        id: "diff",
        title: "Diff",
        text: "variant=\"added\" and variant=\"removed\" on a CodeBlockLine fill the line green or red and put a + or a − at its start, so the color is never the only sign. A selection leaves the marks out.",
        example: "code-block-diff",
      },
      {
        id: "height",
        title: "Height",
        text: "A max-h-* class on CodeBlockContent caps the block, and the code scrolls inside it. The content takes focus from the keyboard, so the arrow keys scroll it too.",
        example: "code-block-height",
      },
      {
        id: "show-more",
        title: "Show more",
        text: "CodeBlockFooter is a bar under the code. For Show more, cut the content at a height while it is closed and put a ghost xs Button in the footer, with aria-expanded and aria-controls pointing at the content.",
        example: "code-block-show-more",
      },
      {
        id: "tabs",
        title: "In Tabs",
        text: "One block per panel of [Tabs](/docs/components/tabs): the same command for several package managers, or one example in several files.",
        example: "code-block-tabs",
      },
      {
        id: "syntax-highlighting",
        title: "Syntax highlighting",
        text: "Code Block ships no highlighter, so a block of plain output adds nothing to your bundle. To color code, build the tokens with a highlighter and put each line in a CodeBlockLine. This example loads [Shiki](https://shiki.style) in the browser with its CSS variables theme. CodeBlockContent points Shiki's --shiki-token-* variables at the theme's tokens, so the colors follow light and dark. On a server, run Shiki at build time and send the lines as HTML: the browser then loads no highlighter.",
        example: "code-block-highlighting",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the header mirrors: the title on the right, the buttons on the left. The code itself always reads left to right, as code does.",
        example: "code-block-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "CodeBlock, the header, the title, the actions and the footer are divs. CodeBlockContent is a pre around a code element, and CodeBlockLine is a span. CodeBlockCopyButton is a [Button](/docs/components/button) and takes its props: variant ghost and size icon-xs by default. Part names, props and data-slot values match shadcn/ui's Code Block.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["variant", "`CodeBlock`", "`default` · `destructive`", "`default`"],
            ["size", "`CodeBlock`", "`default` · `sm` (14px and 12px text)", "`default`"],
            ["value", "`CodeBlockCopyButton`", "`string`: the text to copy, without numbers or diff marks", "required"],
            ["wrap", "`CodeBlockContent`", "`boolean`: long lines wrap; by default they scroll", "`false`"],
            ["lineNumbers", "`CodeBlockContent`", "`boolean`: numbers the lines; a string is split into lines", "`false`"],
            ["startLine", "`CodeBlockContent`", "`number`: the number of the first line", "`1`"],
            ["variant", "`CodeBlockLine`", "`default` · `highlighted` · `added` · `removed`", "`default`"],
            ["className", "every part", "Tailwind classes, merged with the part's own", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Code Block is text in a pre element, with one or more buttons beside it.",
        points: [
          "CodeBlockContent takes focus from the keyboard, so a keyboard user can scroll code that overflows. The whole block then shows a 2px outline. Give the content an aria-label or aria-labelledby: it then is a group that a screen reader announces by that name.",
          "The copy button's name is \"Copy\" and it keeps that name. After a press a screen reader hears \"Copied\", or that copying failed, from a polite live region, and the icon is a check for two seconds.",
          "Floating actions only fade out and stay in the page: Tab reaches them, and they show as soon as focus is inside the block.",
          "CSS draws the line numbers and the + and − of a diff. A selection leaves them out. A screen reader skips the numbers and still reads the + or − before an added or a removed line.",
          "An added, removed or highlighted line never relies on its fill alone: a diff line carries its mark, and in Windows High Contrast each such line keeps a bar at its start.",
          "Code reads left to right on a right to left page too. Set lang on the content when the page is in another language, so a screen reader reads the code with the right voice.",
        ],
      },
    ],
  },
  resizable: {
    demo: "resizable-demo",
    usage: {
      when: "Splits a box into panels that the reader resizes: a sidebar beside a page, an editor above a terminal, a list beside a detail view. Drag the line between two panels, or focus it and press the arrow keys. For a panel of navigation that opens and closes as a whole, use [Sidebar](/docs/components/sidebar); for one region that hides and shows, [Collapsible](/docs/components/collapsible); for content taller than its box, [Scroll Area](/docs/components/scroll-area).",
      code: "import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from \"@/components/ui/resizable\"\n\n<div className=\"h-64\">\n  <ResizablePanelGroup orientation=\"horizontal\">\n    <ResizablePanel defaultSize=\"30%\" minSize=\"20%\">Sidebar</ResizablePanel>\n    <ResizableHandle aria-label=\"Resize sidebar\" />\n    <ResizablePanel>Content</ResizablePanel>\n  </ResizablePanelGroup>\n</div>",
    },
    composition: "ResizablePanelGroup\n├── ResizablePanel\n├── ResizableHandle\n└── ResizablePanel",
    keyboard: [
      ["Tab", "Moves to each line in turn."],
      ["Arrow keys", "Move the line along its axis: left and right between side by side panels, up and down between stacked ones."],
      ["Home · End", "Take the panel before the line to its smallest and its largest size."],
      ["Enter", "Closes a collapsible panel, and opens it again."],
      ["F6", "Moves focus to the next line in the group."],
    ],
    sections: [
      {
        id: "vertical",
        title: "Vertical",
        text: "orientation=\"vertical\" stacks the panels, and the line between them moves up and down. The group fills its parent in both orientations, so the parent needs a height.",
        example: "resizable-vertical",
      },
      {
        id: "handle",
        title: "Handle",
        text: "withHandle draws a small grip in the middle of the line. Without it the line is 1px of border color, which suits a layout where people expect to resize. The grip helps where they may not.",
        example: "resizable-handle",
      },
      {
        id: "sizes",
        title: "Sizes",
        text: "defaultSize, minSize and maxSize on a ResizablePanel take a percentage of the group as a string (\"25%\") or pixels as a number. Here the first panel starts at 25% and the line stops at 20% and at 40%.",
        example: "resizable-sizes",
      },
      {
        id: "collapsible",
        title: "Collapsible",
        text: "A collapsible panel snaps shut when the line passes half of its minSize, and stays at collapsedSize: here a 48px rail. Enter on the line closes and opens it. onResize tells you the new size, so the panel can swap its content.",
        example: "resizable-collapsible",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled handle does not move, by pointer or by keyboard. It stays in the Tab order with aria-disabled, so a [Tooltip](/docs/components/tooltip) can say why. Set disabled on ResizablePanelGroup to lock every line at once.",
        example: "resizable-disabled",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the first panel sits on the right. ArrowLeft and ArrowRight still move the line the way they point.",
        example: "resizable-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Resizable stands on [react-resizable-panels](https://github.com/bvaughn/react-resizable-panels), which the CLI installs with it. ResizablePanelGroup, ResizablePanel and ResizableHandle are its Group, Panel and Separator, and every prop of those passes through. These are the ones you will use most, and withHandle, which is an addition. The group always fills its parent, and a height class on the group itself does nothing, so set the height on the box around it. Part names, props and data-slot values match shadcn/ui's Resizable.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["orientation", "`ResizablePanelGroup`", "`horizontal` · `vertical`", "`horizontal`"],
            ["defaultLayout · onLayoutChanged", "`ResizablePanelGroup`", "the sizes by panel id, to save a layout and bring it back", "—"],
            ["disabled", "`ResizablePanelGroup` · `ResizableHandle`", "`boolean`: the lines do not move; a handle stays focusable", "`false`"],
            ["defaultSize · minSize · maxSize", "`ResizablePanel`", "a percentage as a string (`\"30%\"`) or pixels as a number", "—"],
            ["collapsible · collapsedSize", "`ResizablePanel`", "`boolean` and the size it keeps when shut", "`false` · `\"0%\"`"],
            ["onResize", "`ResizablePanel`", "called with the panel's size in percent and in pixels", "—"],
            ["withHandle", "`ResizableHandle`", "`boolean`: draws a grip on the line", "`false`"],
            ["aria-label", "`ResizableHandle`", "the line's name, what it resizes: \"Resize sidebar\"", "required"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The panels are plain boxes. The lines between them are the controls.",
        points: [
          "Each ResizableHandle is a separator that takes focus, with aria-valuenow, aria-valuemin and aria-valuemax for the size of the panel before it and aria-controls pointing at that panel: the WAI-ARIA window splitter.",
          "Give every handle an aria-label that says what it resizes. Without one a screen reader says only \"separator\" and a number, and a warning shows in development.",
          "The line is 1px wide, and the pointer can grab it from a few pixels to either side. A focused line shows a 2px outline.",
          "A disabled handle keeps aria-disabled and its place in the Tab order, so a screen reader still finds it and its Tooltip is reachable.",
          "In Windows High Contrast the line takes the system's text color, and the highlight color while it moves.",
          "A panel that collapses to nothing still holds its content. Hide that content yourself when it must not be reachable, as the collapsible example does by swapping it.",
        ],
      },
    ],
  },
  // charts:start
  chart: {
    demo: "chart-demo",
    usage: {
      when: "Gives a chart you write in [Recharts](https://recharts.org) the theme's colors, a tooltip and a legend. Use it for the charts that have no component of their own: radial bars, a funnel, or two kinds in one. For the usual ones start from a ready chart, which needs only your data: [Bar Chart](/docs/components/bar-chart), [Line Chart](/docs/components/line-chart), [Area Chart](/docs/components/area-chart), [Donut Chart](/docs/components/donut-chart), [Radar Chart](/docs/components/radar-chart), [Scatter Chart](/docs/components/scatter-chart), [Sparkline](/docs/components/sparkline) or [Bar List](/docs/components/bar-list). For one number against a limit, use a [Meter](/docs/components/meter).",
      code: "import { Bar, BarChart, XAxis } from \"recharts\"\nimport { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from \"@/components/ui/chart\"\n\nconst config = {\n  desktop: { label: \"Desktop\", color: \"var(--chart-1)\" },\n} satisfies ChartConfig\n\n<ChartContainer config={config} className=\"min-h-52 w-full\">\n  <BarChart accessibilityLayer data={data} aria-label=\"Visitors by month\">\n    <XAxis dataKey=\"month\" />\n    <ChartTooltip content={<ChartTooltipContent />} />\n    <Bar dataKey=\"desktop\" fill=\"var(--color-desktop)\" radius={2} />\n  </BarChart>\n</ChartContainer>",
    },
    composition: "ChartContainer\n└── a Recharts chart (RadarChart, ScatterChart, BarChart…)\n    ├── ChartTooltip\n    │   └── ChartTooltipContent\n    └── ChartLegend\n        └── ChartLegendContent",
    keyboard: [
      ["Tab", "Moves to the chart and shows the tooltip of its first point."],
      ["ArrowRight · ArrowLeft", "Move to the next and the previous point and show its tooltip."],
      ["Enter", "Hides the tooltip of the current point, and shows it again."],
    ],
    sections: [
      {
        id: "config",
        title: "Chart config",
        text: "config names each series by its data key and gives it a label and a color. ChartContainer turns every color into a CSS variable on the chart, so the series with the key desktop takes var(--color-desktop). The theme ships five chart colors, --chart-1 to --chart-5, in light and dark. A color can be any CSS color, and theme: { light, dark } sets one for each mode in place of color.",
        code: "const config = {\n  desktop: { label: \"Desktop\", color: \"var(--chart-1)\" },\n  mobile: { label: \"Mobile\", theme: { light: \"#2563eb\", dark: \"#60a5fa\" } },\n} satisfies ChartConfig",
      },
      {
        id: "tooltip",
        title: "Tooltip",
        text: "ChartTooltipContent takes indicator (dot, line or dashed), hideLabel and hideIndicator. labelFormatter rewrites the label, and formatter draws each row yourself, here with a unit after the value. cursor={false} on ChartTooltip removes the band behind the hovered bars.",
        code: "<ChartTooltip\n  cursor={false}\n  content={\n    <ChartTooltipContent\n      indicator=\"dashed\"\n      labelFormatter={(label) => `${label}, calories`}\n      formatter={(value, name) => (\n        <div className=\"flex w-full justify-between gap-4\">\n          <span className=\"text-muted-foreground\">{name}</span>\n          <span className=\"font-medium tabular-nums\">{value} kcal</span>\n        </div>\n      )}\n    />\n  }\n/>",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Recharts draws from the left whatever the page's direction, so mirror the chart yourself: reversed on the XAxis runs the categories from the right, and orientation=\"right\" on the YAxis moves the values there. The tooltip and the legend follow dir=\"rtl\" by themselves, and so do the ready charts.",
        example: "chart-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "The CLI installs Recharts 3 with Chart. ChartTooltip and ChartLegend are Recharts' Tooltip and Legend and take every prop of those. The chart itself, its axes, its grid and its series are Recharts components: see [the Recharts API](https://recharts.github.io/en-US/api/). Part names, props and data-slot values match shadcn/ui's Chart.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["config", "`ChartContainer`", "`ChartConfig`: a label and a color (or `theme`) for each data key", "required"],
            ["className", "`ChartContainer`", "the chart's size: 16:9 by default; set `min-h-*`, `h-*` or `aspect-*`", "—"],
            ["initialDimension", "`ChartContainer`", "the size a server draws before the browser measures", "320 × 200"],
            ["content", "`ChartTooltip` · `ChartLegend`", "`<ChartTooltipContent />` · `<ChartLegendContent />`", "Recharts' own"],
            ["indicator", "`ChartTooltipContent`", "`dot` · `line` · `dashed`", "`dot`"],
            ["hideLabel · hideIndicator", "`ChartTooltipContent`", "`boolean`", "`false`"],
            ["labelFormatter · formatter", "`ChartTooltipContent`", "functions that write the label and each row", "—"],
            ["nameKey · labelKey", "`ChartTooltipContent` · `ChartLegendContent`", "the field in the data or the config that holds a name or a label", "the data key"],
            ["hideIcon", "`ChartLegendContent`", "`boolean`: the color square in place of the config's icon", "`false`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Recharts draws the chart and moves through it with the keyboard. Chart adds the name check, the focus outline and a tooltip that a screen reader hears.",
        points: [
          "Add accessibilityLayer to the Recharts chart. The chart then takes focus, the arrow keys move through its points, and a screen reader hears the tooltip for each one.",
          "Give the chart a name with aria-label, such as aria-label=\"Visitors by month\". The title prop works too, but the browser shows it as a hint on hover. Without a name a screen reader says only \"application\", and a warning shows in development.",
          "A chart under the keyboard's focus shows a 2px outline.",
          "The tooltip and the legend put a label beside each color. On the chart itself keep to a few series.",
          "On a light page cyan, amber and green (--chart-2 to --chart-4) are under 3:1 against the background, so a chart needs its tooltip, its legend or text beside it. On a dark page all five pass.",
          "A chart is a picture of the data. When the exact numbers matter, put them in a [Table](/docs/components/table) near the chart.",
          "In Windows High Contrast the color squares in the tooltip and the legend keep their own colors, so each still matches its series.",
        ],
      },
    ],
  },
  "area-chart": {
    demo: "area-chart-demo",
    usage: {
      when: "Shows how an amount changes over time, with the space under each line filled. Stacked, it shows a total and the parts it holds. For more than two lines that cross, use a [Line Chart](/docs/components/line-chart), where no fill hides another; to compare a few separate amounts, a [Bar Chart](/docs/components/bar-chart). For a chart that needs other parts, compose Recharts in a [ChartContainer](/docs/components/chart).",
      code: "import { AreaChart } from \"@/components/ui/area-chart\"\n\nconst data = [\n  { day: \"Nov 1\", desktop: 190, mobile: 156 },\n  { day: \"Nov 2\", desktop: 250, mobile: 110 },\n  { day: \"Nov 3\", desktop: 227, mobile: 99 },\n]\n\n<AreaChart data={data} index=\"day\" categories={[\"desktop\", \"mobile\"]} title=\"Visitors by day\" />",
    },
    keyboard: [
      ["Tab", "Moves to the chart and shows the tooltip of its first point."],
      ["ArrowRight · ArrowLeft", "Move to the next and the previous point and show its tooltip."],
      ["Enter", "Hides the tooltip of the current point, and shows it again."],
    ],
    sections: [
      {
        id: "stacked",
        title: "Stacked",
        text: "type=\"stacked\" puts the areas on each other, so the top edge is the total. showTotals adds the legend with the sum of each category.",
        example: "area-chart-stacked",
      },
      {
        id: "percent",
        title: "Share of 100%",
        text: "type=\"percent\" always fills the chart and shows how the shares move. The tooltip keeps the real values. showYAxis adds the percent scale at the side.",
        example: "area-chart-percent",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Wrap the page in Base UI's DirectionProvider with direction=\"rtl\". The first point then stands on the right, and the labels, the tooltip and the arrow keys follow.",
        example: "area-chart-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "The CLI installs Recharts 3 with Area Chart, and Line Chart, which draws it. The root takes every prop of a div.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["type", "`AreaChart`", "`default` (over each other) · `stacked` · `percent`", "`default`"],
            ["data", "`AreaChart`", "the rows, one object for each point", "required"],
            ["index", "`AreaChart`", "the key that names the point: the day, the country", "required"],
            ["categories", "`AreaChart`", "the keys to draw, one color for each", "required"],
            ["title", "`AreaChart`", "what the chart shows; a screen reader reads it as the name", "required"],
            ["config", "`AreaChart`", "a `label` and a `color` for a category, by its key", "the key, and the next of `--chart-1` to `--chart-5`"],
            ["valueFormatter · indexFormatter", "`AreaChart`", "functions that write the values, and the names on the axis", "`1,234` · the name"],
            ["heading", "`AreaChart`", "what stands above the chart: a label and a total", "—"],
            ["showLegend", "`AreaChart`", "`boolean`: names the colors above the chart", "`false`"],
            ["showTotals", "`AreaChart`", "`boolean`: the legend, with each category's sum", "`false`"],
            ["showXAxis", "`AreaChart`", "`boolean`: the names along the bottom", "`true`"],
            ["showYAxis", "`AreaChart`", "`boolean`: the values at the side", "`false`"],
            ["showGridLines · showTooltip", "`AreaChart`", "`boolean`", "`true`"],
            ["minValue · maxValue", "`AreaChart`", "where the value axis starts and ends", "0, and a round number above the highest value"],
            ["className", "`AreaChart`", "set `h-*` for the height", "`h-76`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Recharts draws the areas and moves through the points with the keyboard. Area Chart adds the name, the focus outline and a tooltip that a screen reader hears.",
        points: [
          "title is required. A screen reader announces the chart by it, so say what the chart shows: \"Visitors by day\", not \"Chart\".",
          "The arrow keys walk the points, and a screen reader hears the tooltip of each one: the name, then every value with its label.",
          "The tooltip and the legend put a label beside each color. With two or more colors, turn on showLegend so a reader knows them before the first hover.",
          "On a light page cyan, amber and green are under 3:1 against the background. The tooltip holds the same values as text. When a reader needs all of them at once, put a [Table](/docs/components/table) near the chart.",
          "A chart under the keyboard's focus shows a 2px outline.",
        ],
      },
    ],
  },
  "bar-chart": {
    demo: "bar-chart-demo",
    usage: {
      when: "Compares amounts: days, products, countries. Give it rows of data, name the key of each row and the keys to draw, and Bar Chart works out the scale, the width of the bars and the place of the tooltip. For a change over many days, use a [Line Chart](/docs/components/line-chart); for a ranking by name, a [Bar List](/docs/components/bar-list); for the parts of one total, a [Donut Chart](/docs/components/donut-chart). For a chart that needs other parts, compose Recharts in a [ChartContainer](/docs/components/chart).",
      code: "import { BarChart } from \"@/components/ui/bar-chart\"\n\nconst data = [\n  { day: \"Nov 1\", desktop: 190, mobile: 156 },\n  { day: \"Nov 2\", desktop: 250, mobile: 110 },\n  { day: \"Nov 3\", desktop: 227, mobile: 99 },\n]\n\n<BarChart data={data} index=\"day\" categories={[\"desktop\", \"mobile\"]} title=\"Visitors by day\" />",
    },
    keyboard: [
      ["Tab", "Moves to the chart and shows the tooltip of its first point."],
      ["ArrowRight · ArrowLeft", "Move to the next and the previous point and show its tooltip."],
      ["Enter", "Hides the tooltip of the current point, and shows it again."],
    ],
    sections: [
      {
        id: "stacked",
        title: "Stacked",
        text: "type=\"stacked\" puts the categories of a day in one bar, so its height is the total. showTotals adds the legend with the sum of each category.",
        example: "bar-chart-stacked",
      },
      {
        id: "percent",
        title: "Share of 100%",
        text: "type=\"percent\" makes every bar the same height and shows the share of each category. The tooltip keeps the real values.",
        example: "bar-chart-percent",
      },
      {
        id: "lines",
        title: "With a line",
        text: "lines draws more keys as lines over the bars: a target, or last year. They share the scale of the bars, so use them only for values in the same unit. On a light page the line takes the first color, on a dark one the bars keep it, so the line stands out in both.",
        example: "bar-chart-lines",
      },
      {
        id: "vertical",
        title: "Across the page",
        text: "layout=\"vertical\" lists the names down the side, with bars that run across. It suits names that are too long to stand under a bar.",
        example: "bar-chart-vertical",
      },
      {
        id: "value-axis",
        title: "Value axis",
        text: "The values at the side stay hidden until showYAxis. minValue and maxValue set where the scale starts and ends. indexFormatter shortens the names on the axis, here to three letters, and the tooltip keeps them whole.",
        example: "bar-chart-value-axis",
      },
      {
        id: "negative",
        title: "Values under zero",
        text: "The scale reaches under zero by itself, with a line at zero. valueFormatter writes the values, here with a percent sign.",
        example: "bar-chart-negative",
      },
      {
        id: "compact",
        title: "Compact",
        text: "Turn off showXAxis, showGridLines and showTooltip for a small chart in a card, and set the height with className. For a chart inside a line of text or a table, use a [Sparkline](/docs/components/sparkline).",
        example: "bar-chart-compact",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Wrap the page in Base UI's DirectionProvider with direction=\"rtl\". The first point then stands on the right, and the labels, the tooltip and the arrow keys follow.",
        example: "bar-chart-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "The CLI installs Recharts 3 with Bar Chart. The root takes every prop of a div.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["type", "`BarChart`", "`default` (side by side) · `stacked` · `percent`", "`default`"],
            ["layout", "`BarChart`", "`horizontal` · `vertical`: bars that run across", "`horizontal`"],
            ["lines", "`BarChart`", "keys to draw as lines over the bars, in the unit of the bars; not with `percent` or `vertical`", "—"],
            ["data", "`BarChart`", "the rows, one object for each point", "required"],
            ["index", "`BarChart`", "the key that names the point: the day, the country", "required"],
            ["categories", "`BarChart`", "the keys to draw, one color for each", "required"],
            ["title", "`BarChart`", "what the chart shows; a screen reader reads it as the name", "required"],
            ["config", "`BarChart`", "a `label` and a `color` for a category, by its key", "the key, and the next of `--chart-1` to `--chart-5`"],
            ["valueFormatter · indexFormatter", "`BarChart`", "functions that write the values, and the names on the axis", "`1,234` · the name"],
            ["heading", "`BarChart`", "what stands above the chart: a label and a total", "—"],
            ["showLegend", "`BarChart`", "`boolean`: names the colors above the chart", "`false`"],
            ["showTotals", "`BarChart`", "`boolean`: the legend, with each category's sum", "`false`"],
            ["showXAxis", "`BarChart`", "`boolean`: the axis along the bottom", "`true`, `false` when `vertical`"],
            ["showYAxis", "`BarChart`", "`boolean`: the axis at the side", "`false`, `true` when `vertical`"],
            ["showGridLines · showTooltip", "`BarChart`", "`boolean`", "`true`"],
            ["minValue · maxValue", "`BarChart`", "where the value axis starts and ends", "0, and a round number above the highest value"],
            ["className", "`BarChart`", "set `h-*` for the height", "`h-76`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Recharts draws the bars and moves through them with the keyboard. Bar Chart adds the name, the focus outline and a tooltip that a screen reader hears.",
        points: [
          "title is required. A screen reader announces the chart by it, so say what the chart shows: \"Visitors by day\", not \"Chart\".",
          "The arrow keys walk the points, and a screen reader hears the tooltip of each one: the name, then every value with its label.",
          "The tooltip and the legend put a label beside each color. With two or more colors, turn on showLegend so a reader knows them before the first hover.",
          "On a light page cyan, amber and green are under 3:1 against the background. The tooltip holds the same values as text. When a reader needs all of them at once, put a [Table](/docs/components/table) near the chart.",
          "A chart under the keyboard's focus shows a 2px outline.",
        ],
      },
    ],
  },
  "radar-chart": {
    demo: "radar-chart-demo",
    usage: {
      when: "Compares a few things over the same scores, with one shape for each. Use it for five to eight scores on one scale and up to three shapes: a reader sees which one is strong where, not the exact numbers. To compare exact amounts, use a [Bar Chart](/docs/components/bar-chart); for the parts of a total, a [Donut Chart](/docs/components/donut-chart); to see if two numbers rise together, a [Scatter Chart](/docs/components/scatter-chart).",
      code: "import { RadarChart } from \"@/components/ui/radar-chart\"\n\nconst data = [\n  { score: \"Speed\", city: 88, trail: 54 },\n  { score: \"Grip\", city: 52, trail: 93 },\n  { score: \"Weight\", city: 61, trail: 48 },\n  { score: \"Comfort\", city: 84, trail: 72 },\n  { score: \"Price\", city: 76, trail: 58 },\n]\n\n<RadarChart data={data} index=\"score\" categories={[\"city\", \"trail\"]} maxValue={100} title=\"Two bikes, five scores\" />",
    },
    keyboard: [
      ["Tab", "Moves to the chart and shows the tooltip of its first score."],
      ["ArrowRight · ArrowLeft", "Move to the next and the previous score and show its tooltip."],
      ["Enter", "Hides the tooltip of the current score, and shows it again."],
    ],
    sections: [
      {
        id: "lines",
        title: "Lines only",
        text: "filled={false} draws the lines without the tint under them. Use it for three shapes, where the tints would cover each other.",
        example: "radar-chart-lines",
      },
      {
        id: "legend",
        title: "Legend and values",
        text: "Both are off until you ask for them. showLegend names the colors above the chart, and showValues writes the scale on the rings. The chart shares its height with the heading, so give it more with className.",
        example: "radar-chart-legend",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Wrap the page in Base UI's DirectionProvider with direction=\"rtl\". The legend and the tooltip read from the right. The scores keep their places around the chart, and ArrowRight still moves clockwise.",
        example: "radar-chart-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "The CLI installs Recharts 3 with Radar Chart. The root takes every prop of a div.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["data", "`RadarChart`", "the rows, one object for each score", "required"],
            ["index", "`RadarChart`", "the key that names the score", "required"],
            ["categories", "`RadarChart`", "the keys to draw, one shape and one color for each", "required"],
            ["title", "`RadarChart`", "what the chart shows; a screen reader reads it as the name", "required"],
            ["config", "`RadarChart`", "a `label` and a `color` for a category, by its key", "the key, and the next of `--chart-1` to `--chart-5`"],
            ["filled", "`RadarChart`", "`boolean`: a pale tint inside each shape", "`true`"],
            ["maxValue", "`RadarChart`", "where the scale ends; it always starts at 0", "a round number above the highest value"],
            ["valueFormatter · indexFormatter", "`RadarChart`", "functions that write the values, and the names around the chart", "`1,234` · the name"],
            ["heading", "`RadarChart`", "what stands above the chart: a label and a total", "—"],
            ["showLegend", "`RadarChart`", "`boolean`: names the colors above the chart", "`false`"],
            ["showValues", "`RadarChart`", "`boolean`: the scale on the rings", "`false`"],
            ["showGridLines · showTooltip", "`RadarChart`", "`boolean`", "`true`"],
            ["className", "`RadarChart`", "set `h-*` for the height", "`h-76`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Recharts draws the shapes and moves through the scores with the keyboard. Radar Chart adds the name, the focus outline and a tooltip that a screen reader hears.",
        points: [
          "title is required. A screen reader announces the chart by it, so say what the chart compares: \"Two bikes, six scores\", not \"Chart\".",
          "The arrow keys walk the scores, and a screen reader hears the tooltip of each one: the name, then every value with its label.",
          "The tooltip and the legend put a label beside each color. With two or more shapes, turn on showLegend so a reader knows them before the first hover.",
          "On a light page cyan, amber and green are under 3:1 against the background. The tooltip holds the same values as text. When a reader needs all of them at once, put a [Table](/docs/components/table) near the chart.",
          "A chart under the keyboard's focus shows a 2px outline.",
        ],
      },
    ],
  },

  "scatter-chart": {
    demo: "scatter-chart-demo",
    usage: {
      when: "Places one dot for each row by two numbers, to show if one rises with the other, and which rows stand apart. Use it when both values are numbers. For one value over time, use a [Line Chart](/docs/components/line-chart); to compare a few named amounts, a [Bar Chart](/docs/components/bar-chart); for the same scores of a few things, a [Radar Chart](/docs/components/radar-chart).",
      code: "import { ScatterChart } from \"@/components/ui/scatter-chart\"\n\nconst data = [\n  { street: \"Oak Street\", size: 28, rent: 820 },\n  { street: \"Park Road\", size: 46, rent: 1180 },\n  { street: \"Church Street\", size: 83, rent: 2160 },\n]\n\n<ScatterChart data={data} index=\"street\" x=\"size\" y=\"rent\" title=\"Rent by size of the flat\" />",
    },
    keyboard: [
      ["Tab", "Moves to the chart and shows the tooltip of its first dot, the lowest along the bottom."],
      ["ArrowRight · ArrowLeft", "Move to the next and the previous dot along the bottom and show its tooltip."],
      ["Enter", "Hides the tooltip of the current dot, and shows it again."],
      ["Escape", "Hides the tooltip."],
    ],
    sections: [
      {
        id: "groups",
        title: "Groups",
        text: "category names the key that holds the group of a row. Each group takes the next chart color, and the tooltip names it. config sets a label or a color of your own, by the group's name.",
        example: "scatter-chart-groups",
      },
      {
        id: "legend",
        title: "Legend and values",
        text: "Both are off until you ask for them. showLegend names the groups above the chart, and showYAxis writes the values at the side.",
        example: "scatter-chart-legend",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Wrap the page in Base UI's DirectionProvider with direction=\"rtl\". The lowest value along the bottom then stands on the right, and the labels, the tooltip and the arrow keys follow.",
        example: "scatter-chart-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "The CLI installs Recharts 3 with Scatter Chart. The root takes every prop of a div. A row without both numbers has no dot.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["data", "`ScatterChart`", "the rows, one object for each dot", "required"],
            ["x · y", "`ScatterChart`", "the keys of the two numbers that place a dot", "required"],
            ["title", "`ScatterChart`", "what the chart shows; a screen reader reads it as the name", "required"],
            ["index", "`ScatterChart`", "the key that names a dot, as the tooltip's title", "—"],
            ["category", "`ScatterChart`", "the key that names a dot's group, one color for each", "—"],
            ["config", "`ScatterChart`", "a `label` and a `color` for a group, by its name", "the name, and the next of `--chart-1` to `--chart-5`"],
            ["xLabel · yLabel", "`ScatterChart`", "what the tooltip calls the two numbers", "the keys"],
            ["xFormatter · yFormatter", "`ScatterChart`", "functions that write the two numbers, on the axes and in the tooltip", "`1,234`"],
            ["heading", "`ScatterChart`", "what stands above the chart: a label and a total", "—"],
            ["showLegend", "`ScatterChart`", "`boolean`: names the groups above the chart", "`false`"],
            ["showXAxis", "`ScatterChart`", "`boolean`: the values along the bottom", "`true`"],
            ["showYAxis", "`ScatterChart`", "`boolean`: the values at the side", "`false`"],
            ["showGridLines · showTooltip", "`ScatterChart`", "`boolean`", "`true`"],
            ["className", "`ScatterChart`", "set `h-*` for the height", "`h-76`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Recharts draws the dots. Scatter Chart adds the name, the keyboard, the focus outline and a tooltip that a screen reader hears.",
        points: [
          "title is required. A screen reader announces the chart by it, so say what the chart shows: \"Rent by size of the flat\", not \"Chart\".",
          "The arrow keys walk the dots one by one, from the lowest value along the bottom to the highest. A screen reader hears the tooltip of each: its name, its group and both numbers.",
          "Give index a key when the rows have names. Without it, a reader hears only the two numbers.",
          "The space around a dot answers the pointer too, 24px across.",
          "On a light page cyan, amber and green are under 3:1 against the background. The tooltip names the group and holds both numbers as text. When a reader needs all of them at once, put a [Table](/docs/components/table) near the chart.",
          "A chart under the keyboard's focus shows a 2px outline.",
        ],
      },
    ],
  },

  "line-chart": {
    demo: "line-chart-demo",
    usage: {
      when: "Shows how values change over time, for one line or a few. Give it rows of data in order, one for each day or hour. To compare a few separate amounts, use a [Bar Chart](/docs/components/bar-chart); to show a total and its parts over time, a stacked [Area Chart](/docs/components/area-chart); for a tiny line beside a number, a [Sparkline](/docs/components/sparkline). For a chart that needs other parts, compose Recharts in a [ChartContainer](/docs/components/chart).",
      code: "import { LineChart } from \"@/components/ui/line-chart\"\n\nconst data = [\n  { day: \"Nov 1\", desktop: 190, mobile: 156 },\n  { day: \"Nov 2\", desktop: 250, mobile: 110 },\n  { day: \"Nov 3\", desktop: 227, mobile: 99 },\n]\n\n<LineChart data={data} index=\"day\" categories={[\"desktop\", \"mobile\"]} title=\"Visitors by day\" />",
    },
    keyboard: [
      ["Tab", "Moves to the chart and shows the tooltip of its first point."],
      ["ArrowRight · ArrowLeft", "Move to the next and the previous point and show its tooltip."],
      ["Enter", "Hides the tooltip of the current point, and shows it again."],
    ],
    sections: [
      {
        id: "legend",
        title: "Legend and totals",
        text: "showLegend names the colors above the chart. showTotals does the same and adds the sum of each line.",
        example: "line-chart-legend",
      },
      {
        id: "value-axis",
        title: "Value axis",
        text: "The values at the side stay hidden until showYAxis. minValue starts the scale above zero, so small changes of a high value show, and valueFormatter writes the numbers.",
        example: "line-chart-value-axis",
      },
      {
        id: "gaps",
        title: "Missing values",
        text: "A null leaves a gap in the line, because a line across it would claim a value nobody measured. A value between two gaps shows as a dot.",
        example: "line-chart-gaps",
      },
      {
        id: "compact",
        title: "Compact",
        text: "Turn off showXAxis, showGridLines and showTooltip for a small chart in a card, and set the height with className.",
        example: "line-chart-compact",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Wrap the page in Base UI's DirectionProvider with direction=\"rtl\". The first point then stands on the right, and the labels, the tooltip and the arrow keys follow.",
        example: "line-chart-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "The CLI installs Recharts 3 with Line Chart. The root takes every prop of a div.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["data", "`LineChart`", "the rows, one object for each point", "required"],
            ["index", "`LineChart`", "the key that names the point: the day, the country", "required"],
            ["categories", "`LineChart`", "the keys to draw, one color for each", "required"],
            ["title", "`LineChart`", "what the chart shows; a screen reader reads it as the name", "required"],
            ["config", "`LineChart`", "a `label` and a `color` for a category, by its key", "the key, and the next of `--chart-1` to `--chart-5`"],
            ["valueFormatter · indexFormatter", "`LineChart`", "functions that write the values, and the names on the axis", "`1,234` · the name"],
            ["heading", "`LineChart`", "what stands above the chart: a label and a total", "—"],
            ["showLegend", "`LineChart`", "`boolean`: names the colors above the chart", "`false`"],
            ["showTotals", "`LineChart`", "`boolean`: the legend, with each category's sum", "`false`"],
            ["showXAxis", "`LineChart`", "`boolean`: the names along the bottom", "`true`"],
            ["showYAxis", "`LineChart`", "`boolean`: the values at the side", "`false`"],
            ["showGridLines · showTooltip", "`LineChart`", "`boolean`", "`true`"],
            ["minValue · maxValue", "`LineChart`", "where the value axis starts and ends", "0, and a round number above the highest value"],
            ["className", "`LineChart`", "set `h-*` for the height", "`h-76`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Recharts draws the lines and moves through the points with the keyboard. Line Chart adds the name, the focus outline and a tooltip that a screen reader hears.",
        points: [
          "title is required. A screen reader announces the chart by it, so say what the chart shows: \"Visitors by day\", not \"Chart\".",
          "The arrow keys walk the points, and a screen reader hears the tooltip of each one: the name, then every value with its label.",
          "The tooltip and the legend put a label beside each color. With two or more colors, turn on showLegend so a reader knows them before the first hover.",
          "On a light page cyan, amber and green are under 3:1 against the background. The tooltip holds the same values as text. When a reader needs all of them at once, put a [Table](/docs/components/table) near the chart.",
          "A chart under the keyboard's focus shows a 2px outline.",
        ],
      },
    ],
  },
  "donut-chart": {
    demo: "donut-chart-demo",
    usage: {
      when: "Shows how a total splits into a few parts. The total stands in the middle, and a part under the pointer takes its place. It reads best with five parts or fewer, so add the small ones up into one row named Other. To compare many parts, use a [Bar List](/docs/components/bar-list) or a [Bar Chart](/docs/components/bar-chart); for one value against a limit, a [Meter](/docs/components/meter).",
      code: "import { DonutChart } from \"@/components/ui/donut-chart\"\n\nconst data = [\n  { device: \"Desktop\", visitors: 3150 },\n  { device: \"Mobile\", visitors: 1970 },\n  { device: \"Tablet\", visitors: 1235 },\n]\n\n<DonutChart data={data} index=\"device\" category=\"visitors\" title=\"Visitors by device\" label=\"Visitors\" />",
    },
    sections: [
      {
        id: "legend",
        title: "With a list",
        text: "showLegend puts a list beside the ring, with the value and the share of every part. Use it when the reader needs the numbers without a hover, and on a touch screen.",
        example: "donut-chart-legend",
      },
      {
        id: "colors",
        title: "Colors",
        text: "config sets the label and the color of a part, by its name in the data. Here a gray part steps back behind the one that matters.",
        example: "donut-chart-colors",
      },
      {
        id: "size",
        title: "Size and thickness",
        text: "The ring is 176px. Give the chart a height, here className=\"h-72\", and the ring grows with it. thickness is in pixels and stays the same at every size.",
        example: "donut-chart-size",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Wrap the page in Base UI's DirectionProvider with direction=\"rtl\". The list then stands on the left of the ring and reads from the right.",
        example: "donut-chart-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "The CLI installs Recharts 3 with Donut Chart. The root takes every prop of a div. A negative value counts as zero.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["data", "`DonutChart`", "the rows, one object for each part", "required"],
            ["index", "`DonutChart`", "the key that names the part", "required"],
            ["category", "`DonutChart`", "the key that holds the value", "required"],
            ["title", "`DonutChart`", "what the chart shows; a screen reader reads it as the name", "required"],
            ["label", "`DonutChart`", "what the total counts, under it", "—"],
            ["thickness", "`DonutChart`", "the thickness of the ring in pixels, up to half of the way to its center", "`19.36`"],
            ["className", "`DonutChart`", "set `h-*` for a larger ring", "a ring of 176px"],
            ["config", "`DonutChart`", "a `label` and a `color` for a part, by its name", "the name, and the next of `--chart-1` to `--chart-5`"],
            ["valueFormatter", "`DonutChart`", "a function that writes the values and the total", "`1,234`"],
            ["showLegend", "`DonutChart`", "`boolean`: the list beside the ring", "`false`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The ring is a picture, and the list holds what it says.",
        points: [
          "title is required. A screen reader announces the chart by it: \"Visitors by device, group\".",
          "A screen reader always gets the list of parts, each with its value and share. showLegend also shows it on the page.",
          "The ring has no Tab stop, so the keyboard does not reach the value of one part in the middle. Turn on showLegend to give a sighted keyboard user every value.",
          "A 2px gap separates the parts, so they stay apart in print and for a reader who does not see the colors.",
        ],
      },
    ],
  },
  sparkline: {
    demo: "sparkline-demo",
    usage: {
      when: "Shows the course of a number beside the number itself: in a card, a table row or a line of text. It has no axes and no tooltip, so put the exact value next to it. To let a reader look up a day, use a [Line Chart](/docs/components/line-chart) or a [Bar Chart](/docs/components/bar-chart); for one value against a limit, a [Meter](/docs/components/meter).",
      code: "import { Sparkline } from \"@/components/ui/sparkline\"\n\n<Sparkline data={[12, 18, 15, 24, 22, 31]} title=\"Visitors, up 12% this month\" />",
    },
    sections: [
      {
        id: "table",
        title: "In a table",
        text: "One in each row of a [Table](/docs/components/table), so a reader sees which rows rise and which fall. Each fills its own height from its lowest value to its highest, so compare the shapes, not the heights.",
        example: "sparkline-table",
      },
      {
        id: "gaps",
        title: "Missing values",
        text: "A null in the data leaves a gap. A value between two gaps shows as a dot. color takes any CSS color.",
        example: "sparkline-gaps",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Wrap the page in Base UI's DirectionProvider with direction=\"rtl\", and the first value stands on the right.",
        example: "sparkline-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Sparkline is a span, so it can stand in a line of text, and it takes every prop of one. It installs no chart library.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["data", "`Sparkline`", "the numbers in order; `null` leaves a gap", "required"],
            ["title", "`Sparkline`", "what the chart shows and where it is heading", "required"],
            ["type", "`Sparkline`", "`line` · `area` · `bar`: bars start at zero", "`line`"],
            ["color", "`Sparkline`", "any CSS color", "`var(--chart-1)`"],
            ["className", "`Sparkline`", "set `h-*` and `w-*` for the size", "`h-8 w-28`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A screen reader gets a Sparkline as one image with a name.",
        points: [
          "title is required. A screen reader reads it in place of the drawing, so say the trend in words: \"Visitors, up 12% in 30 days\".",
          "Sparkline takes no focus and has nothing to press.",
          "The values are only in the drawing. Write the one that matters as text beside it.",
        ],
      },
    ],
  },
  "bar-list": {
    demo: "bar-list-demo",
    usage: {
      when: "Ranks names by a number: the most visited pages, the top countries. Each name lies over a bar as long as its value. To compare amounts over time, use a [Bar Chart](/docs/components/bar-chart); for the parts of one total, a [Donut Chart](/docs/components/donut-chart); for rows with more than one number, a [Table](/docs/components/table).",
      code: "import { BarList } from \"@/components/ui/bar-list\"\n\nconst data = [\n  { page: \"/pricing\", views: 8204 },\n  { page: \"/docs\", views: 6911 },\n  { page: \"/blog\", views: 2480 },\n]\n\n<BarList data={data} index=\"page\" category=\"views\" title=\"Views by page\" />",
    },
    keyboard: [
      ["Tab", "Moves to the next row that is a link."],
      ["Enter", "Opens the link."],
    ],
    sections: [
      {
        id: "links",
        title: "Rows as links",
        text: "href gets a row and returns where it leads. The whole row is then one link, and its bar darkens under the pointer. A row without an address stays plain text.",
        example: "bar-list-links",
      },
      {
        id: "order",
        title: "Order",
        text: "The highest value comes first. sortOrder=\"ascending\" turns that around, and \"none\" keeps the order of the data, which suits steps that follow each other. color takes any CSS color.",
        example: "bar-list-order",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the bars start on the right and the numbers stand on the left.",
        example: "bar-list-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Bar List is a ul and takes every prop of one. It installs no chart library.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["data", "`BarList`", "the rows, one object for each line", "required"],
            ["index", "`BarList`", "the key that names the row", "required"],
            ["category", "`BarList`", "the key that holds the value", "required"],
            ["title", "`BarList`", "what the list shows; a screen reader reads it as the name", "required"],
            ["href", "`BarList`", "`(row) => string`: where the row leads", "—"],
            ["valueFormatter", "`BarList`", "a function that writes the values", "`1,234`"],
            ["sortOrder", "`BarList`", "`descending` · `ascending` · `none`", "`descending`"],
            ["color", "`BarList`", "any CSS color; the bar takes a pale step of it", "`var(--chart-1)`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Bar List is a list of text, so a screen reader reads each name with its number.",
        points: [
          "title is required. A screen reader announces the list by it: \"Views by page, list, 6 items\".",
          "The bars are for the eye only. The number at the end of each row says the same.",
          "A linked row is one Tab stop with a 2px outline around the row. Its name is the row's name.",
          "A row without a value keeps its place at the end and shows a dash.",
        ],
      },
    ],
  },
  // charts:end
  tree: {
    demo: "tree-demo",
    usage: {
      when: "Shows items that hold other items: files in folders, the pages of a docs site, nested categories. A branch opens and closes, and one item can be selected. For a flat list of pages, use [Sidebar](/docs/components/sidebar) or [Navigation Menu](/docs/components/navigation-menu); for sections that open one under another with no nesting, an [Accordion](/docs/components/accordion); to pick one value from a short list, a [Select](/docs/components/select).",
      code: "import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from \"@/components/ui/tree\"\n\n<Tree aria-label=\"Files\" defaultExpanded={[\"app\"]}>\n  <TreeItem value=\"app\">\n    <TreeItemLabel>\n      <TreeItemIndicator />\n      <span>app</span>\n    </TreeItemLabel>\n    <TreeGroup>\n      <TreeItem value=\"page\">\n        <TreeItemLabel>\n          <span>page.tsx</span>\n        </TreeItemLabel>\n      </TreeItem>\n    </TreeGroup>\n  </TreeItem>\n</Tree>",
    },
    composition: "Tree\n└── TreeItem\n    ├── TreeItemLabel\n    │   └── TreeItemIndicator\n    └── TreeGroup\n        └── TreeItem\n            └── TreeItemLabel",
    keyboard: [
      ["Tab", "Moves into the tree, to the selected item or the first one, and out of it."],
      ["ArrowDown · ArrowUp", "Move to the next and the previous visible item."],
      ["ArrowRight", "Opens a shut branch. On an open one, moves to its first item."],
      ["ArrowLeft", "Closes an open branch. On a shut one or a leaf, moves to its parent."],
      ["Home · End", "Move to the first and the last visible item."],
      ["Enter · Space", "Select the item. In a tree of links, Enter follows the link."],
      ["A letter", "Moves to the next item that starts with it."],
      ["*", "Opens every branch at the focused item's level."],
    ],
    sections: [
      {
        id: "basic",
        title: "Basic",
        text: "Labels only. An item with a TreeGroup inside it is a branch, and a TreeItemIndicator in its label draws the chevron. An item with no group is a leaf, and its label lines up with a branch's text.",
        example: "tree-basic",
      },
      {
        id: "controlled",
        title: "Controlled",
        text: "value with onValueChange holds the selected item, and expanded with onExpandedChange holds the open branches. Here two buttons open and close every branch. expandOnPress={false} makes a press on a branch's row select it without opening it, and leaves opening to the chevron and the arrow keys.",
        example: "tree-controlled",
      },
      {
        id: "links",
        title: "Links",
        text: "For a tree that navigates, set mode=\"none\" and render each row as a link: render={<a href=\"…\" />} on TreeItemLabel. current on a TreeItem marks the page the reader is on with aria-current=\"page\", and Tab lands on it. The link takes no Tab stop of its own. Enter on the item follows it.",
        example: "tree-links",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled TreeItem cannot be selected or opened, and everything inside a disabled branch is disabled too. The arrow keys still stop on it, so a screen reader finds it. Say why beside it: here a [Badge](/docs/components/badge) names the plan that unlocks it. disabled on Tree disables every item.",
        example: "tree-disabled",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the chevron points left, each level steps in from the right, and the keys swap: ArrowLeft opens a branch and ArrowRight closes it.",
        example: "tree-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Tree is a ul and TreeItem an li, built on the parts [Base UI](https://base-ui.com) uses for its own lists. TreeItemLabel is the row, TreeItemIndicator the chevron and TreeGroup the list of a branch's items. Every part takes className and the props of its element. The label carries data-selected, data-current, data-expanded, data-branch and data-disabled for styling.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["mode", "`Tree`", "`single` · `none`", "`single`"],
            ["value · defaultValue", "`Tree`", "`string | null`: the selected item", "`null`"],
            ["onValueChange", "`Tree`", "`(value) => void`", "—"],
            ["expanded · defaultExpanded", "`Tree`", "`string[]`: the open branches", "`[]`"],
            ["onExpandedChange", "`Tree`", "`(expanded) => void`", "—"],
            ["expandOnPress", "`Tree`", "`boolean`: a press on a branch's row opens or closes it", "`true`"],
            ["disabled", "`Tree` · `TreeItem`", "`boolean`: stays focusable (aria-disabled)", "`false`"],
            ["value", "`TreeItem`", "`string`: unique in the tree", "required"],
            ["current", "`TreeItem`", "`boolean`: aria-current=\"page\", for a tree of links", "`false`"],
            ["render", "`TreeItemLabel`", "an element to draw the row as, such as `<a href=\"…\" />`", "a `div`"],
            ["children", "`TreeItemIndicator`", "your own mark in place of the chevron", "a chevron"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Tree follows the WAI-ARIA tree view pattern, checked key by key in its tests.",
        points: [
          "The roles are the WAI-ARIA tree view's: tree, treeitem and group, with aria-level on each item, aria-expanded on a branch and aria-selected where items can be selected.",
          "Give the tree a name with aria-label or aria-labelledby. Without one a screen reader says only \"tree\", and a warning shows in development.",
          "Each item takes its name from its own row, so a screen reader reads \"app\" for an open folder and not every file inside it.",
          "The tree is one Tab stop: the selected item, or the current page, or the first item. A focused item shows a 2px outline on its row.",
          "Selection never follows the arrow keys. Enter or Space selects, so moving through the tree changes nothing by itself.",
          "A disabled item keeps aria-disabled and its place on the arrow keys' path.",
          "The chevron is hidden from a screen reader: aria-expanded says the same.",
          "In Windows High Contrast the selected and the current row take the system's highlight colors.",
          "Not yet: several selected items, checkboxes, and branches that load when they open.",
        ],
      },
    ],
  },
  rating: {
    demo: "rating-demo",
    usage: {
      when: "Collects a score from a row of stars, such as how a stay went, or shows one, such as an average from reviews. Each star is a radio, so it works as a [Radio Group](/docs/components/radio-group): one value, one Tab stop, arrow keys. For a number on a wider scale, use a [Slider](/docs/components/slider) or a [Number Field](/docs/components/number-field); for a level against a limit, a [Meter](/docs/components/meter).",
      code: "import { Rating } from \"@/components/ui/rating\"\n\n<Rating aria-label=\"Your rating\" defaultValue={4} />",
    },
    keyboard: [
      ["Tab", "Moves to the chosen star, or the first one."],
      ["ArrowRight · ArrowUp", "Raise the score by one step."],
      ["ArrowLeft · ArrowDown", "Lower the score by one step."],
      ["Space", "Picks the focused star. With deselectable, clears the chosen one."],
    ],
    sections: [
      {
        id: "sizes",
        title: "Sizes",
        text: "size sets the stars to 16, 20 or 24px: sm, default and lg. The line stays 1.5px at 16 and 20, and takes the icon's own 2 at 24.",
        example: "rating-sizes",
      },
      {
        id: "half-stars",
        title: "Half stars",
        text: "step={0.5} splits each star in two. A press on the first half of a star picks the half score, and each half is its own radio with its own name, such as \"2.5 stars\".",
        example: "rating-half",
      },
      {
        id: "max",
        title: "More or fewer stars",
        text: "max sets how many stars there are: 10 for a score out of ten, 3 for a short scale. Each star is still one radio, named by its score, and the arrow keys go round all of them.",
        example: "rating-max",
      },
      {
        id: "icon",
        title: "Another icon",
        text: "icon takes an svg of yours in place of the star, a heart for a favourite. The same icon draws the empty score as an outline and the chosen one filled, so pass one shape, not two. Say what the icon counts in getValueLabel, or a screen reader still hears \"3 stars\".",
        example: "rating-icon",
      },
      {
        id: "read-only",
        title: "Read-only",
        text: "readOnly shows a score that cannot change, such as an average. Any number shows: 4.2 fills a fifth of the last star. The rating is then one image, and a screen reader hears \"Rated 4.2 out of 5\". Put the number beside it in text as well.",
        example: "rating-read-only",
      },
      {
        id: "deselectable",
        title: "Deselectable",
        text: "With deselectable a press on the chosen star clears the score, and so does Space on it. onValueChange then gets null. After a clear the stars show no hover preview until the pointer leaves them, so the cleared star does not look chosen.",
        example: "rating-deselectable",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled rating fades, cannot change and sends nothing with its form. Its stars still take focus, so a screen reader finds the rating: say why it is disabled in a line near it and point at that line with aria-describedby.",
        example: "rating-disabled",
      },
      {
        id: "form",
        title: "Form",
        text: "In a form the score goes out under name, as a number in text. required stops the form until there is a score, and a reset returns to defaultValue. In a [Field](/docs/components/field) the FieldLabel names the rating.",
        example: "rating-form",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the first star is on the right and a half star fills from the right. Wrap the app in Base UI's DirectionProvider so ArrowLeft raises the score. getValueLabel writes each star's name in your language.",
        example: "rating-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Rating is one part, built on [Base UI's Radio Group](https://base-ui.com/react/components/radio). It takes className and the props of a div. Each star is a span with data-slot=\"rating-item\", data-filled or data-partial, and --rating-fill from 0 to 1 for how much of it the score covers.",
        table: {
          head: ["Prop", "Values", "Default"],
          rows: [
            ["value · defaultValue", "`number | null`: the score", "`null`"],
            ["onValueChange", "`(value) => void`: the new score, or `null` after a clear", "—"],
            ["max", "`number`: how many stars", "`5`"],
            ["step", "`1` · `0.5`", "`1`"],
            ["size", "`sm` · `default` · `lg` (16 · 20 · 24)", "`default`"],
            ["deselectable", "`boolean`: a press on the chosen star clears it", "`false`"],
            ["readOnly", "`boolean`: one image with a score that cannot change", "`false`"],
            ["disabled", "`boolean`: stays focusable (aria-disabled), sends nothing", "`false`"],
            ["name · required", "the form name, and whether the form needs a score", "—"],
            ["getValueLabel", "`(value, max, readOnly) => string`: each star's name and the read-only name", "\"3 stars\" · \"Rated 4.2 out of 5\""],
            ["icon", "an svg of yours in place of the star", "a star"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Rating follows the WAI-ARIA radio group pattern through Base UI.",
        points: [
          "The row is a radio group and each star a radio, named by its score: \"1 star\", \"2 stars\", \"2.5 stars\".",
          "Name the rating with aria-label or aria-labelledby, or put it in a Field with a label. A warning shows in development when nothing names it.",
          "It is one Tab stop: the chosen star, or the first. A focused star shows a 2px outline around the whole star, whichever half has focus.",
          "The hover preview is for a mouse only. A finger picks a score at once, and the keyboard changes the score itself.",
          "An empty star is an outline and a filled one is solid, so the score does not rest on color. Both keep 3:1 against the page.",
          "A read-only rating is role=\"img\" with the score in its name, and its stars hold no controls.",
          "In Windows High Contrast the filled stars take the system's highlight color.",
        ],
      },
    ],
  },
  timeline: {
    demo: "timeline-demo",
    usage: {
      when: "Shows things that happened, or will, in order: a project's activity, a changelog, the steps of an order. It is an ordered list with a mark and a line beside it, and nothing in it is a control. For steps a person moves through in a form, use [Tabs](/docs/components/tabs) or your own stepper; for how far one task is, [Progress](/docs/components/progress); for rows a reader compares, a [Table](/docs/components/table).",
      code: "import { Timeline, TimelineConnector, TimelineDescription, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from \"@/components/ui/timeline\"\n\n<Timeline aria-label=\"Activity\">\n  <TimelineItem>\n    <TimelineMarker />\n    <TimelineConnector />\n    <TimelineTitle>Deployed to production</TimelineTitle>\n    <TimelineTime dateTime=\"2026-11-10T14:32\">2:32 PM</TimelineTime>\n    <TimelineDescription>Version 2.4.1 is live.</TimelineDescription>\n  </TimelineItem>\n</Timeline>",
    },
    composition: "Timeline\n└── TimelineItem\n    ├── TimelineMarker\n    ├── TimelineConnector\n    ├── TimelineTitle\n    ├── TimelineTime\n    └── TimelineDescription",
    sections: [
      {
        id: "status",
        title: "Status",
        text: "status on a TimelineItem says where an event stands in a process: complete fills the dot, current rings it, upcoming leaves it hollow and softens the title. The current step also gets aria-current=\"step\". The mark is only for the eye, so the current step's title says \"on its way\" in words too.",
        example: "timeline-status",
      },
      {
        id: "icons",
        title: "Icons",
        text: "Children of TimelineMarker replace the dot with an icon in a filled circle. Set --timeline-marker to 24px on the Timeline so the circle has room: [--timeline-marker:--spacing(6)]. A link in a TimelineDescription takes an underline.",
        example: "timeline-icons",
      },
      {
        id: "horizontal",
        title: "Horizontal",
        text: "orientation=\"horizontal\" lays the events in a row with the line running between the marks, for a roadmap or a few short steps. Each event takes an equal share of the width, so keep the titles short. On a narrow screen a vertical timeline reads better.",
        example: "timeline-horizontal",
      },
      {
        id: "headings",
        title: "Headings",
        text: "TimelineTitle is a div. With render={<h3 />} it is a heading, which suits a changelog: a screen reader user moves from version to version by heading.",
        example: "timeline-headings",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the line and the marks sit on the right and the text starts beside them. You set nothing else.",
        example: "timeline-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Timeline is an ol and TimelineItem an li. TimelineMarker and TimelineConnector are spans hidden from a screen reader, TimelineTime is a time element, and the title and the description are divs. Every part takes className and the props of its element, and every part inside an item is optional.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["orientation", "`Timeline`", "`vertical` · `horizontal`", "`vertical`"],
            ["status", "`TimelineItem`", "`complete` · `current` · `upcoming`", "—"],
            ["children", "`TimelineMarker`", "an icon in place of the dot", "a dot"],
            ["render", "`TimelineTitle`", "an element to draw the title as, such as `<h3 />`", "a `div`"],
            ["dateTime", "`TimelineTime`", "the date a machine reads, as on a `time` element", "—"],
            ["--timeline-marker", "`Timeline`", "the marker's size: a CSS variable, set with a class", "`20px`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Timeline is plain content in a list.",
        points: [
          "It is an ordered list, so a screen reader says how many events there are and which one it is on. Give it an aria-label that says what the events are.",
          "Nothing in a timeline takes focus but the links and buttons you put in an event.",
          "The marker and the line have aria-hidden. A status the dot shows must also be in the title or the description.",
          "The current step has aria-current=\"step\".",
          "TimelineTime renders a time element: pass dateTime so the date is exact for a machine while the text stays friendly.",
          "The dots and the line keep a mark in Windows High Contrast, in the system's text color.",
        ],
      },
    ],
  },
  listbox: {
    demo: "listbox-demo",
    usage: {
      when: "Shows a list of options that stays in view, to choose one or several from: the rows a Select hides behind its button. Use it when there is room and the choices deserve to stay in sight. To save room, use a [Select](/docs/components/select); to search a long list, a [Combobox](/docs/components/combobox); for two to five choices in a form, a [Radio Group](/docs/components/radio-group) or checkboxes; for commands, a [Command](/docs/components/command) list.",
      code: "import { Listbox, ListboxItem, ListboxItemIndicator } from \"@/components/ui/listbox\"\n\n<Listbox aria-label=\"Plan\" defaultValue=\"pro\">\n  <ListboxItem value=\"free\">\n    Free\n    <ListboxItemIndicator />\n  </ListboxItem>\n  <ListboxItem value=\"pro\">\n    Pro\n    <ListboxItemIndicator />\n  </ListboxItem>\n</Listbox>",
    },
    composition: "Listbox\n├── ListboxGroup\n│   ├── ListboxGroupLabel\n│   └── ListboxItem\n│       └── ListboxItemIndicator\n├── ListboxSeparator\n└── ListboxItem\n    └── ListboxItemIndicator",
    keyboard: [
      ["Tab", "Moves to the chosen option, or the first one, and out of the list."],
      ["ArrowDown · ArrowUp", "Move to the next and the previous option. A single list chooses it."],
      ["Home · End", "Move to the first and the last option."],
      ["Space · Enter", "Choose the focused option. In a multiple list, turn it on or off."],
      ["A letter", "Moves to the next option that starts with it."],
      ["Ctrl + A · ⌘ + A", "In a multiple list, choose every option, then none."],
    ],
    sections: [
      {
        id: "multiple",
        title: "Multiple",
        text: "multiple lets several options be chosen, and the value is then an array. A press or Space turns an option on and off, Shift with a press chooses everything from the last chosen option to this one, and Ctrl or Command with A chooses all, then none. The arrow keys only move, so walking the list changes nothing.",
        example: "listbox-multiple",
      },
      {
        id: "groups",
        title: "Groups",
        text: "ListboxGroup holds options that belong together and ListboxGroupLabel names them. ListboxSeparator draws a line between groups. The arrow keys move through every option as one list.",
        example: "listbox-groups",
      },
      {
        id: "icons",
        title: "Icons",
        text: "An svg before an option's text takes 14px, beside the 14px text. ListboxItemIndicator is the check at the end of a chosen option. It keeps its room on the others, so the text never moves.",
        example: "listbox-icons",
      },
      {
        id: "scroll",
        title: "Scrolling",
        text: "Give the list a max-h-* class and it scrolls. The arrow keys bring the focused option into view, and a typed letter jumps to the next option that starts with it.",
        example: "listbox-scroll",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled ListboxItem cannot be chosen. The arrow keys still stop on it, so a screen reader finds it: say why beside it, here with a [Badge](/docs/components/badge). disabled on Listbox disables every option, and the form then gets nothing.",
        example: "listbox-disabled",
      },
      {
        id: "form",
        title: "Form",
        text: "With name the list sends each chosen value under that name: one hidden input per choice, placed after the list. A multiple list sends the name once for each.",
        example: "listbox-form",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the text starts on the right and the check sits on the left. The keys stay the same, since the list runs top to bottom.",
        example: "listbox-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Every part is a div and takes className and the props of one. Listbox stands on the parts [Base UI](https://base-ui.com) uses for its own lists. A chosen option carries data-selected, and a disabled one data-disabled.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["multiple", "`Listbox`", "`boolean`: several choices; the value is an array", "`false`"],
            ["value · defaultValue", "`Listbox`", "`string | null`, or `string[]` with `multiple`", "`null` · `[]`"],
            ["onValueChange", "`Listbox`", "`(value) => void`", "—"],
            ["name", "`Listbox`", "the form name of each chosen value", "—"],
            ["disabled", "`Listbox` · `ListboxItem`", "`boolean`: stays focusable (aria-disabled)", "`false`"],
            ["value", "`ListboxItem`", "`string`: unique in the list", "required"],
            ["children", "`ListboxItemIndicator`", "your own mark in place of the check", "a check"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Listbox follows the WAI-ARIA listbox pattern, checked key by key in its tests.",
        points: [
          "The roles are the WAI-ARIA listbox's: listbox, option with aria-selected on each, group for a ListboxGroup, and aria-multiselectable on a multiple list.",
          "Give the list a name with aria-label or aria-labelledby. A warning shows in development when nothing names it.",
          "The list is one Tab stop: the first chosen option, or the first option. Tab alone never chooses anything.",
          "In a single list the choice follows the arrow keys, Home, End and typing, as in a native list. In a multiple list it does not: Space chooses.",
          "A focused option shows a 2px outline, and a chosen one a fill and a check, so the choice does not rest on color.",
          "A disabled option keeps aria-disabled and its place on the arrow keys' path.",
          "Keep buttons, links and search fields outside the list: a list box may hold only options and groups.",
          "In Windows High Contrast a chosen option takes the system's highlight colors.",
          "Not yet: Shift with the arrow keys to extend a range, and a list that keeps focus on itself and points at an option.",
        ],
      },
    ],
  },
  "token-input": {
    demo: "token-input-demo",
    usage: {
      when: "Collects several short pieces of text in one field: tags, email addresses, names. Each piece becomes a token before the text, added with Enter or a comma and removed with Backspace or its × button. To choose several values from a known list, use a [Combobox](/docs/components/combobox) or a [Listbox](/docs/components/listbox); for one line of free text, an [Input](/docs/components/input). The tokens always come before the text: this is not an editor with tokens inside a sentence.",
      code: "import { TokenInput } from \"@/components/ui/token-input\"\n\n<TokenInput aria-label=\"Tags\" defaultValue={[\"design\", \"react\"]} placeholder=\"Add a tag\" />",
    },
    keyboard: [
      ["Enter · ,", "Make a token from the text. Enter in the empty field submits the form."],
      ["Backspace", "In the empty field, moves onto the last token. On a token, removes it."],
      ["ArrowLeft · ArrowRight", "Move between the tokens and the text."],
      ["Home · End", "On a token, move to the first token and back to the text."],
      ["Delete", "On a token, removes it."],
    ],
    sections: [
      {
        id: "sizes",
        title: "Sizes",
        text: "size sets the least height: 28, 32, 36 or 40px, the heights of Input and Button, with one row of tokens. The field grows when the tokens wrap to a second row.",
        example: "token-input-sizes",
      },
      {
        id: "validate",
        title: "Validation",
        text: "validate gets the text and the current tokens and returns false to refuse it. The text then stays in the field to fix. Here only an email address becomes a token. Pasted text splits on commas and new lines, so a pasted list adds every valid address at once.",
        example: "token-input-validate",
      },
      {
        id: "max",
        title: "Limit",
        text: "max stops the field at a number of tokens. Say the limit and the count near the field, as the FieldDescription does here, so the stop is no surprise.",
        example: "token-input-max",
      },
      {
        id: "disabled",
        title: "Disabled and read-only",
        text: "disabled fades the field, which takes no focus and sends nothing with a form. readOnly shows the tokens at full strength with no × buttons and still sends them. Say who can change the value in a FieldDescription.",
        example: "token-input-disabled",
      },
      {
        id: "form",
        title: "Form",
        text: "With name a form gets each token under that name, as a multiple select does. Enter with text in the field makes a token; Enter in the empty field submits the form. In a [Field](/docs/components/field) the FieldLabel names the text input.",
        example: "token-input-form",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Under dir=\"rtl\" the tokens start on the right and ArrowRight steps back onto the last one. getRemoveLabel and getAnnouncement write the × buttons' names and the spoken changes in your language.",
        example: "token-input-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "TokenInput is one part on [Input Group](/docs/components/input-group)'s surface. Its text input is [Base UI's Input](https://base-ui.com/react/components/input) and takes every prop of an input: placeholder, type, inputMode, aria-label.",
        table: {
          head: ["Prop", "Values", "Default"],
          rows: [
            ["value · defaultValue", "`string[]`: the tokens", "`[]`"],
            ["onValueChange", "`(value) => void`", "—"],
            ["size", "`xs` · `sm` · `default` · `lg` (28 · 32 · 36 · 40 at least)", "`default`"],
            ["delimiters", "`string[]`: keys that make a token, beside Enter", "`[\",\"]`"],
            ["max", "`number`: the most tokens", "—"],
            ["allowDuplicates", "`boolean`", "`false`"],
            ["validate", "`(token, value) => boolean`", "—"],
            ["name", "the form name of each token", "—"],
            ["disabled · readOnly", "`boolean`", "`false`"],
            ["getRemoveLabel", "`(token) => string`: a × button's name", "\"Remove design\""],
            ["getAnnouncement", "`(token, change) => string`: what a screen reader hears", "\"design added\""],
            ["className · containerClassName", "classes for the text input, and for the frame", "—"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Token Input is a text input with a list of buttons before it. No WAI-ARIA pattern covers it, so it keeps to plain roles.",
        points: [
          "The text input is the one Tab stop. From it, ArrowLeft or Backspace at the start steps onto the last token's × button, and the arrow keys move between the buttons.",
          "The tokens are a list, and each × is a real button named \"Remove\" and the token's text.",
          "A polite status says which token came in and which went out, so a change is never silent.",
          "Name the field with aria-label or a FieldLabel. A warning shows in development when nothing names it.",
          "Backspace never removes a token in one press from the text: the first press moves onto it, the second removes it.",
          "Text left in the field becomes a token when focus leaves, so Tab loses nothing you typed.",
          "The field shows focus as Input does, and a focused × button shows its own outline.",
        ],
      },
    ],
  },
  "color-picker": {
    demo: "color-picker-demo",
    usage: {
      when: "Chooses a color, such as a brand, a label or a theme color. The value is a hex string, and every part edits it: an area for saturation and brightness, a slider for hue and one for alpha, a text field and presets. Use the parts you need. When the choice is one of a few named colors, presets alone or a [Radio Group](/docs/components/radio-group) say it more plainly. The picker usually sits in a [Popover](/docs/components/popover).",
      code: "import { ColorPicker, ColorPickerArea, ColorPickerAreaThumb, ColorPickerInput, ColorPickerSlider } from \"@/components/ui/color-picker\"\n\n<ColorPicker aria-label=\"Brand color\" defaultValue=\"#0ea5e9\">\n  <ColorPickerArea>\n    <ColorPickerAreaThumb />\n  </ColorPickerArea>\n  <ColorPickerSlider channel=\"hue\" />\n  <ColorPickerInput />\n</ColorPicker>",
    },
    composition: "ColorPicker\n├── ColorPickerArea\n│   └── ColorPickerAreaThumb\n├── ColorPickerSlider (hue)\n├── ColorPickerSlider (alpha)\n├── ColorPickerSwatch\n├── ColorPickerInput\n└── ColorPickerSwatches\n    └── ColorPickerSwatchItem",
    keyboard: [
      ["Tab", "Moves through the area's thumb, each slider, the hex field and each preset."],
      ["Arrow keys", "On the area: left and right change saturation, up and down brightness, by 1%. With Shift, by 10%."],
      ["Home · End", "On the area: no saturation and full saturation. On a slider: its least and its most."],
      ["Page Up · Page Down", "On the area: brightness by 10%. On a slider: a larger step."],
      ["Enter", "In the hex field: reads the typed color. Escape puts the current one back."],
    ],
    sections: [
      {
        id: "alpha",
        title: "Alpha",
        text: "A second ColorPickerSlider with channel=\"alpha\" sets how opaque the color is. A see-through color shows a checkerboard behind it, in the slider's track and in the swatch, and its hex gains two digits: #8b5cf680.",
        example: "color-picker-alpha",
      },
      {
        id: "presets",
        title: "Presets",
        text: "ColorPickerSwatches holds ColorPickerSwatchItem buttons, each with a value. A press sets the color, and the current one keeps an outline in the text color. Give each an aria-label with the color's name: without one its hex is its name. Presets work alone, for a label or a folder color.",
        example: "color-picker-presets",
      },
      {
        id: "popover",
        title: "In a Popover",
        text: "The usual place for a picker: the content of a [Popover](/docs/components/popover) whose trigger is a [Button](/docs/components/button) showing the color and its hex. Hold the color in state with value and onValueChange so the button follows it.",
        example: "color-picker-popover",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "disabled on ColorPicker fades it, and no part changes the color: the area, the sliders, the field and the presets. The form gets nothing. Say why in a line near it and point at the line with aria-describedby.",
        example: "color-picker-disabled",
      },
      {
        id: "form",
        title: "Form",
        text: "With name the form gets the color as hex. Enter in the hex field reads the typed color and does not submit the form. This small picker is a hue slider, a swatch and the field.",
        example: "color-picker-form",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Inside Base UI's DirectionProvider the hue and alpha sliders run from the right and the row under them mirrors. The area and the hex stay left to right, since a color has no reading direction: saturation grows to the right on every page.",
        example: "color-picker-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "The sliders are [Base UI's Slider](https://base-ui.com/react/components/slider) and the field is [Input](/docs/components/input). ColorPicker writes the color as CSS variables on itself, for a part of your own: --color-picker-color (with the alpha), --color-picker-opaque and --color-picker-hue. Every part takes className.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["value · defaultValue", "`ColorPicker`", "hex: `#0ea5e9`, or `#0ea5e980` with an alpha", "`#000000`"],
            ["onValueChange", "`ColorPicker`", "`(hex) => void`, on every change, also while dragging", "—"],
            ["name", "`ColorPicker`", "the form name of the color", "—"],
            ["disabled", "`ColorPicker`", "`boolean`", "`false`"],
            ["channel", "`ColorPickerSlider`", "`hue` · `alpha`", "required"],
            ["aria-label", "`ColorPickerSlider` · `ColorPickerAreaThumb` · `ColorPickerInput`", "the part's name, for another language", "\"Hue\" · \"Alpha\" · \"Saturation and brightness\" · \"Hex color\""],
            ["getValueText", "`ColorPickerAreaThumb`", "`(saturation, brightness) => string`", "\"Saturation 94%, brightness 91%\""],
            ["value", "`ColorPickerSwatchItem`", "the preset's hex", "required"],
            ["size", "`ColorPickerInput`", "Input's sizes: `xs` · `sm` · `default` · `lg`", "`default`"],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Each part of the picker is a control of its own, reached with Tab.",
        points: [
          "The picker is a group: name it with aria-label or aria-labelledby. A warning shows in development when nothing names it.",
          "The area's thumb is a slider that a screen reader hears as both numbers: \"Saturation 94%, brightness 91%\". The arrow keys move it by 1%, and by 10% with Shift.",
          "The hue and alpha sliders have names and say their value in degrees and percent.",
          "Every preset is a button with aria-pressed. Name each in words: a hex code tells a listener little.",
          "A color is hard to judge by eye alone, so keep the hex field in the picker: it is the exact value, and the way to enter a known one.",
          "The swatch is for the eye only and hidden from a screen reader.",
          "In Windows High Contrast the area, the tracks, the swatch and the presets keep their own colors.",
          "Not yet: other color spaces (HSL, RGB, OKLCH), a field per channel and the browser's eye dropper.",
        ],
      },
    ],
  },
  "image-cropper": {
    demo: "image-cropper-demo",
    usage: {
      when: "Chooses the part of a picture to keep, such as a profile photo or a cover image. The reader moves and resizes a selection over the image, and the crop comes out as a box in the image's own pixels. To show a picture at a fixed shape with no choice, use [Aspect Ratio](/docs/components/aspect-ratio); to show a person's photo, an [Avatar](/docs/components/avatar).",
      code: "import { ImageCropper, ImageCropperHandle, ImageCropperImage, ImageCropperSelection, ImageCropperViewport } from \"@/components/ui/image-cropper\"\n\n<ImageCropper aria-label=\"Cover photo\" src={src} aspectRatio={16 / 9} onCropChange={setCrop}>\n  <ImageCropperViewport>\n    <ImageCropperImage alt=\"Your cover photo\" />\n    <ImageCropperSelection>\n      <ImageCropperHandle position=\"nw\" />\n      <ImageCropperHandle position=\"se\" />\n    </ImageCropperSelection>\n  </ImageCropperViewport>\n</ImageCropper>",
    },
    composition: "ImageCropper\n└── ImageCropperViewport\n    ├── ImageCropperImage\n    └── ImageCropperSelection\n        ├── ImageCropperGrid\n        └── ImageCropperHandle",
    keyboard: [
      ["Tab", "Moves to the selection."],
      ["Arrow keys", "Move the selection by a hundredth of the image's width."],
      ["Shift + arrow keys", "Move it ten times as far."],
      ["Alt + arrow keys", "Resize it from its bottom right corner. With Shift, ten times as far."],
    ],
    sections: [
      {
        id: "aspect-ratio",
        title: "Aspect ratio",
        text: "aspectRatio keeps the crop's width over its height while a handle moves: 1 for a square, 16 / 9 for wide. Changing it refits the crop about its middle. Without one the crop is free. minWidth and minHeight, in image pixels, stop it from getting too small to use.",
        example: "image-cropper-aspect-ratio",
      },
      {
        id: "handles",
        title: "Handles",
        text: "Each ImageCropperHandle sits on a corner or an edge of the selection: nw, n, ne, e, se, s, sw, w. A corner moves two sides and an edge one. Use the ones the task needs: four corners are enough for most crops.",
        example: "image-cropper-handles",
      },
      {
        id: "crop-image",
        title: "Cutting the file",
        text: "cropImage(src, crop) draws the crop on a canvas in the browser and returns a Blob to upload or show. It takes the picture's address or an image element, and a type and a quality for JPEG and WebP. A picture from another site must allow it with CORS headers, or the browser refuses to hand the pixels back.",
        example: "image-cropper-result",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "A disabled cropper shows the crop and lets nothing change it, by pointer or by keyboard. The selection still takes focus, so a screen reader finds it: say why in a line near it and point at the line with aria-describedby.",
        example: "image-cropper-disabled",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "A picture has no reading direction, so nothing mirrors under dir=\"rtl\": the image's left stays left, and ArrowLeft moves the crop left. aria-label and getValueText on ImageCropperSelection write its name and its position in your language.",
        example: "image-cropper-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Every part takes className and the props of its element. The file also exports cropImage(source, crop, { type, quality }) and the Crop type. ImageCropperGrid draws lines in thirds over the selection and takes no props of its own.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["src", "`ImageCropper`", "the picture's address", "required"],
            ["crop · defaultCrop", "`ImageCropper`", "`{ x, y, width, height }` in the image's own pixels", "the middle, four fifths as large as fits"],
            ["onCropChange", "`ImageCropper`", "`(crop) => void`, on every change, also during a drag", "—"],
            ["aspectRatio", "`ImageCropper`", "`number`: width over height", "free"],
            ["minWidth · minHeight", "`ImageCropper`", "`number`, in image pixels", "`16`"],
            ["disabled", "`ImageCropper`", "`boolean`: the selection stays focusable", "`false`"],
            ["alt", "`ImageCropperImage`", "what the picture shows", "required"],
            ["position", "`ImageCropperHandle`", "`nw` · `n` · `ne` · `e` · `se` · `s` · `sw` · `w`", "required"],
            ["getValueText", "`ImageCropperSelection`", "`(crop) => string`: what a screen reader hears", "\"480 by 300 pixels, 160 from the left and 100 from the top\""],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "The keyboard makes any crop a pointer makes.",
        points: [
          "The cropper is a group: name it with aria-label or aria-labelledby. A warning shows in development when nothing names it.",
          "Until the picture has loaded the group has aria-busy and no selection.",
          "The selection is the one Tab stop. A screen reader hears its size and its place in pixels, and again after every move.",
          "Everything a handle does, the keyboard does from the selection: the arrow keys move it, and with Alt they resize it from its bottom right corner. The handles are hidden from a screen reader and take no focus.",
          "Give ImageCropperImage an alt that says what the picture shows.",
          "The handles are 12px squares in a 24px area, so a finger finds them.",
          "The focused selection shows a 2px outline. In Windows High Contrast its edge takes the system's highlight color.",
          "Not yet: zoom, rotation, flipping and a round selection for avatars.",
        ],
      },
    ],
  },
  carousel: {
    demo: "carousel-demo",
    usage: {
      when: "Shows a set of slides one step at a time, such as product photos, testimonials or cards that do not fit in a row. People move it with the Previous and Next buttons, a drag or a swipe, and the arrow keys. A carousel hides most of its content, so use it when seeing one slide at a time is the point; for content people should scan at once, a grid of [Cards](/docs/components/card) reads faster. To switch between named views use [Tabs](/docs/components/tabs), and for a long row that scrolls freely, a [Scroll Area](/docs/components/scroll-area).",
      code: "import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from \"@/components/ui/carousel\"\n\n<Carousel aria-label=\"Featured products\">\n  <CarouselContent>\n    <CarouselItem>...</CarouselItem>\n    <CarouselItem>...</CarouselItem>\n    <CarouselItem>...</CarouselItem>\n  </CarouselContent>\n  <CarouselPrevious />\n  <CarouselNext />\n</Carousel>",
    },
    composition: "Carousel\n├── CarouselContent\n│   ├── CarouselItem\n│   └── CarouselItem\n├── CarouselPrevious\n├── CarouselNext\n└── CarouselIndicators",
    keyboard: [
      ["Tab", "Moves through the buttons, the dots and whatever the slides in view hold. It skips slides out of view."],
      ["ArrowRight · ArrowLeft", "With focus anywhere in a horizontal carousel, go to the next and the previous slide. Right to left they swap."],
      ["ArrowDown · ArrowUp", "The same in a vertical carousel."],
      ["Enter · Space", "Press the focused button or dot."],
    ],
    sections: [
      {
        id: "sizes",
        title: "Sizes",
        text: "A slide fills the carousel. A basis class on each CarouselItem shows several at once: basis-1/2 for two, basis-1/3 for three, and a breakpoint changes the number with the screen. Add opts={{ align: \"start\" }} so the first slide lines up with the edge.",
        example: "carousel-size",
      },
      {
        id: "spacing",
        title: "Spacing",
        text: "The space between slides is padding at the start of each slide and the same negative margin on the row: ps-4 with -ms-4 by default. Change both together, here to ps-1 and -ms-1. Use the logical classes (ps, ms) and not pl and ml, so the space stays on the right side when the page reads right to left.",
        example: "carousel-spacing",
      },
      {
        id: "orientation",
        title: "Orientation",
        text: "orientation=\"vertical\" stacks the slides and moves them up and down. The buttons go above and below, and the keys are ArrowUp and ArrowDown. Give CarouselContent a height, since a column has none of its own.",
        example: "carousel-orientation",
      },
      {
        id: "indicators",
        title: "Indicators",
        text: "CarouselIndicators draws a dot for each stop of the carousel. The wide dot is the slide that shows, and pressing another goes to it. Every dot is a Tab stop, so leave them out when there are many slides.",
        example: "carousel-indicators",
      },
      {
        id: "loop",
        title: "Loop",
        text: "opts takes Embla's options. loop: true goes from the last slide on to the first, so the buttons never stop. Without it a button at the end does nothing and fades, and keeps its place in the Tab order.",
        example: "carousel-loop",
      },
      {
        id: "embla-api",
        title: "Embla's API",
        text: "setApi hands you Embla's API once the carousel is ready: scrollTo, selectedScrollSnap, on(\"select\") and the rest. Inside the carousel the useCarousel hook gives the same API with the state already read: selected, snaps, canScrollPrev, canScrollNext and playing.",
        example: "carousel-api",
      },
      {
        id: "autoplay",
        title: "Autoplay",
        text: "plugins takes Embla's plugins. With embla-carousel-autoplay the slides move by themselves, and stop when someone presses a button, drags, or moves focus into the carousel. Slides that move on their own need a button that stops them, placed before the slides so the keyboard reaches it first. The carousel tells a screen reader nothing about arriving slides while it plays.",
        example: "carousel-autoplay",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "Inside a DirectionProvider with direction=\"rtl\" the first slide sits on the right, Next moves to the left, the chevrons mirror and ArrowLeft goes on. You set no option: the carousel passes the direction to Embla. aria-label on the buttons, the slides and the dots writes their names in your language.",
        example: "carousel-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "Every part takes className and the props of its element. CarouselPrevious and CarouselNext are [Buttons](/docs/components/button) and take a Button's props. On CarouselContent, className goes to the row of slides inside the window. The file also exports the useCarousel hook and the CarouselApi type.",
        table: {
          head: ["Prop", "On", "Values", "Default"],
          rows: [
            ["orientation", "`Carousel`", "`horizontal` · `vertical`", "`horizontal`"],
            ["opts", "`Carousel`", "Embla's options: `align`, `loop`, `slidesToScroll`, `dragFree`, `duration` and the rest", "—"],
            ["plugins", "`Carousel`", "an array of Embla plugins", "—"],
            ["setApi", "`Carousel`", "`(api) => void`, called once the carousel is ready", "—"],
            ["aria-label", "`CarouselItem`", "the slide's name", "\"2 of 5\""],
            ["variant · size", "`CarouselPrevious` · `CarouselNext`", "a Button's variants and sizes", "`outline` · `icon-sm`"],
            ["aria-label", "`CarouselPrevious` · `CarouselNext`", "the button's name", "\"Previous slide\" · \"Next slide\""],
            ["getLabel", "`CarouselIndicators`", "`(index) => string`: the name of each dot", "\"Slide 1\""],
            ["aria-label", "`CarouselIndicators`", "the name of the group of dots", "\"Choose slide\""],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "A carousel shows part of its content at a time, so a screen reader and the keyboard need to know what shows and how to move.",
        points: ["The carousel is a region that a screen reader calls a carousel. Name it with aria-label or aria-labelledby and leave the word \"carousel\" out of the name. A warning shows in development when nothing names it.", "Each slide is a group called a slide, named by its place (\"2 of 5\") unless you name it.", "Slides out of view are inert: Tab and a screen reader skip them. When the slide that holds focus moves out of view, focus goes to the window of slides, so Tab carries on from the carousel.", "A screen reader says the slide that arrives. While an autoplay plugin moves the slides it stays quiet.", "At the first or the last slide the button that cannot move stays in the Tab order with aria-disabled, so focus does not jump away at the end of the row.", "The dot of the slide that shows has aria-current and is wider, so color is not the only sign.", "Arrow keys pressed inside a text field, a slider or another widget in a slide stay with that widget.", "With reduced motion turned on in the system, a button or a key changes the slide at once, with no glide.", "Autoplay needs a button that stops it. The example shows one; there is no ready part for it yet."],
      },
    ],
  },
  sidebar: {
    demo: "sidebar-demo",
    usage: {
      when: "The panel of navigation beside an app's pages. It sits at the edge of a wide screen and collapses, to a rail of icons or off the screen, and below 768px it opens over the page as a [Sheet](/docs/components/sheet). For a row of links across the top of a site use a [Navigation Menu](/docs/components/navigation-menu); to switch views inside one page, [Tabs](/docs/components/tabs); for a panel that opens for one task and closes, a Sheet or a [Drawer](/docs/components/drawer).",
      code: "import {\n  Sidebar,\n  SidebarContent,\n  SidebarGroup,\n  SidebarGroupLabel,\n  SidebarInset,\n  SidebarMenu,\n  SidebarMenuButton,\n  SidebarMenuItem,\n  SidebarProvider,\n  SidebarTrigger,\n} from \"@/components/ui/sidebar\"\n\n<SidebarProvider>\n  <Sidebar>\n    <SidebarContent role=\"navigation\" aria-label=\"Main\">\n      <SidebarGroup>\n        <SidebarGroupLabel>Workspace</SidebarGroupLabel>\n        <SidebarMenu>\n          <SidebarMenuItem>\n            <SidebarMenuButton isActive render={<a href=\"/inbox\" />}>\n              <Inbox />\n              <span>Inbox</span>\n            </SidebarMenuButton>\n          </SidebarMenuItem>\n        </SidebarMenu>\n      </SidebarGroup>\n    </SidebarContent>\n  </Sidebar>\n  <SidebarInset>\n    <SidebarTrigger />\n    {children}\n  </SidebarInset>\n</SidebarProvider>",
    },
    composition: "SidebarProvider\n├── Sidebar\n│   ├── SidebarHeader\n│   │   └── SidebarInput\n│   ├── SidebarSeparator\n│   ├── SidebarContent\n│   │   └── SidebarGroup\n│   │       ├── SidebarGroupLabel\n│   │       ├── SidebarGroupAction\n│   │       └── SidebarGroupContent\n│   │           └── SidebarMenu\n│   │               └── SidebarMenuItem\n│   │                   ├── SidebarMenuButton\n│   │                   ├── SidebarMenuAction\n│   │                   ├── SidebarMenuBadge\n│   │                   ├── SidebarMenuSkeleton\n│   │                   └── SidebarMenuSub\n│   │                       └── SidebarMenuSubItem\n│   │                           └── SidebarMenuSubButton\n│   ├── SidebarFooter\n│   └── SidebarRail\n└── SidebarInset\n    └── SidebarTrigger",
    keyboard: [
      ["⌘B · Ctrl+B", "Opens and closes the sidebar from anywhere on the page. Set another key with keyboardShortcut, or false for none."],
      ["Tab · Shift+Tab", "Moves through the rows, the actions and the trigger, and passes over a sidebar that is off the screen."],
      ["Enter · Space", "On a row: follows the link or runs the button. On SidebarTrigger: opens or closes the sidebar."],
      ["Escape", "On a phone: closes the sheet and returns focus to the trigger."],
    ],
    sections: [
      {
        id: "offcanvas",
        title: "Off the screen",
        text: "collapsible=\"offcanvas\" is the default: the sidebar slides off the screen and the page takes its room. SidebarTrigger is a ghost icon [Button](/docs/components/button) that toggles it; put it in the page's header. While the sidebar is away, nothing inside it takes focus and a screen reader skips it.",
        example: "sidebar-offcanvas",
      },
      {
        id: "icon",
        title: "Icon rail",
        text: "collapsible=\"icon\" narrows the sidebar to a rail of icons 48 wide, so the navigation stays one click away. Give each SidebarMenuButton a tooltip: on the rail it is the only place the row's name shows. Labels, badges, actions and submenus hide on the rail. SidebarRail is a strip along the edge that toggles the sidebar on a click. It is for a pointer only: the Tab key and a screen reader pass it by, since they have SidebarTrigger.",
        example: "sidebar-icon",
      },
      {
        id: "floating",
        title: "Floating",
        text: "variant=\"floating\" draws the sidebar as a rounded panel 8 from the screen's edges, with a hairline around it.",
        example: "sidebar-floating",
      },
      {
        id: "inset",
        title: "Inset",
        text: "variant=\"inset\" runs the sidebar's fill behind the whole frame and makes the page a rounded surface 8 from the edges. Wrap the page in SidebarInset, which draws that surface.",
        example: "sidebar-inset",
      },
      {
        id: "right",
        title: "On the right",
        text: "side=\"right\" puts the sidebar on the right edge of the screen, for details beside a document or for a second sidebar. Put it after the page in the code, so the reading order matches what shows.",
        example: "sidebar-right",
      },
      {
        id: "static",
        title: "Never collapses",
        text: "collapsible=\"none\" is a plain column: no trigger, no sheet on a phone, nothing fixed to the screen. Use it for the navigation of a settings page inside a larger layout, and hide it yourself where it does not fit.",
        example: "sidebar-static",
      },
      {
        id: "header-footer",
        title: "Header and footer",
        text: "SidebarHeader and SidebarFooter stay in place while SidebarContent scrolls between them. SidebarInput is an [Input](/docs/components/input) at the rows' height for a search over the menu, and SidebarSeparator a [Separator](/docs/components/separator) in the sidebar's border colour. A SidebarMenuButton comes in two looks, default and outline, and three heights: sm 28, default 32, and lg 48 for two lines beside a logo or an [Avatar](/docs/components/avatar).",
        example: "sidebar-header-footer",
      },
      {
        id: "actions",
        title: "Actions and badges",
        text: "SidebarGroupAction is a small icon button at the end of a group's label. SidebarMenuAction is one at the end of a row, here the trigger of a [Dropdown Menu](/docs/components/dropdown-menu); showOnHover hides it until the pointer or focus is on the row, and a touch screen always shows it. SidebarMenuBadge is a count at the end of a row. Both actions are icon buttons, so each needs an aria-label.",
        example: "sidebar-actions",
      },
      {
        id: "submenu",
        title: "Submenus and collapsible groups",
        text: "For a second level, make the row the trigger of a [Collapsible](/docs/components/collapsible) and put a SidebarMenuSub in its content: the links run along a line under the row's icon. A SidebarGroupLabel can be a trigger too, so a whole group folds away. The trigger says expanded or collapsed to a screen reader.",
        example: "sidebar-submenu",
      },
      {
        id: "skeleton",
        title: "Loading",
        text: "SidebarMenuSkeleton stands in for a row while the menu loads; showIcon adds a square for the icon. The lines differ in width from row to row and are the same on the server and in the browser. It is a [Skeleton](/docs/components/skeleton), which a screen reader skips, so say \"Loading\" once yourself.",
        example: "sidebar-skeleton",
      },
      {
        id: "controlled",
        title: "Controlled",
        text: "open and onOpenChange on SidebarProvider hand the state to your code. useSidebar gives any component inside the provider the state (state, open, isMobile, openMobile) and toggleSidebar, so a button of your own can stand in for SidebarTrigger. To keep the state across page loads, pass cookieName: the provider writes \"true\" or \"false\" to that cookie on every change, and your server reads it into defaultOpen. shadcn/ui's cookie is \"sidebar_state\".",
        example: "sidebar-controlled",
      },
      {
        id: "disabled",
        title: "Disabled",
        text: "disabled on a SidebarMenuButton fades the row to 60% and stops its click. The row stays focusable, so a [Tooltip](/docs/components/tooltip) can say why.",
        example: "sidebar-disabled",
      },
      {
        id: "rtl",
        title: "Right to left",
        text: "side names a side of the screen, so a right-to-left app passes side=\"right\". Inside the sidebar everything follows the text: icons at the right, badges at the left, and the trigger's glyph mirrored. Wrap the app in Base UI's DirectionProvider beside dir=\"rtl\", so the sheet on a phone and the tooltips take the direction too.",
        example: "sidebar-rtl",
      },
      {
        id: "api",
        title: "API",
        text: "The parts carry the names, the props and the data-slots of shadcn/ui's Sidebar, so code written for it works. keyboardShortcut, cookieName, mobileTitle, disabled and render on SidebarInset are additions. The colours are the sidebar tokens of the [theme](/docs/theming): --sidebar, --sidebar-foreground, --sidebar-accent, --sidebar-border and --sidebar-ring.",
        table: {
          head: ["Prop", "On", "Type", "What it does"],
          rows: [
            ["defaultOpen", "SidebarProvider", "`boolean`", "Open at first. `true` by default."],
            ["open · onOpenChange", "SidebarProvider", "`boolean` · `(open) => void`", "The state, when your code holds it."],
            ["keyboardShortcut", "SidebarProvider", "`string | false`", "The key that toggles the sidebar with ⌘ or Ctrl. `\"b\"` by default, `false` for none."],
            ["cookieName", "SidebarProvider", "`string`", "Writes the state to this cookie on every change. No cookie by default."],
            ["style", "SidebarProvider", "`CSSProperties`", "`--sidebar-width` (16rem), `--sidebar-width-icon` (3rem) and `--sidebar-width-mobile` (18rem) set the widths."],
            ["side", "Sidebar", "`\"left\" | \"right\"`", "The side of the screen. `left` by default."],
            ["variant", "Sidebar", "`\"sidebar\" | \"floating\" | \"inset\"`", "Flush with a line at its edge, a rounded panel, or a rounded page beside it."],
            ["collapsible", "Sidebar", "`\"offcanvas\" | \"icon\" | \"none\"`", "How it collapses. `offcanvas` by default."],
            ["mobileTitle", "Sidebar", "`string`", "The name of the sheet on a phone, for a screen reader. \"Sidebar\" by default."],
            ["isActive", "SidebarMenuButton · SidebarMenuSubButton", "`boolean`", "The row of the page that shows now: filled, medium weight, `aria-current`."],
            ["variant", "SidebarMenuButton", "`\"default\" | \"outline\"`", "`outline` adds a border and the page's fill."],
            ["size", "SidebarMenuButton", "`\"sm\" | \"default\" | \"lg\"`", "The row's height: 28 · 32 · 48."],
            ["tooltip", "SidebarMenuButton", "`string | TooltipContentProps`", "Shown beside the row while the sidebar is an icon rail."],
            ["disabled", "SidebarMenuButton", "`boolean`", "Fades the row and stops its click. It stays focusable."],
            ["render", "SidebarMenuButton · SidebarMenuSubButton · SidebarMenuAction · SidebarGroupLabel · SidebarGroupAction · SidebarInset", "`ReactElement`", "Another element in its place: a link, your router's Link, a trigger."],
            ["size", "SidebarMenuSubButton", "`\"sm\" | \"md\"`", "The text: 12 or 14. The row is 28 high in both."],
            ["showOnHover", "SidebarMenuAction", "`boolean`", "Hides the action until the pointer or focus is on its row."],
            ["showIcon", "SidebarMenuSkeleton", "`boolean`", "Adds a square for the icon."],
          ],
        },
      },
      {
        id: "accessibility",
        title: "Accessibility",
        text: "Sidebar is a region of links and buttons in the page's Tab order, with no roving focus: each row is one Tab stop, as in any list of links.",
        points: [
          "The sidebar itself has no role, since it can hold more than links. Give the part that holds the navigation role=\"navigation\" and an aria-label (SidebarContent in the examples), and keep the page in SidebarInset, which is the main landmark.",
          "SidebarTrigger's name is \"Toggle Sidebar\"; translate it with aria-label. It says whether the sidebar shows through aria-expanded and names its shortcut in aria-keyshortcuts.",
          "isActive sets aria-current: \"page\" on a link, \"true\" on a button. The row is also filled and in medium weight, so colour is not the only sign.",
          "On the icon rail a row keeps its text for a screen reader. The tooltip is for the eye, so a screen reader never says the name twice.",
          "A sidebar that is off the screen leaves the Tab order and the screen reader's view. It does not only move away.",
          "Below 768px the sidebar is a modal [Sheet](/docs/components/sheet) named by mobileTitle: focus moves in, Escape and a tap outside close it, and focus returns to the trigger.",
          "SidebarGroupAction and SidebarMenuAction warn in development when nothing names them.",
          "The rail and the slide move over 200ms and not at all under reduced motion. In forced colors the current row takes the system's highlight colours.",
        ],
      },
    ],
  },
}

/**
 * The guide pages under Getting started, by href: sections only, no hero example.
 * A page missing here shows "This page is being written."
 */
export const guideContent: Partial<Record<string, DocsSectionContent[]>> = {
  "/docs": [
    {
      id: "what-it-is",
      title: "What it is",
      text: "YolkUI is a personal project, and an exploration more than a product. I wanted to see how far a small set of components could go if every detail got real attention: the focus ring, a disabled button that can still tell you why it's off, a menu that opens on the correct side in Arabic. I share it here in case it helps you too.",
    },
    {
      id: "how-it-works",
      title: "How it works",
      text: "You don't install YolkUI as a package. The CLI copies a component's source into your project, together with any component it builds on, and the file is yours from that moment. Change the markup, the classes or the behavior however you like. Nothing waits upstream to overwrite your edits. The components so far run from [Accordion](/docs/components/accordion) to [Tooltip](/docs/components/tooltip), and each one has a page with examples you can copy.",
      code: `${CLI} add button`,
    },
    {
      id: "built-on",
      title: "What it's built on",
      text: "[Base UI](https://base-ui.com) does the hard part: keyboard support, focus and the ARIA attributes a screen reader needs. Its team has done careful, patient work there, and YolkUI leans on it everywhere. [Tailwind CSS](https://tailwindcss.com) v4 draws the look through a small set of color, radius and type tokens, which [Theming](/docs/theming) explains. A component file stands on its own and needs no [icon library](/docs/icons).",
    },
    {
      id: "shadcn",
      title: "Works with shadcn/ui",
      text: "I learned a lot from [shadcn/ui](https://ui.shadcn.com), and YolkUI follows its conventions on purpose. The parts, the prop names and the theme tokens match, so a shadcn theme pastes in and shadcn components sit next to these ones. You can even add a YolkUI component with the shadcn CLI. The one difference you'll notice is the radius scale, and [Theming](/docs/theming#shadcn-themes) shows how the two line up.",
      code: "npx shadcn add https://yolkui.com/r/button.json",
    },
    {
      id: "every-component",
      title: "What I check on every component",
      text: "Before a component goes up, it has to do all of this, and [Accessibility](/docs/accessibility) covers each check in detail:",
      points: [
        "Work with a keyboard alone, and say what it is to a screen reader.",
        "Look right in light and dark, with every text color at WCAG AA contrast in both.",
        "Mirror itself in right to left languages such as Arabic and Hebrew.",
        "Stay visible in Windows High Contrast mode.",
        "Keep a disabled control in the Tab order, so a tooltip can explain why it's off.",
        "Pass its own tests, including an automated accessibility check.",
      ],
    },
    {
      id: "ai",
      title: "Made to work with AI",
      text: "The code lives in your project, so an AI assistant can read it and change it like any other file. Every page also has a Copy page button that gives you the whole page as Markdown, ready to paste into a chat. AI tools can read [llms.txt](https://yolkui.com/llms.txt), a list of every page, or [llms-full.txt](https://yolkui.com/llms-full.txt), every page in one file.",
    },
    {
      id: "requirements",
      title: "Requirements",
      text: "React 19.2 or newer and Tailwind CSS v4, in a Next.js or Vite project. It runs in current versions of Chrome, Edge, Firefox and Safari. [Installation](/docs/installation) walks you through the setup.",
    },
    {
      id: "questions",
      title: "Questions",
      text: "",
      faq: [
        {
          question: "Is YolkUI free?",
          answer: "Yes. YolkUI uses the MIT license, so you can use it in personal and commercial projects.",
        },
        {
          question: "Does it work with shadcn/ui?",
          answer: "Yes. The theme tokens, parts and prop names match shadcn/ui, so a shadcn theme pastes in and shadcn components sit next to YolkUI ones. [Works with shadcn/ui](#shadcn) has the details.",
        },
        {
          question: "Do I need an icon library?",
          answer: "No. The few icons a component needs, such as a check mark or a chevron, are Lucide's shapes drawn inside its file, so there is nothing to install. For your own icons any library works. The examples use [Lucide](https://lucide.dev), so their icons match the components' own.",
        },
        {
          question: "How do I get updates?",
          answer: "Run the add command again. The CLI asks before it replaces a file you already have, so your own changes stay put until you say yes.",
        },
        {
          question: "Can I use it in production?",
          answer: "Yes, but read the code before you ship it, since YolkUI is still young. I use it on this site, and every component has its own tests.",
        },
      ],
    },
    {
      id: "who-makes-it",
      title: "Who makes it",
      text: "I'm [Antoni Botev](https://antonibotev.com), a product designer. I design products full of data and build them in code, and YolkUI is where I try out ideas about components before I use them in real work. You'll find me on [X](https://x.com/Sinote), [GitHub](https://github.com/antonibotev) and [LinkedIn](https://www.linkedin.com/in/antonibotev/).",
    },
  ],
  "/docs/installation": [
    {
      id: "requirements",
      title: "Requirements",
      text: "React 19.2 or newer, Tailwind CSS v4 and an import alias such as `@/`. YolkUI ships TypeScript files.",
    },
    {
      id: "nextjs",
      title: "Next.js",
      text: "A new Next.js app comes with Tailwind CSS v4 and the `@/` alias, so `init` needs nothing else. In an existing app, run `init` in its folder.",
      shell: `npx create-next-app@latest my-app --yes\ncd my-app\n${CLI} init`,
    },
    {
      id: "vite",
      title: "Vite",
      text: "Set up Tailwind CSS v4 first with [its Vite guide](https://tailwindcss.com/docs/installation/using-vite). Then add the `@/` alias to `tsconfig.app.json` and `vite.config.ts`, and run `init`.",
      code: `// tsconfig.app.json, in compilerOptions
"baseUrl": ".",
"paths": { "@/*": ["./src/*"] }

// vite.config.ts
import path from "node:path"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
})`,
    },
    {
      id: "what-init-changes",
      title: "What init changes",
      text: "`init` finds your CSS file and your import alias, adds the theme tokens to your CSS, writes `components.json` and adds `cn()` to `lib/utils.ts`. The rest of your CSS stays as it is. [CLI](/docs/cli#init) lists every step, and [Theming](/docs/theming) explains the tokens.",
    },
    {
      id: "add-a-component",
      title: "Add a component",
      text: "Each component lands in `components/ui`, together with the components it uses. Import it from there, and change the file however you like. Every component page has its own install command, starting with [Button](/docs/components/button).",
      shell: `${CLI} add button`,
      code: `import { Button } from "@/components/ui/button"

export default function Page() {
  return <Button>Save</Button>
}`,
    },
    {
      id: "without-the-cli",
      title: "Without the CLI",
      text: "Install the two packages `cn()` uses and add it to `lib/utils.ts`. Then paste the [full theme](/docs/theming#full-theme) into your CSS file. After that, the Manual tab on each component page lists the packages it needs and the file to copy.",
      shell: "npm install clsx tailwind-merge",
      block: "utils",
    },
    {
      id: "dark-mode",
      title: "Dark mode",
      text: "Dark mode turns on under a `dark` class or `data-mode=\"dark\"` on `<html>`, so next-themes works with `attribute=\"class\"`. [Dark mode](/docs/theming#dark-mode) on the Theming page shows the setup.",
    },
  ],
  "/docs/theming": [
    {
      id: "how-it-works",
      title: "How the theme works",
      text: "The theme is plain CSS in your own CSS file, where the CLI's [init command](/docs/cli#init) puts it. `:root` sets each token for light mode, `.dark` sets the same names again for dark, and `@theme inline` turns each one into a Tailwind utility such as `bg-primary`, as [Tailwind's theme variables](https://tailwindcss.com/docs/theme) explain. Every color comes as a pair, a fill and the text on it, and each value points at a color of Tailwind's palette. Components use only these names, so one value changes every component that uses it. [Colors](/docs/colors), [Typography](/docs/typography), [Radius](/docs/radius) and [Shadows](/docs/shadows) list every token.",
      code: `:root {
  --primary: var(--color-gray-900);
  --primary-foreground: var(--color-gray-50);
}

.dark,
[data-mode="dark"] {
  --primary: var(--color-gray-50);
  --primary-foreground: var(--color-gray-900);
}

@theme inline {
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
}`,
    },
    {
      id: "change-a-color",
      title: "Change a color",
      text: "Set the token in both blocks of your CSS file. Here the blue action color becomes green in light and in dark. Keep the text on it at 4.5:1: white text needs a `-600` or darker step, and [Colors](/docs/colors) shows what each pair reaches now.",
      code: `:root {
  --accent-primary: var(--color-emerald-700);
}

.dark,
[data-mode="dark"] {
  --accent-primary: var(--color-emerald-600);
}`,
    },
    {
      id: "add-a-color",
      title: "Add a color",
      text: "Define the pair in both modes, then map it in `@theme inline`. `bg-highlight` and `text-highlight-foreground` work from then on.",
      code: [
        `:root {
  --highlight: var(--color-violet-600);
  --highlight-foreground: var(--color-white);
}

.dark,
[data-mode="dark"] {
  --highlight: var(--color-violet-400);
  --highlight-foreground: var(--color-violet-950);
}

@theme inline {
  --color-highlight: var(--highlight);
  --color-highlight-foreground: var(--highlight-foreground);
}`,
        `<div className="bg-highlight text-highlight-foreground">New</div>`,
      ],
    },
    {
      id: "dark-mode",
      title: "Dark mode",
      text: "Dark mode turns on under a `dark` class or `data-mode=\"dark\"` on any parent element, usually `<html>`, so [next-themes](https://github.com/pacocoursey/next-themes) works with `attribute=\"class\"`. Set it before the first paint, from a small script in `<head>`, or the page flashes light for a moment. CLI versions before 0.4.0 wrote `data-theme` into your CSS file instead. That keeps working, and the CLI leaves it as it is. To switch, rename `data-theme` to `data-mode` in that file and everywhere your app sets it.",
      code: `<html data-mode="dark">

// next-themes
<ThemeProvider attribute="class">`,
    },
    {
      id: "dark-section",
      title: "A dark section on a light page",
      text: "`data-mode=\"dark\"` works on any element, not only `<html>`: everything inside it takes the dark tokens. YolkUI doesn't support the opposite, a light section on a dark page: components draw some details with Tailwind's `dark:` variant, which follows the dark parent.",
      example: "theming-dark-section",
    },
    {
      id: "radius",
      title: "Radius",
      text: "One value, `--radius`, rounds everything. A new value re-rounds every component in proportion, and [Radius](/docs/radius) lists the steps and where each one goes.",
      code: `:root {
  --radius: 0.75rem; /* controls 12, cards 18 */
}`,
    },
    {
      id: "fonts",
      title: "Fonts",
      text: "Components use `font-sans` for text and `font-mono` for code and numbers, never a font's name, so a project keeps its own. Point the two at your fonts in `@theme inline`. [Typography](/docs/typography) lists the text roles built on them.",
      code: `@theme inline {
  --font-sans: var(--font-inter);
  --font-mono: var(--font-geist-mono);
}`,
    },
    {
      id: "shadcn-themes",
      title: "Themes from shadcn/ui",
      text: "The token names and meanings are shadcn/ui's, so a [shadcn theme](https://ui.shadcn.com/themes) pastes in over ours and its components drop in. One difference: our radius steps are Tailwind's, so a theme's `--radius: 0.625rem` rounds controls to 10px, and a pasted shadcn component's `rounded-md` comes out 6px beside our 8px controls.",
    },
    {
      id: "full-theme",
      title: "The full theme",
      text: "Every token on this page and the Foundations pages, in one file, as the CLI's [init command](/docs/cli#init) adds it to your CSS. It leaves the rest of your file as it is. To set it up by hand, follow [Without the CLI](/docs/installation#without-the-cli).",
      block: "theme-css",
    },
  ],
  "/docs/colors": [
    {
      id: "tokens",
      title: "Color tokens",
      text: "Each token below, in light and in dark. The number in each swatch is its contrast: text on its fill needs 4.5:1, and a focus ring or a field border needs 3:1 on the page. Every such pair passes WCAG AA in both modes, and a test checks it whenever a value changes. To change one, follow [Change a color](/docs/theming#change-a-color).",
      block: "theme-colors",
    },
    {
      id: "states",
      title: "States and component tokens",
      text: "Fills also have `-hover`, `-active` and `-separator` steps, and a few components have tokens of their own (`--switch-*`, `--segment-*`, `--toggle-active`). The [full theme](/docs/theming#full-theme) holds them all.",
    },
  ],
  "/docs/typography": [
    {
      id: "text-roles",
      title: "Text roles",
      text: "A component writes `text-label`, not `text-sm font-medium`. Each role is a Tailwind v4 theme variable that carries its own line height, weight and tracking, so one class sets all four. Size is the font size over the line height, and the roles with an empty last column are there for your own pages.",
      table: {
        head: ["Role", "Size", "Weight, tracking", "Used by"],
        rows: [
          ["text-display", "48/52px", "700, tight", ""],
          ["text-h1", "36/40px", "700, tight", ""],
          ["text-h2", "30/36px", "600, tight", ""],
          ["text-h3", "24/32px", "600", ""],
          ["text-h4", "20/28px", "600", "Avatar initials at `2xl`"],
          ["text-h5", "18/28px", "600", ""],
          ["text-h6", "16/24px", "600", "Card, Dialog and Alert Dialog titles"],
          ["text-body-lg", "18/28px", "400", ""],
          ["text-body", "16/24px", "400", "Text in fields and menu rows below the `md` breakpoint, so iOS never zooms in"],
          ["text-body-sm", "14/20px", "400", "Most component text: menu rows, descriptions, Accordion, Alert, Toast, Calendar"],
          ["text-label", "14/20px", "500", "Button, Label, Tabs, Toggle, Segmented Control, Accordion triggers"],
          ["text-label-sm", "12/16px", "500", "Button, Tabs, Toggle and Segmented Control at their smallest size"],
          ["text-caption", "12/16px", "400", "Badge, Tooltip, Field descriptions and errors, menu group labels and shortcuts, Calendar weekdays"],
          ["text-overline", "12/16px", "600, 0.06em", ""],
          ["text-overline-mono", "12/16px", "400, 0.06em, mono capitals", ""],
          ["text-code", "14/20px", "400", ""],
        ],
      },
    },
    {
      id: "use-a-role",
      title: "Use a role",
      text: "Write the role as one class, and add a color beside it. The role sets the size, the line height, the weight and the tracking; the color stays your choice.",
      code: `<h2 className="text-h3">Billing</h2>
<p className="text-body-sm text-muted-foreground">Your plan renews on May 1.</p>
<span className="text-caption text-muted-foreground">Updated 2 minutes ago</span>`,
    },
    {
      id: "change-or-add-a-role",
      title: "Change or add a role",
      text: "Set the role again in an `@theme inline` block after the theme's. Here every Card, Dialog and Alert Dialog title grows to 18px, and a new `text-eyebrow` role becomes a class you can use anywhere.",
      code: `@theme inline {
  --text-h6: var(--text-lg);
  --text-h6--line-height: var(--text-lg--line-height);

  --text-eyebrow: var(--text-xs);
  --text-eyebrow--line-height: var(--text-xs--line-height);
  --text-eyebrow--font-weight: var(--font-weight-medium);
  --text-eyebrow--letter-spacing: var(--tracking-wide);
}`,
    },
    {
      id: "fonts",
      title: "Fonts",
      text: "The roles set text in `font-sans` and code in `font-mono`, so they use your fonts once [Theming](/docs/theming#fonts) points the two at them. The sizes behind the roles are [Tailwind's type scale](https://tailwindcss.com/docs/font-size), unchanged.",
    },
  ],
  "/docs/radius": [
    {
      id: "scale",
      title: "The scale",
      text: "At the default `--radius: 0.5rem` the steps match Tailwind's docs. Controls round at 8px, the rows inside a popup at 4px and Badge at 6px, so a row's corner follows the popup around it. To change the radius, set `--radius` as [Theming](/docs/theming#radius) shows; a shadcn theme's value rounds differently, as [Themes from shadcn/ui](/docs/theming#shadcn-themes) explains.",
      table: {
        head: ["Token", "Of --radius", "Default", "Used for"],
        rows: [
          ["--radius-xs", "×0.25", "2px", "Small marks inside a component"],
          ["--radius-sm", "×0.5", "4px", "Menu and list rows, Checkbox, chips"],
          ["--radius-md", "×0.75", "6px", "Badge, a Button at xs, Tooltip"],
          ["--radius-lg", "×1", "8px", "Button, Input, Select, every popup"],
          ["--radius-xl", "×1.5", "12px", "Card, Toast, Toolbar"],
          ["--radius-2xl", "×2", "16px", "Dialog, Alert Dialog"],
          ["--radius-3xl", "×3", "24px", ""],
          ["--radius-4xl", "×4", "32px", ""],
        ],
      },
    },
  ],
  "/docs/shadows": [
    {
      id: "shadow-tokens",
      title: "Shadow tokens",
      text: "Each shadow is a CSS variable with its own value in light and in dark: a shadow on a dark page has to be much denser to show at all. The samples follow the page's mode, so switch it to see the other. A popup draws its edge with `ring-1 ring-hairline` and its lift with `shadow-(--popover-shadow)`. A soft surface gets its ring, its lit edge and a faint lift from one `shadow-soft` class.",
      block: "shadows",
    },
    {
      id: "change-a-shadow",
      title: "Change a shadow",
      text: "Set the variable in both blocks, and every menu or every dialog takes the new value. The soft shadows read `--soft-lift`, `--soft-edge` and `--soft-ring`, so you change those colors instead.",
      code: `:root {
  --popover-shadow: 0 8px 24px -6px --alpha(var(--color-gray-900) / 16%);
}

.dark,
[data-mode="dark"] {
  --popover-shadow: 0 8px 24px -6px --alpha(var(--color-black) / 60%);
}`,
    },
  ],
  "/docs/icons": [
    {
      id: "glyphs",
      title: "Glyphs in components",
      text: "Each component draws its chevrons, checks and close buttons as inline SVG, with the shapes copied from [Lucide](https://lucide.dev) under its ISC license. The line is 1.5px below 24px and Lucide's own 2px at 24. A test compares every glyph with the installed `lucide-react`, so the shapes never drift from Lucide's.",
      block: "glyphs",
    },
    {
      id: "your-icons",
      title: "Your own icons",
      text: "For icons in your own content, I recommend `lucide-react`, the library the examples use. A Button sizes any icon you pass to 16px, or 14px at `xs` and `sm`, unless the icon sets its own `size-*` class. A button with only an icon needs an `aria-label`.",
      shell: "npm install lucide-react",
      code: `import { Plus } from "lucide-react"

<Button>
  <Plus />
  New project
</Button>`,
    },
  ],
  "/docs/accessibility": [
    {
      id: "what-you-get",
      title: "What you get",
      text: "YolkUI builds on [Base UI](https://base-ui.com/react/overview/accessibility), which handles the parts that are hardest to get right: ARIA roles and states, keyboard support from the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/), and focus that moves where it should. On top of that, every component goes through the checks on this page before it goes up. Nothing here is a certification, and I list the gaps I know about near the end.",
    },
    {
      id: "keyboard-and-screen-readers",
      title: "Keyboard and screen readers",
      text: "Every component works with a keyboard alone and tells a screen reader what it is, what state it's in and what it's called. A test runs each example on these pages through the WAI-ARIA pattern of every widget it holds: the roles, the Tab stops and the arrow keys. In development, a component warns in the console when nothing gives it a name.",
    },
    {
      id: "focus",
      title: "Focus",
      text: "Focus shows as a 2px outline in `--ring`, 2px away from the control, and it appears at once rather than fading in. It's an outline, not a box shadow, because Windows High Contrast mode removes shadows and the focus would vanish with them.",
    },
    {
      id: "contrast",
      title: "Contrast",
      text: "Every text color passes WCAG AA, 4.5:1 on its fill, in light and in dark. Focus outlines and other marks that must stand out from the page pass 3:1. A test reads the theme and checks every pair whenever a value changes, and [Colors](/docs/colors) shows each number.",
    },
    {
      id: "disabled-controls",
      title: "Disabled controls",
      text: "A disabled button, checkbox, tab or menu item stays in the Tab order with `aria-disabled`, so a keyboard user can still reach it and a tooltip can say why it's off. It fades to 60% and still responds to hover, so the tooltip opens. Input, Native Select, Combobox and Slider use the browser's own disabled state instead, which Tab skips, so their pages put the reason in a FieldDescription, where everyone can read it.",
    },
    {
      id: "color-is-never-the-only-signal",
      title: "Color is never the only signal",
      text: "Each status has words or an icon as well as a color. An invalid field shows its error message, an Alert and a Toast draw an icon for their type, and a Badge says what it means in its label.",
    },
    {
      id: "windows-high-contrast",
      title: "Windows High Contrast",
      text: "In forced colors mode the system replaces every color. Components draw a border wherever their edge was a fill or a shadow, mark the selected item in the system's highlight color, and use the system's gray for disabled controls in place of the fade.",
    },
    {
      id: "right-to-left",
      title: "Right to left",
      text: "Components use logical properties (start and end, never left and right), so they mirror themselves for Arabic, Hebrew and Persian. Arrow keys and popups follow Base UI's DirectionProvider, so wrap your app in it beside `dir=\"rtl\"`.",
      code: `import { DirectionProvider } from "@base-ui/react/direction-provider"

export default function App({ children }) {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl">{children}</div>
    </DirectionProvider>
  )
}`,
    },
    {
      id: "reduced-motion",
      title: "Reduced motion",
      text: "When the system asks for reduced motion, popups fade without the zoom, the selection in Tabs and Segmented Control moves without sliding, and a loading spinner turns more slowly.",
    },
    {
      id: "phones-and-touch",
      title: "Phones and touch",
      text: "Text in a field is 16px on small screens, so iOS Safari doesn't zoom in when you tap it. Hover colors only apply on devices that can hover, so a tap never leaves a control lit.",
    },
    {
      id: "how-i-test",
      title: "How I test",
      text: "Every component runs through these before it goes up, and again on every change:",
      points: [
        "**axe** on every component.",
        "**WAI-ARIA patterns** for every example: roles, names, Tab stops and arrow keys.",
        "**Right to left:** every horizontal widget pressed in both directions, ArrowLeft in RTL against ArrowRight in LTR.",
        "**Contrast** of every color pair in both modes, read from the theme file.",
        "**Server rendering:** every example rendered on a server and hydrated in a browser with another locale and time zone, with no mismatch.",
        "**Browsers:** Playwright in Chromium, Firefox, WebKit and an iPhone profile for the first components, Windows High Contrast emulated in Chromium.",
        "**VoiceOver with Safari,** by hand, for several components so far.",
      ],
    },
    {
      id: "known-gaps",
      title: "Known gaps",
      text: "Where YolkUI falls short today:",
      points: [
        "On a light page the cyan, amber and green of the charts are under 3:1. The tooltip, the legend or a list beside the chart gives the same values as text.",
        "The soft ring around a field and the selected state in Tabs, Toggle and Pagination are about 1.2:1 against the page, under the 3:1 that WCAG 1.4.11 asks for. shadcn/ui makes the same trade. A project that needs strict compliance can raise `--input` and the selected fills in its theme.",
        "I haven't checked NVDA or JAWS on Windows yet, and VoiceOver hasn't covered every component.",
        "The newer components don't have browser tests yet. A full pass across browsers and real devices comes before version 1.0.",
      ],
    },
    {
      id: "your-part",
      title: "Your part",
      text: "A component can only be as accessible as the content you give it:",
      points: [
        "Give every field a label, with [Field](/docs/components/field) or [Label](/docs/components/label).",
        "Give an icon-only button an `aria-label`.",
        "Write alt text for images that carry meaning, and `alt=\"\"` for decoration.",
        "If you change a color token, check its text still reaches 4.5:1 in both modes.",
        "Keep the focus outline. If you restyle it, keep it visible and keep it an outline.",
        "When a control is disabled, say why, in a tooltip or a description.",
      ],
    },
  ],
  "/docs/cli": [
    {
      id: "init",
      title: "init",
      text: "Sets up YolkUI in your project. It checks for React, Tailwind CSS v4, a CSS file that imports Tailwind and an import alias such as `@/`, and stops with a message if one is missing. Then it writes `components.json`, adds the theme tokens to your CSS and adds `cn()` to `lib/utils.ts`. If `components.json` is already there, `init` uses its paths.",
      shell: `${CLI} init`,
    },
    {
      id: "add",
      title: "add",
      text: "Copies one or more components into your project, together with the components they use, and installs their npm packages with the package manager your lockfile names. It never replaces a file you already have unless you say yes. If your CSS sets some tokens to other values, `add` asks once whether to use the YolkUI values. It leaves the rest of the file as it is. In a project without `components.json`, `add` offers to run `init` first.",
      shell: `${CLI} add button input tooltip`,
    },
    {
      id: "list",
      title: "list",
      text: "Shows every component with one line about it.",
      shell: `${CLI} list`,
    },
    {
      id: "options",
      title: "Options",
      text: "Every command takes these.",
      table: {
        head: ["Option", "What it does"],
        rows: [
          ["-y, --yes", "Takes the default answer to every question: keeps the files you already have and uses the YolkUI token values."],
          ["-o, --overwrite", "Replaces files that already exist and differ."],
          ["--no-install", "Prints the install command instead of running it."],
          ["--cwd <dir>", "Runs in another folder. The default is the current one."],
          ["--registry <url>", "Reads another registry, such as a local copy. The default is `https://yolkui.com/r`."],
          ["--elyx", "With `init`: sets up [Elyx](/docs/elyx), the design editor, to draw your components."],
          ["-h, --help", "Shows the commands and options."],
          ["-v, --version", "Shows the version."],
        ],
      },
    },
    {
      id: "ci-and-ai-agents",
      title: "In CI and with AI agents",
      text: "Without a terminal to ask in, the CLI takes the default answer to each question, the same as `--yes`: it keeps the component files you already have and uses the YolkUI token values in your CSS. It prints each file it created, kept or updated, so a script or an AI agent can see what changed. An agent can also draw the components and look at the result in [Elyx](/docs/elyx).",
      shell: `${CLI} add dialog --yes`,
    },
    {
      id: "components-json",
      title: "components.json",
      text: "The CLI reads its paths from `components.json`, the file other registry CLIs read too, so a project keeps one set. Change the aliases there to put components somewhere else, and the CLI rewrites their imports to match.",
      code: `{
  "tailwind": { "css": "app/globals.css" },
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/utils",
    "lib": "@/lib"
  }
}`,
    },
    {
      id: "registry",
      title: "Registry",
      text: "Every component is also a JSON file in the public registry item format, at `yolkui.com/r/<name>.json`, so any client that reads that format can install it, the shadcn CLI included.",
      shell: "npx shadcn add https://yolkui.com/r/button.json",
    },
    {
      id: "when-something-goes-wrong",
      title: "When something goes wrong",
      text: "The CLI stops before it writes anything and says what is missing. The usual causes:",
      points: [
        "**No package.json:** run the command in your project's folder, or pass `--cwd`.",
        "**No Tailwind CSS, or Tailwind CSS v3:** YolkUI needs Tailwind CSS v4. Its [upgrade guide](https://tailwindcss.com/docs/upgrade-guide) moves a v3 project across.",
        "**No CSS file imports Tailwind:** add `@import \"tailwindcss\"` to your main CSS file and run `init` again.",
        "**No import alias found:** add `\"paths\": { \"@/*\": [\"./*\"] }` to `tsconfig.json` (or `./src/*` in a Vite project) and run `init` again.",
        "**Installing failed:** the CLI prints the install command, so you can run it yourself.",
      ],
    },
  ],
  "/docs/elyx": [
    {
      id: "what-works",
      title: "What works and what does not",
      text: "[Elyx](https://elyx.design) keeps designs as text files in your repository and draws your own React components on its canvas, with their Tailwind CSS styles. This page sets it up for a project where you [installed YolkUI](/docs/installation). I checked it with Elyx 1.0.3 on 31 December 2026. Components draw as they do in a browser, in light and dark mode, an open Dialog, menu or Popover included, and Elyx reads props such as `variant` and `size` from their types. A few things still draw differently.",
      points: [
        "A Slider's thumb sits in the middle whatever its value. The thumb places itself by measuring the track, and Elyx measures nothing yet.",
        "A chart has no labels on its axes, because Elyx draws no text inside an SVG. It draws at the size its classes ask for (`h-76`, `max-w-xl`), or 448 by 252 pixels, and it does not follow a frame you resize.",
        "A table wider than its box squeezes its columns until their texts run together. A browser scrolls it.",
        "Text in Arabic, or in another script your font has no letters for, draws as boxes.",
        "An image from the `public` folder does not draw. Elyx draws an image that the file imports.",
      ],
    },
    {
      id: "one-command",
      title: "Set it up with one command",
      text: "In a project where you [installed YolkUI](/docs/installation), `init --elyx` does every step below: it writes the `elyx` folder and `elyx.json`, adds the root component and a build script to `package.json`, installs the Tailwind CLI and builds the CSS once. In a Next.js app it also names the fonts that `next/font` loads. It keeps a file you already have unless you say yes. Then open the folder in the Elyx app.",
      shell: `${CLI} init --elyx`,
    },
    {
      id: "build-the-css",
      title: "Build the CSS",
      text: "The steps below are what `init --elyx` writes, for a project you set up by hand. Elyx reads CSS as it is and does not run Tailwind. Add a small CSS file in a new `elyx` folder that imports your own, then build it with the Tailwind CLI. The rules after the fonts fix what Elyx 1.0.3 still draws apart from a browser: a field's text ran past its edge, Slider showed its hidden input and squeezed its track beside the label, the last outline button in a Button Group lost its end edge, a grid stretched a Button Group across the row, a long Badge label lost its ellipsis, table cells centered their text and the caption sat above the table, a table's checkboxes covered the text beside them, Carousel's slides shrank, the selected tab's surface came out too wide, Number Field lost a separator, Calendar's arrows fell onto the month's name, and Date Input's placeholders slid one part to the right. Build again whenever your styles change. In a project with a `src` folder, the paths on this page start there (`../src/app/globals.css`, `src/components/ui/button.tsx`).",
      shell: "npm install -D @tailwindcss/cli\nnpx @tailwindcss/cli -i elyx/elyx.css -o elyx/app.css",
      code: `/* elyx/elyx.css */
@import "../app/globals.css";

/* What Elyx 1.0.3 still draws apart from a browser. */

/* A field's text ran past its edge, over the icon beside it. */
input, textarea {
  overflow: hidden;
}

/* Elyx draws no clip, so the range input that Slider hides for screen readers
   showed as a second, blue slider. */
input[type="range"] {
  opacity: 0;
}

/* The opposite border of a rounded box with no border on one side went missing,
   so the last outline button in a Button Group lost its end edge. Here each joined
   outline button keeps both borders and overlaps its neighbor by one pixel, which
   draws the same single seam. Unlayered, so it wins over the utilities. */
[data-slot="button-group"][data-orientation="horizontal"] > [data-variant="outline"]:not(:first-child) {
  border-inline-start-width: 1px;
  margin-inline-start: -1px;
}
[data-slot="button-group"][data-orientation="vertical"] > [data-variant="outline"]:not(:first-child) {
  border-top-width: 1px;
  margin-top: -1px;
}

/* A grid stretched an item that sets width: fit-content, so a Button Group in a
   grid filled the row. A browser keeps it at its own width. */
.w-fit {
  justify-self: start;
}

/* A flex row with wrap kept every item on one line, so Slider's track, a full row
   under the label and value in a browser, shrank to nothing beside them. A grid
   puts the label and value on the first row and the track under them. */
[data-slot="slider"][data-orientation="horizontal"] {
  display: grid;
  grid-template-columns: 1fr auto;
}
[data-slot="slider"][data-orientation="horizontal"] > :is([data-slot="slider-control"], [data-slot="slider-marks"]) {
  grid-column: 1 / -1;
}

/* A table cell's text sat in the middle of its cell whatever its text-align, short
   of end. As flex boxes the cells start their text, and text-end still ends it.
   Calendar's weekdays keep their centred names. */
[data-slot="table"] :is(th, td) {
  display: flex;
  align-items: center;
}
[data-slot="table"] :is(th, td).text-end {
  justify-content: flex-end;
}
[data-slot="table"] :is(th, td).text-center {
  justify-content: center;
}

/* Elyx ignores caption-side, so the caption sat above the table. */
[data-slot="table"]:has(> caption) {
  position: relative;
  margin-bottom: 2.25rem;
}
[data-slot="table"] > caption {
  position: absolute;
  top: 100%;
  left: 0;
}

/* A label too long for its Badge was cut at both ends, and Elyx draws no
   ellipsis. Started at the badge's start, it is cut at the end. A badge given a
   max width of its own (so not max-w-full) lays an ellipsis over the cut, in its
   own fill and with the end of its ring. Counts stay centred. */
[data-slot="badge"]:not(.min-w-5) {
  justify-content: flex-start;
}
[data-slot="badge"] > .truncate {
  display: block;
}
[data-slot="badge"]:not([class*="max-w-full"]) {
  position: relative;
}
[data-slot="badge"]:not([class*="max-w-full"])::after {
  content: "…";
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding-inline: 2px 8px;
  border-radius: 0 6px 6px 0;
  background: inherit;
  --edge: color-mix(in oklab, var(--tone-subtle-foreground) 7%, transparent);
  box-shadow: inset -1px 0 0 var(--edge), inset 0 1px 0 var(--edge), inset 0 -1px 0 var(--edge);
}

/* Tabs place their sliding indicator by measuring the selected tab, and Elyx
   measures nothing, so it came out wider than the tab. The selected tab wears the
   same surface itself. */
[data-slot="tabs-indicator"] {
  display: none;
}
[data-slot="tabs-list"]:not([data-variant="line"]) > [data-slot="tabs-trigger"][data-active] {
  background-color: var(--color-segment-indicator);
  box-shadow: var(--shadow-soft);
}
[data-slot="tabs-list"][data-variant="line"] > [data-slot="tabs-trigger"][data-active] {
  box-shadow: inset 0 -1px 0 var(--color-foreground);
}

/* A Button Group separator before a field overlaps the field's first pixel and
   draws above it with z-index. Elyx paints in document order, so the field hid it
   (Number Field's line between minus and the value). Beside the field instead. */
[data-slot="button-group-separator"]:has(+ :is([data-slot="input"], [data-slot="input-group"])) {
  margin-inline-end: 0;
}

/* Calendar's months sit in a row from md up. In that row a month's w-full came out
   as no width, and the arrows fell onto the month's name. A month is seven days wide. */
[data-slot="calendar"] .md\\:flex-row > .w-full {
  width: calc(var(--cell-size) * 7);
}

/* Each Date Input part is an input laid over invisible copies of its widest text.
   Elyx placed the absolute input after the copies instead of over them, so every
   placeholder sat one part to the right. In the copies' grid cell, at no width of
   its own, the input covers them as in a browser. */
span.inline-grid > [data-slot="date-input-segment"] {
  position: static;
  grid-column: 1;
  grid-row: 1;
  width: 0;
  min-width: 100%;
}

/* A checkbox column asks for one pixel and grows to its box in a browser. Elyx kept
   the pixel, and the box fell onto the next column's text. */
[data-slot="table"] :is(th, td):has([data-slot="checkbox"]) {
  width: 1.5rem;
  min-width: 1.5rem;
}

/* Carousel's slides shrank to their content, side by side. A slide fills the
   carousel, as in a browser. */
[data-slot="carousel-item"].basis-full {
  min-width: 100%;
}`,
    },
    {
      id: "root-component",
      title: "Add a root component",
      text: "Elyx wraps every component it draws in one root component. The root imports the built CSS and passes on the color scheme, so dark mode turns on when a frame is dark. Name it in `package.json`. If you use charts, copy [`elyx/measure.ts`](https://github.com/antonibotev/yolkui/blob/main/elyx/measure.ts) from the YolkUI repository into the same folder. Elyx measures nothing, so without that file a chart draws at 100 by 20 pixels. Leave out its import if you have no charts.",
      code: [
        `// elyx/RenderRoot.tsx
import type { ReactNode } from "react"
import "./app.css"
import "./measure"

export function RenderRoot({
  children,
  colorScheme,
}: {
  children: ReactNode
  colorScheme: "light" | "dark"
}) {
  return (
    <div data-mode={colorScheme} className="font-sans text-foreground">
      {children}
    </div>
  )
}`,
        `{
  "elyx": {
    "root": "./elyx/RenderRoot.tsx#RenderRoot"
  }
}`,
      ],
    },
    {
      id: "project-and-fonts",
      title: "Set up the project and the fonts",
      text: "An `elyx.json` in the root of the repository makes the folder an Elyx project. `code.include` keeps the Components window to your own components. Elyx does not load web fonts. Put the font file in the project, give your font variable the family name the file holds in `elyx/elyx.css` (Inter 4 calls itself `Inter Variable`), and load the file with a `use` line at the top of each design file. List `elyx/app.css` under `files.include` if your `.gitignore` holds it, or the canvas keeps the first version it read.",
      code: [
        `{
  "files": { "include": [".", "elyx/app.css"] },
  "fonts": { "include": ["elyx/fonts"] },
  "code": { "include": ["components"] }
}`,
        `/* elyx/elyx.css, after the import */
:root {
  --font-geist-sans: "Geist";
}`,
        `// The first line of a design file
use "elyx/fonts/Geist-Variable.ttf"`,
      ],
    },
    {
      id: "place-a-component",
      title: "Place a component",
      text: "The Components window in the Elyx app lists your components. You can also write the design file yourself: import the component's file and set its props. `elyx render` draws the file as a PNG, so an AI agent can check its own work. The [YolkUI repository](https://github.com/antonibotev/yolkui/tree/main/design) holds a board like this for every component, in its `design` folder.",
      shell: "npx @elyx-design/cli render design/button.elyx -o button.png",
      code: `// design/button.elyx
use "elyx/fonts/Geist-Variable.ttf"
import "components/ui/button.tsx" as button

example = frame {
  width: 400px,
  height: 240px,
  fill: #ffffff,
  layout: {direction: .row, align-items: .center, justify-content: .center},
  children: [save],

  save = frame : button.Button { props: {children: "Save changes", variant: "outline"} }
}`,
    },
    {
      id: "dark-mode",
      title: "Dark mode",
      text: "Put `@with-context(appearance=dark)` above a top-level frame and Elyx passes `dark` to the root component, which sets `data-mode`. Every component in that frame then draws with the dark tokens. [Dark mode](/docs/theming#dark-mode) on the Theming page explains the tokens.",
      code: `@with-context(appearance=dark)
night = frame {
  left: 480px,
  width: 400px,
  height: 240px,
  fill: #030712,
  layout: {direction: .row, align-items: .center, justify-content: .center},
  children: [save],

  save = frame : button.Button { props: {children: "Save changes", variant: "outline"} }
}`,
    },
    {
      id: "select",
      title: "If Select throws",
      text: "If Select throws in Elyx 1.0.1, your copy is from before I changed a type cast that Elyx misreads. Add it again with the [CLI](/docs/cli#add) to get the new file. `--overwrite` replaces your copy, so save your own changes first.",
      shell: `${CLI} add select --overwrite`,
    },
  ],
}
