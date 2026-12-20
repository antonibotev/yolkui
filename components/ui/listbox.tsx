"use client"

import * as React from "react"
import { CompositeItem, CompositeRoot } from "@base-ui/react/internals/composite"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

type ListboxContextValue = {
  multiple: boolean
  disabled: boolean
  isSelected: (value: string) => boolean
  press: (value: string, range: boolean) => void
  // True while a key is moving focus, which in a single list also selects.
  moving: React.RefObject<boolean>
  choose: (value: string) => void
}

const ListboxContext = React.createContext<ListboxContextValue | null>(null)
const ListboxItemContext = React.createContext<{ selected: boolean } | null>(null)

function useListbox(part: string) {
  const context = React.useContext(ListboxContext)
  if (!context) throw new Error(`${part} must be used within a <Listbox />`)
  return context
}

const textOf = (option: Element) => (option.textContent ?? "").trim().toLowerCase()
const optionsIn = (root: Element) => [...root.querySelectorAll<HTMLElement>("[role=option]")]
const enabled = (option: Element) => option.getAttribute("aria-disabled") !== "true"

type ListboxBaseProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** Nothing can be chosen and the form gets nothing. The options stay focusable. */
  disabled?: boolean
  /** The name the choice has in a form. Several choices send the name once each. */
  name?: string
}

type ListboxSingleProps = ListboxBaseProps & {
  multiple?: false
  /** The chosen option's value, when you hold it. */
  value?: string | null
  /** The option chosen at first. */
  defaultValue?: string | null
  /** Called with the newly chosen value. */
  onValueChange?: (value: string | null) => void
}

