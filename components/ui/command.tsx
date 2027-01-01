"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"

import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

// A list of commands that narrows as you type: the palette behind ⌘K, or a search
// box over a list that is always in view. shadcn's parts and names, so pasted code
// works; the engine is Base UI Autocomplete with its list always shown, so there is
// no extra package to install.
//
//   <Command label="Commands">
//     <CommandInput placeholder="Type a command…" />
//     <CommandList>
//       <CommandEmpty>No command found.</CommandEmpty>
//       <CommandGroup heading="Suggestions">
//         <CommandItem onSelect={openCalendar}>Calendar</CommandItem>
//         <CommandItem onSelect={openSettings}>
//           Settings <CommandShortcut>⌘,</CommandShortcut>
//         </CommandItem>
//       </CommandGroup>
//     </CommandList>
//   </Command>

/** The words in a node, for matching what is typed: strings and numbers, at any depth. */
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join(" ")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children)
  return ""
}

/** Every word typed is somewhere in the item's text, in any order and any case. */
function contains(value: string, search: string, keywords: string[] = []) {
  const text = [value, ...keywords].join(" ").toLowerCase()
  return search
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word))
}

type CommandFilter = (value: string, search: string, keywords?: string[]) => boolean | number

// True under CommandDialog, where the box draws no focus outline of its own.
const InDialogContext = React.createContext(false)

const CommandContext = React.createContext<{ search: string; label: string; matches: (value: string, keywords?: string[]) => boolean }>({
  search: "",
  label: "Command menu",
  matches: () => true,
})

type CommandProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  /** The name of the field and of the list, for a screen reader. */
  label?: string
  /** `false` when the items are already the results (a search on a server). */
  shouldFilter?: boolean
  /** Your own match: true, or a number above 0, keeps the item. */
  filter?: CommandFilter
  /** The text in the field, when your code holds it. */
  search?: string
  onSearchChange?: (search: string) => void
}

/**
 * The frame, the text typed and the matching. An item shows while every word typed
 * is in its text or its `keywords`; the order of the items stays yours.
 */
function Command({ className, label = "Command menu", shouldFilter = true, filter, search: searchProp, onSearchChange, children, ...props }: CommandProps) {
  const [own, setOwn] = React.useState("")
  const search = searchProp ?? own
  const inDialog = React.useContext(InDialogContext)
  const context = React.useMemo(
    () => ({
      search,
      label,
      matches: (value: string, keywords?: string[]) => {
        if (!shouldFilter || !search.trim()) return true
        const result = filter ? filter(value, search, keywords) : contains(value, search, keywords)
        return typeof result === "number" ? result > 0 : result
      },
    }),
    [search, label, shouldFilter, filter],
  )
  // Base UI does not know how many items show (they are children, not a list it
  // filters), so with nothing left it still points the field at the item that was
  // lit. A pointer to nothing is an error to a screen reader: it is taken off, and
  // put back when an item with that id shows again. Base UI gives an item its id a
  // moment after it mounts, so the list is watched, not read once.
  const frameRef = React.useRef<HTMLDivElement | null>(null)
  React.useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const parked = new WeakMap<Element, string>()
    const sync = () => {
      for (const part of frame.querySelectorAll("[role=combobox], [role=listbox]")) {
        const current = part.getAttribute("aria-activedescendant")
        if (current) {
          if (document.getElementById(current)) parked.delete(part)
          else {
            parked.set(part, current)
            part.removeAttribute("aria-activedescendant")
          }
          continue
        }
        const id = parked.get(part)
        if (id && document.getElementById(id)) {
          parked.delete(part)
          part.setAttribute("aria-activedescendant", id)
        }
      }
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(frame, { subtree: true, childList: true, attributes: true, attributeFilter: ["id", "aria-activedescendant"] })
    return () => observer.disconnect()
  }, [])
  return (
    <CommandContext.Provider value={context}>
      <AutocompletePrimitive.Root
        inline
        open
        value={search}
        onValueChange={(next, details) => {
          // A picked item runs its onSelect; the text typed stays as it is.
          if (details.reason === "item-press") return
          setOwn(next)
          onSearchChange?.(next)
        }}
        autoHighlight="always"
        // The row the pointer lit stays lit when the pointer leaves, so the highlight does not jump back to the first one.
        keepHighlight
      >
        <div
          ref={frameRef}
          data-slot="command"
          data-searching={search.trim() ? "" : undefined}
          className={cn(
            "flex w-full flex-col overflow-hidden rounded-lg bg-popover font-sans text-body-sm text-popover-foreground",
            // Focus stays in the field while the arrow keys move through the list, so the whole box shows it, as a field does.
            // In a dialog the palette is all there is, and the dialog holds the focus.
            !inDialog &&
              "outline-ring outline-none has-[[data-slot=command-input]:focus-visible]:outline-2 has-[[data-slot=command-input]:focus-visible]:-outline-offset-1 has-[[data-slot=command-input]:focus-visible]:outline-solid",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </AutocompletePrimitive.Root>
    </CommandContext.Provider>
  )
}

type CommandDialogProps = Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  /** The dialog's name, for a screen reader only. */
  title?: string
  /** What the dialog is for, for a screen reader only. */
  description?: string
  className?: string
  /** The × in the corner. Off by default: Escape and a click outside close a palette. */
  showCloseButton?: boolean
  children: React.ReactNode
}

