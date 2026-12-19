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
          "Every tone keeps 4.5:1 contrast in both themes.",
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
          "Text keeps at least 4.5:1 in both themes, on the plain alert and on every tint, the buttons included.",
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
        text: "A Calendar in a Popover is the date picker; the example is on the [Calendar page](/docs/components/calendar#date-picker).",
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
          "The fill keeps 3:1 against the track and the page in every tone and both themes; the tone is also said in the label. In Windows High Contrast the bar keeps an outline and its fill.",
          "When the system asks for reduced motion the fill jumps to each new value and the indeterminate piece stops traveling: it stays in the middle and fades in and out, so it still shows that work is going on.",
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
        text: "A [Button](/docs/components/button) that opens the Calendar in a [Popover](/docs/components/popover), under a label. The label and the button's own text name it together (aria-labelledby with both ids), so a screen reader hears what the date is for and the date. The popover drops its own padding (className=\"w-auto p-0\"; the calendar keeps its 12) and takes an aria-label, since it has no title. Control open and close it in onSelect, so picking a day closes it and focus goes back to the button.",
        example: "calendar-date-picker",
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
      { id: "pill", title: "Pill", text: "shape=\"pill\", the same as the pill Button, with more end padding.", example: "input-pill" },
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
      text: "The dark theme turns on under a `dark` class or `data-theme=\"dark\"` on `<html>`, so next-themes works as it is. [Dark mode](/docs/theming#dark-mode) on the Theming page shows the setup.",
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
[data-theme="dark"] {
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
[data-theme="dark"] {
  --accent-primary: var(--color-emerald-600);
}`,
    },
    {
      id: "add-a-color",
      title: "Add a color",
      text: "Define the pair in both themes, then map it in `@theme inline`. `bg-highlight` and `text-highlight-foreground` work from then on.",
      code: [
        `:root {
  --highlight: var(--color-violet-600);
  --highlight-foreground: var(--color-white);
}

.dark,
[data-theme="dark"] {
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
      text: "The dark theme turns on under a `dark` class or `data-theme=\"dark\"` on any parent element, usually `<html>`, so [next-themes](https://github.com/pacocoursey/next-themes) works as it is. Set it before the first paint, from a small script in `<head>`, or the page flashes light for a moment.",
      code: `<html data-theme="dark">

// next-themes
<ThemeProvider attribute="class">`,
    },
    {
      id: "dark-section",
      title: "A dark section on a light page",
      text: "`data-theme=\"dark\"` works on any element, not only `<html>`: everything inside it takes the dark tokens. YolkUI doesn't support the opposite, a light section on a dark page: components draw some details with Tailwind's `dark:` variant, which follows the dark parent.",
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
      text: "Each token below, in light and in dark. The number in each swatch is its contrast: text on its fill needs 4.5:1, and a focus ring, a field border or a chart mark needs 3:1 on the page. Every pair passes WCAG AA in both themes, and a test checks it whenever a value changes. To change one, follow [Change a color](/docs/theming#change-a-color).",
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
      text: "Each shadow is a CSS variable with its own value in light and in dark: a shadow on a dark page has to be much denser to show at all. The samples follow the page's theme, so switch it to see the other. A popup draws its edge with `ring-1 ring-hairline` and its lift with `shadow-(--popover-shadow)`. A soft surface gets its ring, its lit edge and a faint lift from one `shadow-soft` class.",
      block: "shadows",
    },
    {
      id: "change-a-shadow",
      title: "Change a shadow",
      text: "Set the variable in both theme blocks, and every menu or every dialog takes the new value. The soft shadows read `--soft-lift`, `--soft-edge` and `--soft-ring`, so you change those colors instead.",
      code: `:root {
  --popover-shadow: 0 8px 24px -6px --alpha(var(--color-gray-900) / 16%);
}

.dark,
[data-theme="dark"] {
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
      text: "Every text color passes WCAG AA, 4.5:1 on its fill, in light and in dark. Focus outlines, chart colors and other marks that must stand out from the page pass 3:1. A test reads the theme and checks every pair whenever a value changes, and [Colors](/docs/colors) shows each number.",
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
        "**Contrast** of every color pair in both themes, read from the theme file.",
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
        "If you change a color token, check its text still reaches 4.5:1 in both themes.",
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
      text: "[Elyx](https://elyx.design) keeps designs as text files in your repository and draws your own React components on its canvas, with their Tailwind CSS styles. This page sets it up for a project where you [installed YolkUI](/docs/installation). I checked it with Elyx 1.0.2 on 19 December 2026. Components draw as they do in a browser, in light and dark mode, an open Dialog, menu or Popover included, and Elyx reads props such as `variant` and `size` from their types. A few things still draw differently.",
      points: [
        "A Slider's thumb sits in the middle whatever its value. The thumb places itself by measuring the track, and Elyx measures nothing yet.",
        "A long Badge label is cut at both ends instead of ending in an ellipsis.",
        "Text in Arabic, or in another script your font has no letters for, draws as boxes.",
        "An image from the `public` folder does not draw. Elyx draws an image that the file imports.",
      ],
    },
    {
      id: "build-the-css",
      title: "Build the CSS",
      text: "Elyx reads CSS as it is and does not run Tailwind. Add a small CSS file in a new `elyx` folder that imports your own, then build it with the Tailwind CLI. The rules after the fonts fix what Elyx 1.0.2 still draws apart from a browser: a field's text ran past its edge, Slider showed its hidden input and squeezed its track beside the label, the last outline button in a Button Group lost its end edge, and a grid stretched a Button Group across the row. Build again whenever your styles change. In a project with a `src` folder, the paths on this page start there (`../src/app/globals.css`, `src/components/ui/button.tsx`).",
      shell: "npm install -D @tailwindcss/cli\nnpx @tailwindcss/cli -i elyx/elyx.css -o elyx/app.css",
      code: `/* elyx/elyx.css */
@import "../app/globals.css";

/* What Elyx 1.0.2 still draws apart from a browser. */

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
}`,
    },
    {
      id: "root-component",
      title: "Add a root component",
      text: "Elyx wraps every component it draws in one root component. The root imports the built CSS and passes on the color scheme, so the dark theme turns on when a frame is dark. Name it in `package.json`.",
      code: [
        `// elyx/RenderRoot.tsx
import type { ReactNode } from "react"
import "./app.css"

export function RenderRoot({
  children,
  colorScheme,
}: {
  children: ReactNode
  colorScheme: "light" | "dark"
}) {
  return (
    <div data-theme={colorScheme} className="font-sans text-foreground">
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
      text: "The Components window in the Elyx app lists your components. You can also write the design file yourself: import the component's file and set its props. `elyx render` draws the file as a PNG, so an AI agent can check its own work.",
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
      text: "Put `@with-context(appearance=dark)` above a top-level frame and Elyx passes `dark` to the root component, which sets `data-theme`. Every component in that frame then draws with the dark tokens. [Dark mode](/docs/theming#dark-mode) on the Theming page explains the tokens.",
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
