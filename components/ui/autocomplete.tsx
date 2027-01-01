"use client"

import * as React from "react"
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { useDirection } from "@base-ui/react/direction-provider"

import { cn } from "@/lib/utils"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, type InputGroupProps } from "@/components/ui/input-group"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

// A text field that suggests ways to finish what someone is typing: a search box,
// a tag, a city. The text stays free: a suggestion only fills it in. For a value
// that must be one of a list, use Combobox. Combobox's look on Base UI Autocomplete.
//
//   <Field>
//     <FieldLabel>City</FieldLabel>
//     <Autocomplete items={cities}>
//       <AutocompleteInput placeholder="Start typing…" />
//       <AutocompleteContent>
//         <AutocompleteEmpty>No city matches.</AutocompleteEmpty>
//         <AutocompleteList>
//           {(city) => <AutocompleteItem key={city} value={city}>{city}</AutocompleteItem>}
//         </AutocompleteList>
//       </AutocompleteContent>
//     </Autocomplete>
//   </Field>

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

type AutocompleteSize = "xs" | "sm" | "default" | "lg"

// The list is portaled away from the field, so the field's size reaches it through
// the root: an item is 4px shorter than the field, its text where the field's is.
const SizeContext = React.createContext<{ size: AutocompleteSize; setSize: (size: AutocompleteSize) => void } | null>(null)

function AutocompleteRoot(props: React.ComponentProps<typeof AutocompletePrimitive.Root>) {
  const [size, setSize] = React.useState<AutocompleteSize>("default")
  const context = React.useMemo(() => ({ size, setSize }), [size])
  const { readOnly, onOpenChange } = props
  return (
    <SizeContext.Provider value={context}>
      <AutocompletePrimitive.Root
        {...props}
        // Read-only never opens the list: Base UI's readOnly only stops a pick, and a
        // read-only field shows its text and nothing else, as a native readonly input.
        onOpenChange={(open, eventDetails) => {
          if (open && readOnly) {
            eventDetails.cancel()
            return
          }
          onOpenChange?.(open, eventDetails)
        }}
      />
    </SizeContext.Provider>
  )
}

// Base UI types the root twice, for a flat list of items and for groups of them;
// ours keeps both.
const Autocomplete = AutocompleteRoot as typeof AutocompletePrimitive.Root

// Development only: a field with no label is announced as just "edit text". After a
// frame, once a Field has wired its label.
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const input = ref.current?.querySelector("input")
      if (!input) return
      const labelledBy = (input.getAttribute("aria-labelledby") ?? "")
        .split(/\s+/)
        .map((id) => (id ? (document.getElementById(id)?.textContent?.trim() ?? "") : ""))
        .join("")
      const named = (input.labels?.length ?? 0) > 0 || input.getAttribute("aria-label")?.trim() || labelledBy
      if (!named) console.warn("YolkUI Autocomplete: the field has no name. Put it in a Field with a FieldLabel, or pass aria-label.", input)
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

// The × is Select's glyph size, 16 (14 in an xs field, and in an sm one from `md` up).
const fieldGlyph = "size-4 in-data-[size=xs]:size-3.5 in-data-[size=xs]:[stroke-width:2.571] md:in-data-[size=sm]:size-3.5 md:in-data-[size=sm]:[stroke-width:2.571]"

// The × sits where Combobox's does: the 20px button has a 4px margin, so the field's
// end padding drops to what is left. Written out whole, so Tailwind finds every class.
const endPadding = {
  default: {
    xs: "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-0",
    sm: "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-0.5",
    default: "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-1",
    lg: "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-1.5",
  },
  pill: {
    xs: "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-0",
    sm: "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-0.5",
    default: "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-1",
    lg: "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-1.5",
  },
} as const

/** Empties the field. Shown only while there is text; out of the Tab order, since Backspace does the same. */
function AutocompleteClear({ className, ...props }: AutocompletePrimitive.Clear.Props) {
  return (
    <AutocompletePrimitive.Clear
      data-slot="autocomplete-clear"
      aria-label="Clear"
      render={<InputGroupButton />}
      className={mergeClassName("data-disabled:hidden in-data-readonly:hidden", className)}
      {...props}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={fieldGlyph}>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    </AutocompletePrimitive.Clear>
  )
}

export interface AutocompleteInputProps extends Omit<AutocompletePrimitive.Input.Props, "size" | "className"> {
  className?: string
  /** The × that empties the field, while there is text. */
  showClear?: boolean
  size?: InputGroupProps["size"]
  shape?: InputGroupProps["shape"]
}

