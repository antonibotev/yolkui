"use client"

import * as React from "react"
import { Input as BaseInput } from "@base-ui/react/input"
import { cva, type VariantProps } from "class-variance-authority"

import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// A text field with icons, text and buttons inside the same soft shape. The group
// is the surface and owns layout; each part styles itself, so nothing here reaches
// into a child to restyle it.
//
//   <InputGroup>
//     <InputGroupInput placeholder="Search" />
//     <InputGroupAddon><SearchIcon /></InputGroupAddon>
//     <InputGroupAddon align="inline-end">
//       <InputGroupButton aria-label="Clear"><XIcon /></InputGroupButton>
//     </InputGroupAddon>
//   </InputGroup>

// The surface is the soft Button's: fill, ring, lit edge and lift, no border.
const inputGroupVariants = cva(
  [
    "relative flex w-full min-w-0 cursor-text items-center yk-input-group",
    // The field owns the type size and its text and input inherit it. 16px on phones:
    // iOS Safari zooms the page into any field under 16px on focus. 14px from md up,
    // where nothing zooms.
    "yk-input-group-text",
    // Hover keeps the fill and darkens the ring and edge instead.
    // Not while the focus outline shows: it already marks the field. Only then, not on
    // any focus: a file input focused by a mouse (after the picker, or the remove
    // button) shows no outline, and without hover it looked dead.
    "not-has-[:disabled,[readonly],[aria-invalid=true]]:not-has-[:focus-visible:not(button)]:hover:shadow-soft-hover",
    // Text fields show focus on every click, so it stays close: a 2px outline that
    // starts on the soft ring and reaches 1px outside it (offset -1px), covering the
    // ring instead of adding a second line. No transition on the surface, so focus
    // and blur are instant: nothing fades or flickers. It follows focus on anything
    // inside but a button (the text, an inline select): a focused button shows only
    // its own outline, so there is never a second one around the field.
    // The colour sits on the surface itself, not behind the focus selector: that
    // selector outranks the invalid one below and turned an invalid field's focus
    // outline from red to --ring.
    "outline-none outline-ring has-[:focus-visible:not(button)]:outline-2 has-[:focus-visible:not(button)]:outline-solid has-[:focus-visible:not(button)]:-outline-offset-1",
    // Invalid is never red alone: pair it with a FieldError message.
    "has-[[aria-invalid=true]]:shadow-soft-invalid has-[[aria-invalid=true]]:outline-destructive",
    // An invalid field stays red on hover: the ring keeps --destructive, only the edge darkens.
    "not-has-[:disabled,[readonly]]:not-has-[:focus-visible:not(button)]:has-[[aria-invalid=true]]:hover:shadow-soft-invalid-hover",
    // Disabled fades like Button; read-only stays fully readable on --muted.
    // A file field opens the picker wherever it is clicked, so it points, not types.
    "has-[>input[type=file]:enabled]:cursor-pointer",
    "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60",
    "yk-input-group-readonly",
    // Forced-colors mode (Windows High Contrast) drops box-shadows, which would leave
    // the field without an edge. A system-colour border stands in for the ring.
    "forced-colors:border forced-colors:border-[CanvasText]",
    // Disabled there turns GrayText, as Windows shows a disabled text box and as
    // Button does, instead of the 60% fade. Every part inside follows: the text, the
    // addons' icons and units (** outweighs their own colour).
    "forced-colors:has-[:disabled]:opacity-100 forced-colors:has-[:disabled]:border-[GrayText]",
    "forced-colors:has-[:disabled]:text-[GrayText] forced-colors:has-[:disabled]:**:text-[GrayText]",
  ],
  {
    variants: {
      // Same heights as Button, so a field and a button share a row. A button at
      // either end sits 4px from the edge instead of the padding.
      size: {
        // 28px. Text drops to 12px from md up, like the xs Button's label, and icons
        // to 14px; phones keep 16px.
        xs: "yk-input-group-size-xs",
        sm: "yk-input-group-size-sm",
        default: "yk-input-group-size-default",
        lg: "yk-input-group-size-lg",
      },
      // Pill rounds both ends fully, like the pill Button.
      shape: {
        default: "yk-input-group-shape-default",
        pill: "yk-input-group-shape-pill",
      },
    },
    compoundVariants: [
      // A pill needs more room at the ends, or the text runs into the curve.
      { shape: "pill", size: "xs", className: "yk-input-group-shape-pill-size-xs" },
      { shape: "pill", size: "sm", className: "yk-input-group-shape-pill-size-sm" },
      { shape: "pill", size: "default", className: "yk-input-group-shape-pill-size-default" },
      { shape: "pill", size: "lg", className: "yk-input-group-shape-pill-size-lg" },
      {
        className: [
          "yk-input-group-space",
        ],
      },
    ],
    defaultVariants: { size: "default", shape: "default" },
  },
)

