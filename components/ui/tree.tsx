"use client"

import * as React from "react"
import { CompositeItem, CompositeRoot } from "@base-ui/react/internals/composite"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

type TreeContextValue = {
  mode: "single" | "none"
  selected: string | null
  select: (value: string) => void
  expanded: ReadonlySet<string>
  setOpen: (value: string, open: boolean) => void
  expandOnPress: boolean
  disabled: boolean
}

const TreeContext = React.createContext<TreeContextValue | null>(null)

type TreeItemContextValue = {
  value: string
  labelId: string
  level: number
  branch: boolean
  open: boolean
  selected: boolean
  current: boolean
  disabled: boolean
  setBranch: (branch: boolean) => void
}

const TreeItemContext = React.createContext<TreeItemContextValue | null>(null)

function useTree(part: string) {
  const context = React.useContext(TreeContext)
  if (!context) throw new Error(`${part} must be used within a <Tree />`)
  return context
}

function useTreeItem(part: string) {
  const context = React.useContext(TreeItemContext)
  if (!context) throw new Error(`${part} must be used within a <TreeItem />`)
  return context
}

// A value that is yours when you pass it, and the component's own otherwise.
function useControlled<T>(controlled: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [own, setOwn] = React.useState(initial)
  const value = controlled === undefined ? own : controlled
  const set = React.useCallback(
    (next: T) => {
      if (controlled === undefined) setOwn(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )
  return [value, set] as const
}

const labelOf = (item: Element) => (item.querySelector("[data-slot=tree-item-label]")?.textContent ?? "").trim().toLowerCase()

type TreeProps = Omit<React.ComponentProps<"ul">, "defaultValue" | "onChange"> & {
  /** `single` lets one item be selected. `none` is for a tree of links or actions. */
  mode?: "single" | "none"
  /** The selected item's value, when you hold it. */
  value?: string | null
  /** The item selected at first. */
  defaultValue?: string | null
  /** Called with the newly selected item's value. */
  onValueChange?: (value: string | null) => void
  /** The open branches' values, when you hold them. */
  expanded?: string[]
  /** The branches open at first. */
  defaultExpanded?: string[]
  /** Called with every open branch's value after one opens or closes. */
  onExpandedChange?: (expanded: string[]) => void
  /** A press on a branch's row opens or closes it. Turn it off to leave that to the chevron and the arrow keys. */
  expandOnPress?: boolean
  /** Nothing in the tree can be selected, opened or closed. The items stay focusable. */
  disabled?: boolean
}

/**
 * A hierarchy of items whose branches open and close: files in folders, the pages
 * of a docs site, nested categories. Tab stops on one item; the arrow keys move
 * through the rest, ArrowRight and ArrowLeft open and close a branch, and typing
 * a letter jumps to the next item that starts with it.
 *
 * Name it with aria-label or aria-labelledby, and give every TreeItem its own value.
 */
function Tree({
  mode = "single",
  value: valueProp,
  defaultValue = null,
  onValueChange,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  expandOnPress = true,
  disabled = false,
  className,
  children,
  ...props
}: TreeProps) {
  const [selected, setSelected] = useControlled<string | null>(valueProp, defaultValue, onValueChange)
  const [expandedList, setExpandedList] = useControlled<string[]>(expandedProp, defaultExpanded ?? [], onExpandedChange)
  const expanded = React.useMemo(() => new Set(expandedList), [expandedList])
  const rootRef = React.useRef<HTMLElement | null>(null)
  const typed = React.useRef({ text: "", at: 0 })
  // The item Tab lands on: the first one, until the items are in the page.
  const [stop, setStop] = React.useState(0)
  const placed = React.useRef(false)

  const setOpen = React.useCallback(
    (value: string, open: boolean) => {
      if (expandedList.includes(value) === open) return
      setExpandedList(open ? [...expandedList, value] : expandedList.filter((other) => other !== value))
    },
    [expandedList, setExpandedList],
  )
  const select = React.useCallback(
    (value: string) => {
      if (mode === "single" && value !== selected) setSelected(value)
    },
    [mode, selected, setSelected],
  )

  const context = React.useMemo(
    () => ({ mode, selected, select, expanded, setOpen, expandOnPress, disabled }),
    [mode, selected, select, expanded, setOpen, expandOnPress, disabled],
  )

  // Nothing names the tree: a screen reader says "tree" and no more.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const root = rootRef.current
    if (root && !root.hasAttribute("aria-label") && !root.hasAttribute("aria-labelledby")) {
      console.warn('Tree: give it a name with aria-label or aria-labelledby, such as aria-label="Files".')
    }
  }, [])

  return (
    <TreeContext.Provider value={context}>
      <CompositeRoot
        tag="ul"
        orientation="vertical"
        enableHomeAndEndKeys
        loopFocus={false}
        // An empty list, so the arrow keys stop on aria-disabled items too. Without it the composite skips them.
        disabledIndices={[]}
        highlightedIndex={stop}
        onHighlightedIndexChange={setStop}
        // Once the items are in the page, the tab stop starts on the selected item, or the current page.
        onMapChange={(map) => {
          if (placed.current || map.size === 0) return
          placed.current = true
          const items = [...map.keys()] as HTMLElement[]
          const start = items.findIndex((node) => node.getAttribute("aria-selected") === "true")
          const index = start === -1 ? items.findIndex((node) => node.hasAttribute("aria-current")) : start
          if (index > 0) setStop(index)
        }}
        refs={[rootRef]}
        props={[
          {
            role: "tree",
            "data-slot": "tree",
            ...(disabled && { "aria-disabled": true, "data-disabled": "" }),
            className: cn("flex w-full min-w-0 flex-col gap-0.5 font-sans text-body-sm text-foreground outline-none", className),
          },
          props,
          {
            onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
              const item = event.target as HTMLElement
              if (!item.matches("[role=treeitem]") || event.ctrlKey || event.metaKey || event.altKey) return
              // An asterisk opens every branch beside the focused item.
              if (event.key === "*") {
                event.preventDefault()
                if (disabled) return
                const siblings = [...(item.parentElement?.children ?? [])].filter((sibling) => sibling.matches("[role=treeitem][data-branch]:not([aria-disabled=true])"))
                const next = new Set(expandedList)
                for (const sibling of siblings) next.add(sibling.getAttribute("data-value")!)
                if (next.size !== expandedList.length) setExpandedList([...next])
                return
              }
              // A letter moves to the next item whose label starts with the letters typed so far.
              if (event.key.length !== 1 || event.key === " ") return
              const now = Date.now()
              typed.current = { text: now - typed.current.at > 500 ? event.key : typed.current.text + event.key, at: now }
              const items = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=treeitem]")]
              const from = items.indexOf(item)
              // One letter looks past the focused item; more letters may stay on it.
              const order = typed.current.text.length > 1 ? [...items.slice(from), ...items.slice(0, from)] : [...items.slice(from + 1), ...items.slice(0, from + 1)]
              order.find((other) => labelOf(other).startsWith(typed.current.text.toLowerCase()))?.focus()
            },
          },
        ]}
      >
        {children}
      </CompositeRoot>
    </TreeContext.Provider>
  )
}