/**
 * The field: InputGroup's surface, sizes and shapes, with an × at its end while it
 * holds text. Children go inside the field: an icon in an InputGroupAddon. The
 * list anchors to the whole field, so it starts and ends where the field does.
 */
function AutocompleteInput({ className, children, disabled, showClear = true, size, shape, ...props }: AutocompleteInputProps) {
  const context = React.useContext(SizeContext)
  const resolvedSize = size ?? "default"
  const setSize = context?.setSize
  React.useLayoutEffect(() => setSize?.(resolvedSize), [setSize, resolvedSize])
  const groupRef = React.useRef<HTMLDivElement>(null)
  useNameWarning(groupRef)
  return (
    <AutocompletePrimitive.InputGroup
      ref={groupRef}
      render={<InputGroup size={size} shape={shape} className={cn(showClear ? endPadding[shape ?? "default"][resolvedSize] : undefined, className)} />}
    >
      {/* disabled only when set: an undefined value would erase the one Base UI passes from the root. */}
      <AutocompletePrimitive.Input render={<InputGroupInput {...(disabled !== undefined && { disabled })} />} {...props} />
      {showClear && !disabled ? (
        <InputGroupAddon align="inline-end" className="gap-0">
          <AutocompleteClear />
        </InputGroupAddon>
      ) : null}
      {children}
    </AutocompletePrimitive.InputGroup>
  )
}

// The list takes the name of the field that controls it, so a screen reader says
// what the suggestions are for ("City, list box"). Base UI names the field and
// leaves the list unnamed. Read once the list is open; the field points at the list
// a render after it mounts, so look again for a few frames.
function ListName() {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    let frame = 0
    let tries = 0
    const name = () => {
      const list = ref.current?.closest("[data-slot=autocomplete-content]")?.querySelector("[role=listbox]")
      const field = list?.id ? document.querySelector(`[aria-controls~="${CSS.escape(list.id)}"]`) : null
      if (!list || !field) {
        if (++tries < 10) frame = requestAnimationFrame(name)
        return
      }
      if (list.hasAttribute("aria-labelledby") || list.hasAttribute("aria-label")) return
      const label = field.getAttribute("aria-label")
      const labelledBy = field.getAttribute("aria-labelledby")
      if (label) list.setAttribute("aria-label", label)
      else if (labelledBy) list.setAttribute("aria-labelledby", labelledBy)
    }
    frame = requestAnimationFrame(name)
    return () => cancelAnimationFrame(frame)
  }, [])
  return <span ref={ref} hidden />
}

type AutocompleteContentProps = AutocompletePrimitive.Popup.Props &
  Pick<AutocompletePrimitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset" | "anchor" | "collisionPadding">

/** The suggestions, in a portal: Select's popup, 6 below the field and as wide as it. */
function AutocompleteContent({
  className,
  children,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  collisionPadding = 8,
  ...props
}: AutocompleteContentProps) {
  // Portaled into <body>: Floating UI reads start and end from the positioner's own
  // direction. DirectionProvider's direction goes on it, only for RTL.
  const rtl = useDirection() === "rtl" ? { dir: "rtl" as const } : {}
  const size = React.useContext(SizeContext)?.size ?? "default"
  return (
    <AutocompletePrimitive.Portal>
      <AutocompletePrimitive.Positioner
        {...rtl}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        {...(anchor ? { anchor } : {})}
        collisionPadding={collisionPadding}
        className="isolate z-50 outline-none"
      >
        <AutocompletePrimitive.Popup
          data-slot="autocomplete-content"
          data-size={size}
          className={mergeClassName(
            cn(
              // --popover, a hairline, a shadow, the field's 8 outside and its rows 4
              // inside. As wide as the field, never wider or taller than the room.
              "relative flex max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-40 flex-col rounded-lg bg-popover p-1 text-popover-foreground",
              "shadow-(--popover-shadow) ring-1 ring-hairline",
              "dark:[--accent:var(--muted)]",
              "font-sans text-body md:text-body-sm",
              "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out",
              "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
              "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
              // Nothing to show (no match and no AutocompleteEmpty): no empty box.
              "has-[[data-slot=autocomplete-list][data-empty]]:not-has-[[data-slot=autocomplete-empty]:not(:empty),[data-slot=autocomplete-status]:not(:empty)]:hidden",
              "outline-none forced-colors:border forced-colors:border-[CanvasText]",
            ),
            className,
          )}
          {...props}
        >
          {children}
          <ListName />
        </AutocompletePrimitive.Popup>
      </AutocompletePrimitive.Positioner>
    </AutocompletePrimitive.Portal>
  )
}