/**
 * A Command in a Dialog: the palette that opens over the page. It sits a fifth
 * down the screen and grows downward, so the field does not move as the list
 * changes length.
 */
function CommandDialog({
  title = "Command palette",
  description = "Search for a command to run.",
  children,
  className,
  showCloseButton = false,
  ...props
}: CommandDialogProps) {
  return (
    <Dialog {...props}>
      <DialogContent
        data-slot="command-dialog"
        showCloseButton={showCloseButton}
        className={cn("top-[20%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg", className)}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <InDialogContext.Provider value={true}>{children}</InDialogContext.Provider>
      </DialogContent>
    </Dialog>
  )
}

/** The field: a search icon, the text, and a line under it. Its name is Command's `label`. */
function CommandInput({ className, ...props }: Omit<AutocompletePrimitive.Input.Props, "className"> & { className?: string }) {
  const { label } = React.useContext(CommandContext)
  return (
    <div data-slot="command-input-wrapper" className="flex h-10 shrink-0 items-center gap-2 border-b border-border px-3 text-muted-foreground">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="m21 21-4.34-4.34" />
        <circle cx="11" cy="11" r="8" />
      </svg>
      <AutocompletePrimitive.Input
        data-slot="command-input"
        aria-label={label}
        // A search field, so a password manager never offers to fill it.
        type="search"
        autoComplete="off"
        className={cn(
          // 16px on a phone: iOS Safari zooms into a field with smaller text.
          "h-full min-w-0 flex-1 bg-transparent text-body text-popover-foreground outline-none placeholder:text-muted-foreground md:text-body-sm",
          "disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-search-cancel-button]:appearance-none",
          className,
        )}
        {...props}
      />
    </div>
  )
}

// Where CommandEmpty is drawn: inside the scrolling box, beside the list box and
// not in it, since a list box may hold only options and groups.
const EmptySlotContext = React.createContext<HTMLElement | null>(null)

/** The commands. It scrolls from 288 tall; the arrow keys move a highlight through it while focus stays in the field. */
function CommandList({ className, children, ...props }: AutocompletePrimitive.List.Props) {
  const { label } = React.useContext(CommandContext)
  const [emptySlot, setEmptySlot] = React.useState<HTMLElement | null>(null)
  return (
    // The arrow keys in the field scroll the list, so the box itself is not a Tab stop.
    <div data-slot="command-list" tabIndex={-1} className={cn("max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain p-1", className)}>
      <div ref={setEmptySlot} data-slot="command-empty-slot" />
      <EmptySlotContext.Provider value={emptySlot}>
        <AutocompletePrimitive.List data-slot="command-listbox" aria-label={label} className="flex flex-col outline-none" {...props}>
          {children}
        </AutocompletePrimitive.List>
      </EmptySlotContext.Provider>
    </div>
  )
}

/**
 * Shown while no item matches, and said by a screen reader when it appears. Put
 * it inside CommandList; it lands beside the list box, not in it.
 */
function CommandEmpty({ className, children, ...props }: React.ComponentProps<"div">) {
  const slot = React.useContext(EmptySlotContext)
  // The status is always on the page and its words arrive when the last item
  // leaves: a screen reader says text that enters a status it already knows, and
  // may say nothing of a status that only comes into view.
  const subscribe = React.useCallback(
    (changed: () => void) => {
      const box = slot?.parentElement
      if (!box) return () => {}
      const observer = new MutationObserver(changed)
      observer.observe(box, { subtree: true, childList: true })
      return () => observer.disconnect()
    },
    [slot],
  )
  const empty = React.useSyncExternalStore(
    subscribe,
    () => (slot?.parentElement ? !slot.parentElement.querySelector("[data-slot=command-item]") : false),
    () => false,
  )
  if (!slot) return null
  return createPortal(
    <div data-slot="command-empty" role="status" className={cn("py-6 text-center text-body-sm text-muted-foreground empty:hidden", className)} {...props}>
      {empty ? children : null}
    </div>,
    slot,
  )
}