type TreeItemProps = Omit<React.ComponentProps<"li">, "value"> & {
  /** The item's name in value, expanded and their callbacks. Unique in the tree. */
  value: string
  /** The item cannot be selected, opened or closed. It stays focusable, so a screen reader finds it. */
  disabled?: boolean
  /** Marks the item as the page the reader is on (aria-current="page"), in a tree of links. */
  current?: boolean
}

/**
 * One item. Put a TreeItemLabel in it, and a TreeGroup with more items after the
 * label to make it a branch.
 */
function TreeItem({ value, disabled: disabledProp = false, current = false, className, children, ...props }: TreeItemProps) {
  const tree = useTree("TreeItem")
  const parent = React.useContext(TreeItemContext)
  const level = (parent?.level ?? 0) + 1
  const [branch, setBranch] = React.useState(false)
  const labelId = React.useId()
  const disabled = disabledProp || tree.disabled || (parent?.disabled ?? false)
  const open = branch && tree.expanded.has(value)
  const selected = tree.mode === "single" && tree.selected === value

  const context = React.useMemo(
    () => ({ value, labelId, level, branch, open, selected, current, disabled, setBranch }),
    [value, labelId, level, branch, open, selected, current, disabled],
  )

  return (
    <TreeItemContext.Provider value={context}>
      <CompositeItem
        tag="li"
        props={[
          {
            role: "treeitem",
            "data-slot": "tree-item",
            "data-value": value,
            "aria-level": level,
            // The item holds its children too: its name is its own row, not the whole branch.
            "aria-labelledby": labelId,
            ...(branch && { "aria-expanded": open, "data-branch": "" }),
            ...(tree.mode === "single" && { "aria-selected": selected }),
            ...(current && { "aria-current": "page" as const }),
            ...(disabled && { "aria-disabled": true, "data-disabled": "" }),
            style: { "--tree-level": level } as React.CSSProperties,
            className: cn("group/tree-item flex min-w-0 flex-col gap-0.5 outline-none", className),
          },
          props,
          {
            // A child's focus bubbles here: only the item that took focus is the tab stop.
            onFocus(event: React.FocusEvent & { preventBaseUIHandler: () => void }) {
              if (event.target !== event.currentTarget) event.preventBaseUIHandler()
            },
            onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
              // A child's key bubbles here. Leave it alone, and leave it to the tree: marking it handled would stop the arrows.
              if (event.target !== event.currentTarget) return
              const item = event.currentTarget
              const rtl = getComputedStyle(item).direction === "rtl"
              const openKey = rtl ? "ArrowLeft" : "ArrowRight"
              const closeKey = rtl ? "ArrowRight" : "ArrowLeft"
              if (event.key === openKey) {
                event.preventDefault()
                if (!branch) return
                if (!open) {
                  if (!disabled) tree.setOpen(value, true)
                } else item.querySelector<HTMLElement>("[role=treeitem]")?.focus()
              } else if (event.key === closeKey) {
                event.preventDefault()
                if (open && !disabled) tree.setOpen(value, false)
                else item.parentElement?.closest<HTMLElement>("[role=treeitem]")?.focus()
              } else if (event.key === "Enter" || event.key === " ") {
                event.preventDefault()
                if (disabled) return
                const link = item.querySelector<HTMLElement>(":scope > [data-slot=tree-item-label]")
                if (tree.mode === "single") tree.select(value)
                // With nothing to select, Enter does what a press on the row does: follows its link, or opens the branch.
                else if (link?.matches("a[href], button")) link.click()
                else if (branch && event.key === "Enter") tree.setOpen(value, !open)
              }
            },
          },
        ]}
      >
        {children}
      </CompositeItem>
    </TreeItemContext.Provider>
  )
}

