import type { Recipe } from "../recipe"

/** How the default theme draws Sidebar. What it does is in components/base/sidebar.tsx. */
const recipe = {
  "yk-sidebar-wrapper": "min-h-svh w-full has-data-[variant=inset]:bg-sidebar",
  "yk-sidebar": "bg-sidebar font-sans text-sidebar-foreground",
  "yk-sidebar-surface": "bg-sidebar p-0 text-sidebar-foreground",
  "yk-sidebar-text": "font-sans text-sidebar-foreground",
  "yk-sidebar-gap": "bg-transparent transition-[width] duration-200 ease-out",
  "yk-sidebar-container": "transition-[translate,width] duration-200 ease-out",
  "yk-sidebar-container-space": "p-2",
  "yk-sidebar-container-surface": "border-sidebar-border group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1px)] group-data-[side=left]:border-r group-data-[side=right]:border-l",
  "yk-sidebar-inner": "bg-sidebar [--avatar-cutout:var(--color-sidebar)]",
  "yk-sidebar-inner-motion": "transition-[visibility] duration-200",
  "yk-sidebar-inner-surface": "group-data-[variant=floating]:rounded-2xl group-data-[variant=floating]:ring-1 group-data-[variant=floating]:ring-sidebar-border",
  "yk-sidebar-trigger": "aria-expanded:bg-transparent aria-expanded:text-foreground/75 dark:aria-expanded:text-foreground/85",
  "yk-sidebar-trigger-icon": "rtl:-scale-x-100",
  "yk-sidebar-rail": "w-4",
  "yk-sidebar-rail-after": "after:w-0.5 after:-translate-x-1/2 hover:after:bg-sidebar-border",
  "yk-sidebar-inset": "bg-background",
  "yk-sidebar-inset-surface": [
    "md:group-has-data-[variant=inset]/sidebar-wrapper:m-2 md:group-has-data-[variant=inset]/sidebar-wrapper:rounded-2xl",
    "md:group-has-data-[variant=inset]/sidebar-wrapper:ring-1 md:group-has-data-[variant=inset]/sidebar-wrapper:ring-hairline",
  ],
  "yk-sidebar-header": "gap-2 p-2",
  "yk-sidebar-footer": "gap-2 p-2",
  "yk-sidebar-separator": "mx-2 bg-sidebar-border",
  "yk-sidebar-group": "p-2",
  "yk-sidebar-row-icon": "[&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-sidebar-group-label": "h-8 shrink-0 items-center rounded-lg px-2 text-caption font-medium text-muted-foreground",
  "yk-sidebar-group-label-motion": "transition-[margin,opacity,visibility] duration-200 ease-out",
  "yk-sidebar-group-label-collapsed": "group-data-[collapsible=icon]:-mt-8",
  "yk-sidebar-action": "size-5 cursor-pointer items-center justify-center rounded-md p-0 text-sidebar-foreground",
  "yk-sidebar-action-surface": "not-aria-disabled:hover:bg-sidebar-accent not-aria-disabled:hover:text-sidebar-accent-foreground aria-expanded:bg-sidebar-accent aria-expanded:text-sidebar-accent-foreground",
  "yk-sidebar-group-content": "text-body-sm",
  "yk-sidebar-menu": "gap-1",
  "yk-sidebar-menu-button-variant-outline": "border border-sidebar-border bg-background px-[calc(--spacing(2)-1px)] group-data-[collapsible=icon]:p-2!",
  "yk-sidebar-menu-button-size-default": "h-8 text-body-sm",
  "yk-sidebar-menu-button-size-sm": "h-7 text-caption",
  "yk-sidebar-menu-button-size-lg": "h-12 text-body-sm group-data-[collapsible=icon]:p-0! [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-sidebar-menu-button": "gap-2 overflow-hidden rounded-lg p-2 text-start font-sans text-sidebar-foreground",
  "yk-sidebar-menu-button-motion": "transition-[width,height,padding] duration-200 ease-out",
  "yk-sidebar-menu-button-surface": [
    "not-aria-disabled:hover:bg-sidebar-accent not-aria-disabled:hover:text-sidebar-accent-foreground",
    "data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground",
    // Lit while its menu is open. Not on aria-expanded alone: a row that opens
    // a submenu stays as it was.
    "[&[aria-haspopup][aria-expanded=true]]:bg-sidebar-accent [&[aria-haspopup][aria-expanded=true]]:text-sidebar-accent-foreground",
  ],
  "yk-sidebar-menu-button-room": [
    // Room for a SidebarMenuAction or a SidebarMenuBadge at the end.
    "group-has-data-[sidebar=menu-action]/menu-item:pe-8 group-has-data-[sidebar=menu-badge]/menu-item:pe-8",
    // On the icon rail the row is a 32 square around its 14px icon; the gap keeps the label out of the square.
    "group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:gap-2.25! group-data-[collapsible=icon]:p-2.25!",
  ],
  "yk-sidebar-menu-action": "peer-hover/menu-button:text-sidebar-accent-foreground",
  "yk-sidebar-menu-action-hover": "peer-data-active/menu-button:text-sidebar-accent-foreground",
  "yk-sidebar-menu-badge": "h-5 min-w-5 items-center justify-center rounded-md px-1 text-caption font-medium text-sidebar-foreground",
  "yk-sidebar-menu-badge-hover": "peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground",
  "yk-sidebar-menu-skeleton": "h-8 items-center gap-2 rounded-lg px-2",
  "yk-sidebar-menu-skeleton-icon": "size-3.5 rounded-sm",
  "yk-sidebar-menu-skeleton-size": "h-4",
  "yk-sidebar-menu-sub": "ms-[15px] me-3.5 flex min-w-0 flex-col gap-1 border-s border-sidebar-border px-2.5 py-0.5",
  "yk-sidebar-menu-sub-button": "h-7 min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-md px-2 font-sans text-sidebar-foreground",
  "yk-sidebar-menu-sub-button-surface": [
    "not-aria-disabled:hover:bg-sidebar-accent not-aria-disabled:hover:text-sidebar-accent-foreground",
    "data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground",
    "data-[size=md]:text-body-sm data-[size=sm]:text-caption",
  ],
} satisfies Recipe

export default recipe