type CommandGroupProps = Omit<AutocompletePrimitive.Group.Props, "className"> & {
  className?: string
  /** The group's name, above its items. */
  heading?: React.ReactNode
}

/** Items under a heading. A group with no matching item leaves with its heading. */
function CommandGroup({ className, heading, children, ...props }: CommandGroupProps) {
  // Read so the group draws again when the text changes, and then counts its items.
  const { search } = React.useContext(CommandContext)
  const groupRef = React.useRef<HTMLDivElement | null>(null)
  React.useLayoutEffect(() => {
    const group = groupRef.current
    if (group) group.hidden = !group.querySelector("[data-slot=command-item]")
  }, [search, children])
  return (
    <AutocompletePrimitive.Group ref={groupRef} data-slot="command-group" className={cn("flex flex-col", className)} {...props}>
      {heading ? (
        <AutocompletePrimitive.GroupLabel data-slot="command-group-heading" className="flex h-7 items-center px-2 text-caption font-medium text-muted-foreground">
          {heading}
        </AutocompletePrimitive.GroupLabel>
      ) : null}
      {children}
    </AutocompletePrimitive.Group>
  )
}

/** A line between groups. It leaves while a search is on, when the groups around it may be gone. */
function CommandSeparator({ className, ...props }: AutocompletePrimitive.Separator.Props) {
  return (
    <AutocompletePrimitive.Separator
      data-slot="command-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px shrink-0 bg-border in-data-searching:hidden forced-colors:bg-[CanvasText]", className)}
      {...props}
    />
  )
}

type CommandItemProps = Omit<AutocompletePrimitive.Item.Props, "value" | "onSelect" | "className"> & {
  className?: string
  /** The text to match against the field. The item's own words when left out. */
  value?: string
  /** More words the item answers to: "preferences" for Settings. */
  keywords?: string[]
  /** Runs on a pick, by a click or by Enter. */
  onSelect?: (value: string) => void
}

/**
 * One command. It leaves the list while it does not match. `data-checked="true"`
 * draws a check at its end, for a command that is the current choice.
 */
function CommandItem({ className, children, value, keywords, onSelect, onClick, ...props }: CommandItemProps) {
  const { matches } = React.useContext(CommandContext)
  const text = value ?? textOf(children).replace(/\s+/g, " ").trim()
  if (!matches(text, keywords)) return null
  return (
    <AutocompletePrimitive.Item
      data-slot="command-item"
      value={text}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) onSelect?.(text)
      }}
      className={cn(
        "group/command-item relative flex min-h-8 w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 outline-none select-none",
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground dark:data-highlighted:bg-muted",
        "data-disabled:cursor-not-allowed data-disabled:opacity-60",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571] [&_svg:not([class*='text-'])]:text-muted-foreground",
        "forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none",
        // Important: the muted icon colour above is as specific and comes later in the stylesheet.
        "forced-colors:data-highlighted:[&_svg]:text-[HighlightText]!",
        "forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
        className,
      )}
      {...props}
    >
      {children}
      <svg
        data-slot="command-item-indicator"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="ms-auto hidden size-3.5 [stroke-width:2.571] text-foreground! group-data-[checked=true]/command-item:block group-has-data-[slot=command-shortcut]/command-item:hidden"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </AutocompletePrimitive.Item>
  )
}

/** The keys a command answers to, in a Kbd at the item's end. A hint: your code listens for the keys. */
function CommandShortcut({ className, children, ...props }: React.ComponentProps<"span">) {
  return (
    <span data-slot="command-shortcut" className={cn("ms-auto inline-flex shrink-0 ps-2", className)} {...props}>
      {/* Keys read left to right in a right-to-left row too: ⌘P, never P⌘. */}
      <Kbd variant="plain" dir="ltr" className="forced-colors:in-data-highlighted:text-[HighlightText]">
        {children}
      </Kbd>
    </span>
  )
}

export { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator }
export type { CommandProps, CommandItemProps, CommandFilter }