type TreeItemLabelProps = useRender.ComponentProps<"div">

/**
 * The item's row: its name, with a TreeItemIndicator before it in a branch. A
 * press selects the item and opens or closes a branch. With render={<a href="…" />}
 * the row is a link; the item still holds the tab stop, and Enter follows the link.
 */
function TreeItemLabel({ className, render, ...props }: TreeItemLabelProps) {
  const tree = useTree("TreeItemLabel")
  const item = useTreeItem("TreeItemLabel")

  return useRender({
    defaultTagName: "div",
    render,
    props: {
      "data-slot": "tree-item-label",
      id: item.labelId,
      ...(item.selected && { "data-selected": "" }),
      ...(item.current && { "data-current": "" }),
      ...(item.branch && { "data-branch": "" }),
      ...(item.open && { "data-expanded": "" }),
      ...(item.disabled && { "data-disabled": "" }),
      // The item is the tab stop, so a link in the row never takes Tab.
      tabIndex: -1,
      ...props,
      onClick: (event: React.MouseEvent<HTMLDivElement>) => {
        props.onClick?.(event)
        if (item.disabled) {
          event.preventDefault()
          return
        }
        if (event.defaultPrevented && !(event.currentTarget as HTMLElement).matches("a[href]")) return
        tree.select(item.value)
        if (item.branch && tree.expandOnPress) tree.setOpen(item.value, !item.open)
      },
      className: cn(
        // 32px rows, 16px further in for each level. A leaf keeps the chevron's room, so labels line up.
        "flex h-8 min-w-0 cursor-default items-center gap-2 rounded-sm ps-[calc((var(--tree-level)-1)*1rem+0.5rem)] pe-2 text-start text-foreground no-underline outline-none select-none",
        // The group is in the page even while shut, so this holds before the first effect runs.
        "[[data-slot=tree-item]:not(:has(>[data-slot=tree-group]))>&]:ps-[calc((var(--tree-level)-1)*1rem+0.5rem+1.375rem)]",
        "[a&]:cursor-pointer",
        "not-data-disabled:hover:bg-accent data-selected:bg-accent data-selected:font-medium data-current:bg-accent data-current:font-medium",
        // Focus is on the item, which holds its children too: the row shows it.
        "[[data-slot=tree-item]:focus-visible>&]:outline-2 [[data-slot=tree-item]:focus-visible>&]:-outline-offset-2 [[data-slot=tree-item]:focus-visible>&]:outline-ring [[data-slot=tree-item]:focus-visible>&]:outline-solid",
        "data-disabled:cursor-not-allowed data-disabled:opacity-60",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
        "[&>span:last-child]:truncate",
        "forced-colors:data-current:bg-[Highlight] forced-colors:data-current:text-[HighlightText] forced-colors:data-current:forced-color-adjust-none forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText] forced-colors:data-selected:forced-color-adjust-none",
        "forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
        className,
      ),
    },
  })
}