type ListboxMultipleProps = ListboxBaseProps & {
  /** Several options can be chosen. The value is then an array. */
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

type ListboxProps = ListboxSingleProps | ListboxMultipleProps

/**
 * A list of options that stays in view, to choose one or several from: the rows a
 * Select would hide behind its button. Tab stops on one option and the arrow keys
 * move through the rest. In a single list the choice follows the arrow keys; in a
 * multiple one, Space or a press turns an option on and off.
 *
 * Name it with aria-label or aria-labelledby.
 */
function Listbox(props: ListboxProps) {
  const { multiple = false, value: valueProp, defaultValue, onValueChange, disabled = false, name, className, children, ...rest } = props
  const [own, setOwn] = React.useState<string[]>(() => (defaultValue == null ? [] : Array.isArray(defaultValue) ? defaultValue : [defaultValue]))
  const selected = React.useMemo(() => (valueProp === undefined ? own : valueProp == null ? [] : Array.isArray(valueProp) ? valueProp : [valueProp]), [valueProp, own])
  const rootRef = React.useRef<HTMLElement | null>(null)
  const typed = React.useRef({ text: "", at: 0 })
  const moving = React.useRef(false)
  // Where a Shift range starts: the option chosen last without Shift.
  const anchor = React.useRef<string | null>(null)
  const [stop, setStop] = React.useState(0)
  const placed = React.useRef(false)

  const change = React.useCallback(
    (next: string[]) => {
      if (valueProp === undefined) setOwn(next)
      if (multiple) (onValueChange as ((value: string[]) => void) | undefined)?.(next)
      else (onValueChange as ((value: string | null) => void) | undefined)?.(next[0] ?? null)
    },
    [valueProp, multiple, onValueChange],
  )

  const choose = React.useCallback(
    (value: string) => {
      if (disabled || multiple) return
      anchor.current = value
      if (selected[0] !== value) change([value])
    },
    [disabled, multiple, selected, change],
  )

  const press = React.useCallback(
    (value: string, range: boolean) => {
      if (disabled) return
      if (!multiple) return choose(value)
      const root = rootRef.current
      if (range && anchor.current !== null && root) {
        // Shift: everything between the last chosen option and this one, added to what was chosen.
        const values = optionsIn(root)
          .filter(enabled)
          .map((option) => option.getAttribute("data-value")!)
        const [from, to] = [values.indexOf(anchor.current), values.indexOf(value)].sort((a, b) => a - b)
        if (from !== -1) return change([...new Set([...selected, ...values.slice(from, to + 1)])])
      }
      anchor.current = value
      change(selected.includes(value) ? selected.filter((other) => other !== value) : [...selected, value])
    },
    [disabled, multiple, choose, selected, change],
  )

  const context = React.useMemo(
    () => ({ multiple, disabled, isSelected: (value: string) => selected.includes(value), press, moving, choose }),
    [multiple, disabled, selected, press, choose],
  )

  // Nothing names the list: a screen reader says "list box" and no more.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const root = rootRef.current
      if (root && !root.hasAttribute("aria-label") && !root.hasAttribute("aria-labelledby")) {
        console.warn('Listbox: give it a name with aria-label or aria-labelledby, such as aria-label="Notifications".')
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <ListboxContext.Provider value={context}>
      <CompositeRoot
        tag="div"
        orientation="vertical"
        enableHomeAndEndKeys
        loopFocus={false}
        // An empty list, so the arrow keys stop on aria-disabled options too. Without it the composite skips them.
        disabledIndices={[]}
        highlightedIndex={stop}
        onHighlightedIndexChange={setStop}
        // Once the options are in the page, the tab stop starts on the first chosen one.
        onMapChange={(map) => {
          if (placed.current || map.size === 0) return
          placed.current = true
          const index = ([...map.keys()] as HTMLElement[]).findIndex((node) => node.getAttribute("aria-selected") === "true")
          if (index > 0) setStop(index)
        }}
        refs={[rootRef]}
        props={[
          {
            role: "listbox",
            "data-slot": "listbox",
            // Firefox makes a box that scrolls a Tab stop of its own. The options hold the focus, and the arrow keys scroll.
            tabIndex: -1,
            "aria-orientation": "vertical",
            ...(multiple && { "aria-multiselectable": true }),
            ...(disabled && { "aria-disabled": true, "data-disabled": "" }),
            className: cn(
              "flex w-full min-w-0 flex-col gap-0.5 overflow-y-auto rounded-lg bg-card p-1 font-sans text-body-sm text-card-foreground outline-none",
              "ring-1 ring-hairline forced-colors:border forced-colors:border-[CanvasText]",
              className,
            ),
          },
          rest,
          {
            onKeyDownCapture(event: React.KeyboardEvent<HTMLElement>) {
              moving.current = ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) && !event.shiftKey
            },
            onKeyUp() {
              moving.current = false
            },
            onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
              const option = event.target as HTMLElement
              if (!option.matches("[role=option]")) return
              const options = optionsIn(event.currentTarget)
              // Ctrl or Command with A chooses every option, and nothing when every one is chosen.
              if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a") {
                if (!multiple) return
                event.preventDefault()
                if (disabled) return
                const all = options.filter(enabled).map((other) => other.getAttribute("data-value")!)
                change(all.every((value) => selected.includes(value)) ? [] : all)
                return
              }
              if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1 || event.key === " ") return
              // A letter moves to the next option that starts with the letters typed so far.
              const now = Date.now()
              typed.current = { text: now - typed.current.at > 500 ? event.key : typed.current.text + event.key, at: now }
              const from = options.indexOf(option)
              const order = typed.current.text.length > 1 ? [...options.slice(from), ...options.slice(0, from)] : [...options.slice(from + 1), ...options.slice(0, from + 1)]
              const match = order.find((other) => textOf(other).startsWith(typed.current.text.toLowerCase()))
              if (!match) return
              moving.current = true
              match.focus()
              moving.current = false
            },
          },
        ]}
      >
        {children}
      </CompositeRoot>
      {name && !disabled ? selected.map((value) => <input key={value} type="hidden" name={name} value={value} />) : null}
    </ListboxContext.Provider>
  )
}