export interface InputGroupProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof inputGroupVariants> {}

type AddonText = { id: string; align: "inline-start" | "inline-end" }

// The addons whose text belongs to the field ("https://", ".app", "kg"), so the field
// lists them in its description and a reader hears them after its value.
const AddonTexts = React.createContext<{
  texts: AddonText[]
  setText: (text: AddonText, reads: boolean) => void
} | null>(null)

function InputGroup({ className, size, shape, onPointerDown, onClick, children, ...props }: InputGroupProps) {
  const [texts, setTexts] = React.useState<AddonText[]>([])
  const setText = React.useCallback((text: AddonText, reads: boolean) => {
    setTexts((current) => {
      const known = current.some((entry) => entry.id === text.id && entry.align === text.align)
      if (reads === known) return current
      const others = current.filter((entry) => entry.id !== text.id)
      return reads ? [...others, text] : others
    })
  }, [])
  const addonTexts = React.useMemo(() => ({ texts, setText }), [texts, setText])
  return (
    <AddonTexts.Provider value={addonTexts}>
    <div
      role="group"
      data-slot="input-group"
      data-size={size ?? "default"}
      data-shape={shape ?? "default"}
      className={cn(inputGroupVariants({ size, shape }), className)}
      // A click on the padding, an icon or text focuses the field, as it would with a
      // plain input. Anything interactive inside (a button, a select) is left alone.
      onPointerDown={(event) => {
        onPointerDown?.(event)
        const target = event.target as HTMLElement
        if (event.defaultPrevented || target.closest("button, input, textarea, select, a, [tabindex]")) return
        event.preventDefault()
        event.currentTarget.querySelector<HTMLElement>("input, textarea")?.focus()
      }}
      // A file input opens its picker on a click anywhere on it; a click on the
      // field's padding does the same, so the whole field behaves as one control.
      onClick={(event) => {
        onClick?.(event)
        const target = event.target as HTMLElement
        if (event.defaultPrevented || target.closest("button, input, textarea, select, a, [tabindex]")) return
        const file = event.currentTarget.querySelector<HTMLInputElement>(":scope > input[type=file]:enabled")
        file?.click()
      }}
      {...props}
    >
      {children}
    </div>
    </AddonTexts.Provider>
  )
}

const inputGroupControlClasses = [
  // No type size of its own: it inherits the field's (preflight sets font: inherit).
  // w-full makes the input "compressible": a percentage width drops its intrinsic
  // ~20-character width from every ancestor's minimum, so a field in a narrow grid
  // or flex column shrinks instead of pushing the page wider than a phone (seen at
  // 320px in WebKit and Firefox). flex-1 still sets the width.
  "yk-input-group-control outline-none",
  "yk-input-group-control-placeholder disabled:cursor-not-allowed enabled:[&[type=file]]:cursor-pointer",
  // Keep the browser's autofill fill out without painting anything: the inner input
  // spans the full height, so painting --soft over it (the usual inset-shadow trick)
  // covered the surface's ring above and below the text. Instead the autofill
  // background change is held back by a very long transition, so the input stays
  // transparent and the ring shows through. Our text colour is kept too. The
  // control also stops 1px short of the top and bottom edge, so even a browser
  // that paints the fill anyway cannot cover the ring.
  "yk-input-group-control-motion",
  "autofill:[-webkit-text-fill-color:var(--foreground)] yk-input-group-control-autofill",
  // The browser's own controls look different everywhere, so they are hidden: number
  // spinners (a NumberField will own steppers) and the native search X (SearchInput
  // brings its own clear button).
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
  "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
  // type="file": the browser's "Choose file" button becomes a soft segment at the
  // field's start, split from the file name by a soft-ring line, like a soft Button
  // beside a field in a ButtonGroup. The surface drops its start padding to 1px
  // (above), so the segment fills the field's start inside the ring; the control is
  // 2px short, so its fill never covers the ring above or below. The line darkens
  // with the field's ring on hover. The browser opens the picker on a click
  // anywhere on the input, so the whole input points.
  // A native file input is as wide as its text by default (~250px), which forces a
  // narrow grid or phone layout wider than the screen; width 0 lets it shrink, and
  // flex-1 still fills the field.
  "[&[type=file]]:w-0",
  "yk-input-group-control-file-offset file:inline-flex file:h-full file:items-center enabled:file:cursor-pointer disabled:file:cursor-not-allowed yk-input-group-control-file",
  "yk-input-group-control-file-sizes",
  "[:not(:has(:focus-visible:not(button))):hover>&:enabled:not([aria-invalid=true])]:file:border-soft-ring-hover",
]