function AutocompleteList({ className, ...props }: AutocompletePrimitive.List.Props) {
  return (
    <AutocompletePrimitive.List
      data-slot="autocomplete-list"
      className={mergeClassName("min-h-0 scroll-py-1 overflow-y-auto overscroll-contain data-empty:hidden", className)}
      {...props}
    />
  )
}

// Select's item heights and start padding by the field's size.
const itemSize = cn(
  "h-8 gap-2 ps-2 pe-2 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] md:[&_svg:not([class*='size-'])]:size-3.5 md:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "in-data-[size=xs]:h-6 in-data-[size=xs]:gap-1.5 in-data-[size=xs]:ps-1.5 in-data-[size=xs]:pe-1.5 in-data-[size=xs]:md:text-caption",
  "in-data-[size=sm]:h-7",
  "in-data-[size=lg]:h-9 in-data-[size=lg]:ps-2.5 in-data-[size=lg]:pe-2.5",
)

/** One suggestion. Picking it writes its text into the field. */
function AutocompleteItem({ className, children, ...props }: AutocompletePrimitive.Item.Props) {
  return (
    <AutocompletePrimitive.Item
      data-slot="autocomplete-item"
      className={mergeClassName(
        cn(
          "relative flex w-full cursor-default items-center rounded-sm outline-none select-none",
          itemSize,
          "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
          "data-disabled:cursor-not-allowed data-disabled:opacity-60",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0",
          "forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none",
          "forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
        ),
        className,
      )}
      {...props}
    >
      {children}
    </AutocompletePrimitive.Item>
  )
}

function AutocompleteGroup({ className, ...props }: AutocompletePrimitive.Group.Props) {
  return <AutocompletePrimitive.Group data-slot="autocomplete-group" className={mergeClassName("flex flex-col", className)} {...props} />
}

function AutocompleteLabel({ className, ...props }: AutocompletePrimitive.GroupLabel.Props) {
  return (
    <AutocompletePrimitive.GroupLabel
      data-slot="autocomplete-label"
      className={mergeClassName(
        cn(
          "flex h-7 items-center ps-2 pe-2 text-caption font-medium text-muted-foreground",
          "in-data-[size=xs]:h-6 in-data-[size=xs]:ps-1.5 in-data-[size=lg]:ps-2.5",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AutocompleteCollection(props: AutocompletePrimitive.Collection.Props) {
  return <AutocompletePrimitive.Collection data-slot="autocomplete-collection" {...props} />
}

/** Shown when nothing matches the text. Base UI announces it. */
function AutocompleteEmpty({ className, ...props }: AutocompletePrimitive.Empty.Props) {
  return (
    <AutocompletePrimitive.Empty
      data-slot="autocomplete-empty"
      className={mergeClassName("px-2 py-1.5 text-muted-foreground empty:hidden", className)}
      {...props}
    />
  )
}

/** A line above the list for what is going on: "Searching…", "3 results". Base UI announces a change of its text. */
function AutocompleteStatus({ className, ...props }: AutocompletePrimitive.Status.Props) {
  return (
    <AutocompletePrimitive.Status
      data-slot="autocomplete-status"
      className={mergeClassName("flex items-center gap-2 px-2 py-1.5 text-muted-foreground empty:hidden", className)}
      {...props}
    />
  )
}

function AutocompleteSeparator({ className, ...props }: AutocompletePrimitive.Separator.Props) {
  return (
    <AutocompletePrimitive.Separator
      data-slot="autocomplete-separator"
      className={mergeClassName("pointer-events-none -mx-1 my-1 h-px bg-border forced-colors:bg-[CanvasText]", className)}
      {...props}
    />
  )
}

/** Base UI's filter, for filtering items yourself: `useAutocompleteFilter({ sensitivity: "base" })`. */
const useAutocompleteFilter = AutocompletePrimitive.useFilter

export {
  Autocomplete,
  AutocompleteInput,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteList,
  AutocompleteItem,
  AutocompleteGroup,
  AutocompleteLabel,
  AutocompleteCollection,
  AutocompleteEmpty,
  AutocompleteStatus,
  AutocompleteSeparator,
  useAutocompleteFilter,
}
export type { AutocompleteContentProps }