type ListboxItemProps = Omit<React.ComponentProps<"div">, "value"> & {
  /** The option's name in value and onValueChange. Unique in the list. */
  value: string
  /** The option cannot be chosen. It stays on the arrow keys' path, so a screen reader finds it. */
  disabled?: boolean
}

/** One option. Put a ListboxItemIndicator in it to draw a check while it is chosen. */
function ListboxItem({ value, disabled: disabledProp = false, className, children, ...props }: ListboxItemProps) {
  const listbox = useListbox("ListboxItem")
  const disabled = disabledProp || listbox.disabled
  const selected = listbox.isSelected(value)
  const context = React.useMemo(() => ({ selected }), [selected])

  return (
    <ListboxItemContext.Provider value={context}>
      <CompositeItem
        tag="div"
        props={[
          {
            role: "option",
            "data-slot": "listbox-item",
            "data-value": value,
            "aria-selected": selected,
            ...(selected && { "data-selected": "" }),
            ...(disabled && { "aria-disabled": true, "data-disabled": "" }),
            className: cn(
              "relative flex min-h-8 cursor-default items-center gap-2 rounded-sm px-2 py-1.5 outline-none select-none",
              "not-aria-disabled:hover:bg-accent data-selected:bg-accent dark:not-aria-disabled:hover:bg-muted dark:data-selected:bg-muted",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
              "aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
              "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
              "forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText] forced-colors:data-selected:forced-color-adjust-none",
              "forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:opacity-100",
              className,
            ),
          },
          props,
          {
            onClick(event: React.MouseEvent<HTMLElement>) {
              if (disabled || event.defaultPrevented) return
              listbox.press(value, event.shiftKey)
            },
            onFocus() {
              // In a single list the choice follows the arrow keys, Home, End and typing. Tab alone chooses nothing.
              if (listbox.moving.current && !disabled) listbox.choose(value)
            },
            onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
              if (event.key !== " " && event.key !== "Enter") return
              event.preventDefault()
              if (!disabled) listbox.press(value, event.shiftKey)
            },
          },
        ]}
      >
        {children}
      </CompositeItem>
    </ListboxItemContext.Provider>
  )
}

/** A check at the end of a chosen option. Pass children to draw your own mark. It keeps its room while the option is not chosen, so the text never moves. */
function ListboxItemIndicator({ className, children, ...props }: React.ComponentProps<"span">) {
  const item = React.useContext(ListboxItemContext)
  if (!item) throw new Error("ListboxItemIndicator must be used within a <ListboxItem />")
  return (
    <span data-slot="listbox-item-indicator" aria-hidden="true" className={cn("ms-auto flex size-3.5 shrink-0 items-center justify-center", !item.selected && "invisible", className)} {...props}>
      {children ?? (
        // Lucide "check"
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.571} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )}
    </span>
  )
}

const ListboxGroupContext = React.createContext<string | undefined>(undefined)

/** Options that belong together, under a ListboxGroupLabel that names them. */
function ListboxGroup({ className, ...props }: React.ComponentProps<"div">) {
  const labelId = React.useId()
  return (
    <ListboxGroupContext.Provider value={labelId}>
      <div role="group" aria-labelledby={labelId} data-slot="listbox-group" className={cn("flex flex-col gap-0.5", className)} {...props} />
    </ListboxGroupContext.Provider>
  )
}

/** The name of a group of options. */
function ListboxGroupLabel({ className, ...props }: React.ComponentProps<"div">) {
  const id = React.useContext(ListboxGroupContext)
  return <div id={id} role="presentation" data-slot="listbox-group-label" className={cn("px-2 py-1.5 text-caption font-medium text-muted-foreground", className)} {...props} />
}

/** A line between groups of options. */
function ListboxSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="presentation" data-slot="listbox-separator" className={cn("-mx-1 my-0.5 h-px shrink-0 bg-border forced-colors:bg-[CanvasText]", className)} {...props} />
}

export { Listbox, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxItemIndicator, ListboxSeparator }