export interface InputGroupInputProps extends Omit<BaseInput.Props, "className"> {
  className?: string
}

/** The native input. It has no surface of its own: the group draws it. */
function InputGroupInput({ className, ...props }: InputGroupInputProps) {
  // The text beside the field, start then end, before the Field's description and
  // error (Base UI adds those after an aria-describedby passed in).
  const texts = React.useContext(AddonTexts)?.texts ?? []
  const describedBy = [
    props["aria-describedby"],
    ...texts.filter((text) => text.align === "inline-start").map((text) => text.id),
    ...texts.filter((text) => text.align === "inline-end").map((text) => text.id),
  ]
    .filter(Boolean)
    .join(" ")
  return (
    <BaseInput
      data-slot="input-group-control"
      className={cn(inputGroupControlClasses, className)}
      {...props}
      {...(describedBy && { "aria-describedby": describedBy })}
    />
  )
}

/** Whether an addon holds words a reader should hear with the field: visible text, nothing to press or pick. */
function readsAsText(addon: HTMLElement) {
  if (addon.querySelector("button, input, select, textarea, a[href], [tabindex]")) return false
  const walker = document.createTreeWalker(addon, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.textContent?.trim() && !node.parentElement?.closest("[aria-hidden=true]")) return true
  }
  return false
}

export interface InputGroupAddonProps extends React.ComponentProps<"div"> {
  /** Which side of the text it sits on. The DOM order does not matter. */
  align?: "inline-start" | "inline-end"
}

/** Icons, text or buttons beside the text. Icons are 16px and muted. */
function InputGroupAddon({ className, align = "inline-start", id: idProp, ref: refProp, ...props }: InputGroupAddonProps) {
  const generatedId = React.useId()
  const id = idProp ?? generatedId
  const ref = React.useRef<HTMLDivElement | null>(null)
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      ref.current = node
      if (typeof refProp === "function") refProp(node)
      else if (refProp) refProp.current = node
    },
    [refProp],
  )
  const setText = React.useContext(AddonTexts)?.setText
  // Measured after each render, so text that comes or goes (a unit that changes, a
  // button that replaces it) updates the field's description.
  React.useLayoutEffect(() => {
    if (ref.current) setText?.({ id, align }, readsAsText(ref.current))
  })
  React.useEffect(() => () => setText?.({ id, align }, false), [setText, id, align])
  return (
    <div
      ref={mergedRef}
      id={id}
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        "flex shrink-0 items-center yk-input-group-addon",
        "[&>svg]:pointer-events-none yk-input-group-addon-icon",
        align === "inline-start" ? "order-first" : "order-last",
        className,
      )}
      {...props}
    />
  )
}

/** A prefix, suffix or unit inside the field, e.g. "https://", "USD", "kg". */
function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex items-center yk-input-group-addon-text",
        className,
      )}
      {...props}
    />
  )
}

// An icon button inside a field. It never fills: hover and press only make the icon
// solid. 20px, 4px in from icon-xs on every side; the margin keeps its 28px
// footprint, so the glyph stays put. The hit area reaches 24px (WCAG 2.5.8) through
// ::after. The glyph rests on --input-action, as faint as an icon may be (3:1), and
// turns --foreground on hover, press and focus.
const inputGroupButtonClasses = [
  "yk-input-group-button",
  // The field carries invalid (its red ring and outline); a button inside it that
  // takes aria-invalid from a Field (a combobox's chevron) draws no ring of its own.
  "aria-invalid:inset-ring-0",
  "yk-input-group-button-inset relative after:absolute after:-inset-0.5",
  "yk-input-group-button-text",
]

export type InputGroupButtonProps = Omit<ButtonProps, "size" | "variant">

/** A ghost icon Button sized for a field. Needs an aria-label. */
function InputGroupButton({ className, onMouseDown, ...props }: InputGroupButtonProps) {
  return (
    <Button
      data-slot="input-group-button"
      variant="ghost"
      size="icon-xs"
      className={cn(inputGroupButtonClasses, className)}
      // A click keeps focus in the field, so the caret and the outline stay put
      // (toggle a password, copy, clear). Tab still reaches the button.
      onMouseDown={(event) => {
        onMouseDown?.(event)
        if (!event.defaultPrevented) event.preventDefault()
      }}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  inputGroupVariants,
}
