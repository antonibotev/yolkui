import type { Recipe } from "../recipe"

/** How the default theme draws Navigation Menu. What it does is in components/base/navigation-menu.tsx. */
const recipe = {
  "yk-navigation-menu": "max-w-max min-w-0 font-sans data-nested:max-w-none",
  "yk-navigation-menu-list": "gap-2 group-data-[orientation=vertical]/navigation-menu:flex-col group-data-[orientation=vertical]/navigation-menu:flex-nowrap group-data-[orientation=vertical]/navigation-menu:items-stretch group-data-nested/navigation-menu:w-full group-data-nested/navigation-menu:gap-0",
  "yk-navigation-menu-list-surface": "group-data-inline/navigation-menu:border-b group-data-inline/navigation-menu:border-border group-data-inline/navigation-menu:pb-1",
  "yk-navigation-menu-list-surface-wide": "group-data-inline/navigation-menu:md:border-e group-data-inline/navigation-menu:md:border-b-0 group-data-inline/navigation-menu:md:pe-1 group-data-inline/navigation-menu:md:pb-0",
  "yk-navigation-menu-item-sizes-xs": "h-7 gap-1 px-2.5 text-label-sm has-[>svg:first-child]:ps-2 has-[>svg:last-child]:pe-2 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-navigation-menu-item-sizes-sm": "h-8 gap-1 px-3 has-[>svg:first-child]:ps-2 has-[>svg:last-child]:pe-2 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-navigation-menu-item-sizes-default": "h-9 gap-2 px-4 has-[>svg:first-child]:ps-3 has-[>svg:last-child]:pe-3",
  "yk-navigation-menu-item-sizes-lg": "h-10 gap-2.5 px-6 has-[>svg:first-child]:ps-4 has-[>svg:last-child]:pe-4",
  "yk-navigation-menu-trigger-style": "rounded-lg text-label",
  "yk-navigation-menu-trigger-style-text": [
    // The text is our ghost Button's: slightly faded at rest (75%, 85% on dark), at
    // full strength under the pointer, pressed, with keyboard focus, while its panel
    // is open, on the current page, and when inactive (which then fades as a whole).
    "text-foreground/75 dark:text-foreground/85 not-aria-disabled:hover:text-foreground not-aria-disabled:active:text-foreground focus-visible:text-foreground aria-disabled:text-foreground",
    "aria-expanded:text-foreground data-active:text-foreground",
    // Button's colour transition, without outline-color so focus appears at once.
    "transition-[color,background-color,border-color,text-decoration-color,fill,stroke] duration-150",
  ],
  "yk-navigation-menu-trigger-style-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-navigation-menu-trigger-style-surface": "not-aria-disabled:hover:bg-accent not-aria-disabled:active:bg-accent-active aria-expanded:bg-accent data-active:bg-accent",
  "yk-navigation-menu-panel-link": "gap-0.5 rounded-sm p-2 text-popover-foreground",
  "yk-navigation-menu-panel-link-surface": [
    // Guarded for a submenu's inactive trigger, which wears these classes too.
    "not-aria-disabled:hover:bg-accent focus-visible:bg-accent data-active:bg-accent",
    "transition-[color,background-color,border-color,text-decoration-color,fill,stroke] duration-150",
  ],
  "yk-navigation-menu-panel-link-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-navigation-menu-panel-link-icon-color": "[&_svg:not([class*='text-'])]:text-muted-foreground",
  "yk-navigation-menu-trigger-icon": [
    "group-data-[orientation=horizontal]/navigation-menu:group-aria-expanded/navigation-menu-trigger:rotate-180",
    "group-data-[orientation=vertical]/navigation-menu:-rotate-90 group-data-[orientation=vertical]/navigation-menu:rtl:rotate-90",
  ],
  "yk-navigation-menu-trigger": "gap-2 text-start aria-expanded:bg-accent",
  "yk-navigation-menu-trigger-icon-color": "[&_svg:not([class*='text-'])]:text-current",
  "yk-navigation-menu-content": "text-body md:text-body-sm",
  "yk-navigation-menu-content-motion": "transition-opacity duration-150 ease-out",
  "yk-navigation-menu-content-closed": "data-ending-style:opacity-0 data-starting-style:opacity-0",
  "yk-navigation-menu-content-space": "p-1",
  "yk-navigation-menu-content-slide": "transition-[opacity,translate] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "yk-navigation-menu-panel": "pt-1 md:ps-1 md:pt-0",
  "yk-navigation-menu-positioner": "transition-[top,left,right,bottom] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] data-instant:transition-none",
  "yk-navigation-menu-popup": [
    "rounded-lg bg-popover text-popover-foreground",
    "shadow-(--popover-shadow) ring-1 ring-hairline",
    // An Avatar's ring in a panel takes the panel's colour, as on a Card.
    "[--avatar-cutout:var(--popover)]",
    // On dark --accent sits half a step above --popover and barely shows; the
    // panel points it at --muted, as our menus do.
    "dark:[--accent:var(--muted)]",
    // Opens with our 150ms fade and scale from 95%; the size follows the open
    // item over 350ms.
    "transition-[opacity,scale,width,height] duration-[150ms,150ms,350ms,350ms] ease-[ease-out,ease-out,cubic-bezier(0.22,1,0.36,1),cubic-bezier(0.22,1,0.36,1)]",
    "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
  ],
  "yk-navigation-menu-viewport": "rounded-[inherit]",
} satisfies Recipe

export default recipe