type TreeItemIndicatorProps = React.ComponentProps<"span">

/**
 * The chevron of a branch: it points at the text when shut and down when open. A
 * press on it opens or closes the branch without selecting the item. Pass
 * children to draw your own mark.
 */
function TreeItemIndicator({ className, children, onClick, ...props }: TreeItemIndicatorProps) {
  const tree = useTree("TreeItemIndicator")
  const item = useTreeItem("TreeItemIndicator")

  return (
    <span
      data-slot="tree-item-indicator"
      aria-hidden="true"
      {...(item.open && { "data-expanded": "" })}
      className={cn("flex size-3.5 shrink-0 items-center justify-center text-muted-foreground data-expanded:[&>svg]:rotate-90 rtl:[&>svg]:-scale-x-100", className)}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || item.disabled) return
        // The row's own press would select the item too.
        event.stopPropagation()
        event.preventDefault()
        tree.setOpen(item.value, !item.open)
      }}
      {...props}
    >
      {children ?? (
        // Lucide "chevron-right"
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.571} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m9 18 6-6-6-6" />
        </svg>
      )}
    </span>
  )
}

type TreeGroupProps = React.ComponentProps<"ul">

/**
 * The items inside a branch. They are in the page only while the branch is open;
 * shut, the group is an empty hidden list, which is how the row knows it is a branch.
 */
function TreeGroup({ className, children, ...props }: TreeGroupProps) {
  const tree = useTree("TreeGroup")
  const item = useTreeItem("TreeGroup")
  const { setBranch } = item
  // Read from the tree, not from the item: a branch open at first is open in the server's HTML too.
  const open = tree.expanded.has(item.value)

  // An item learns that it is a branch from the group inside it.
  React.useLayoutEffect(() => {
    setBranch(true)
    return () => setBranch(false)
  }, [setBranch])

  return (
    <ul role="group" data-slot="tree-group" hidden={!open} className={cn("flex min-w-0 flex-col gap-0.5", className)} {...props}>
      {open ? children : null}
    </ul>
  )
}

export { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel }
