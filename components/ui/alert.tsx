"use client"

import * as React from "react"
import { useRender } from "@base-ui/react/use-render"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

// A message that sits in the page where it applies and stays until its reason is
// gone or someone closes it. shadcn's parts and names (Alert, AlertTitle,
// AlertDescription, AlertAction); the tones, the default icons, the subtle
// emphasis, AlertClose and the stacked layout are ours.

type AlertTone = "neutral" | "info" | "success" | "warning" | "destructive"

type AlertEmphasis = "plain" | "subtle"

// Each tone names one colour, --alert-tint: its subtle text (--x-subtle-foreground),
// the token Toast's icons and Badge's outline use for a status colour on a neutral
// surface. Plain writes its icon and text in it; subtle mixes the buttons' fills from it.
const tintClasses: Record<AlertTone, string> = {
  neutral: "[--alert-tint:var(--color-foreground)]",
  info: "[--alert-tint:var(--color-info-subtle-foreground)]",
  success: "[--alert-tint:var(--color-success-subtle-foreground)]",
  warning: "[--alert-tint:var(--color-warning-subtle-foreground)]",
  destructive: "[--alert-tint:var(--color-destructive-subtle-foreground)]",
}

// Plain, the default: a card with the hairline. The icon and the text are in the
// tone's colour (shadcn colours its destructive alert's text the same way); the
// neutral tone's tint is the foreground. Every Button on it is as anywhere else.
const plainClasses = "bg-card text-(color:--alert-tint) ring-1 ring-hairline [--avatar-cutout:var(--color-card)]"

// Subtle: the whole alert takes the tone's subtle pair, the tokens Badge's subtle
// emphasis uses: its light fill under its dark text. The edge is that text colour
// at 14% (16% dark) as an inset ring, so it is drawn on the fill and reads as a
// darker step of the same colour; an outer ring mixed with the page and looked
// gray. Neutral is the muted fill with the hairline. Each sets --avatar-cutout,
// as every surface with its own fill does.
const subtleClasses: Record<AlertTone, string> = {
  neutral: "bg-muted text-foreground inset-ring inset-ring-hairline [--avatar-cutout:var(--color-muted)]",
  info: "bg-info-subtle text-info-subtle-foreground inset-ring inset-ring-current/14 dark:inset-ring-current/16 [--avatar-cutout:var(--color-info-subtle)]",
  success:
    "bg-success-subtle text-success-subtle-foreground inset-ring inset-ring-current/14 dark:inset-ring-current/16 [--avatar-cutout:var(--color-success-subtle)]",
  warning:
    "bg-warning-subtle text-warning-subtle-foreground inset-ring inset-ring-current/14 dark:inset-ring-current/16 [--avatar-cutout:var(--color-warning-subtle)]",
  destructive:
    "bg-destructive-subtle text-destructive-subtle-foreground inset-ring inset-ring-current/14 dark:inset-ring-current/16 [--avatar-cutout:var(--color-destructive-subtle)]",
}

// On a tint the neutral Buttons do not sit well: a gray or a near-black block on a
// colour. So a subtle alert gives the buttons inside it its own colour. This is a
// look that exists only here, on purpose.
// - A secondary Button, the main action: its gray fill becomes the tone's text
//   colour at 14% over the tint (20% hovered, 26% pressed), a darker step of the
//   alert. Its label stays the neutral one; the tone's text on that fill, faded at
//   rest as every Button label is, fell to 3.5:1.
// - A ghost Button and the ×: the hover and press fill (--accent, a gray, and
//   invisible on the neutral fill) becomes the tone's text colour at 10% and 16%,
//   the same hue as the alert and a step lighter than the secondary's fill. The
//   label's own near-black at 10% was tried first and looked muddy on a colour.
// Set on AlertAction and AlertClose only, never on the whole alert, so a badge, a
// toggle or a field in the text keeps its own colours.
const subtleButtonClasses = [
  "[&>[data-slot=alert-action]]:[--secondary:color-mix(in_oklab,var(--alert-tint)_14%,transparent)]",
  "[&>[data-slot=alert-action]]:[--secondary-hover:color-mix(in_oklab,var(--alert-tint)_20%,transparent)]",
  "[&>[data-slot=alert-action]]:[--secondary-active:color-mix(in_oklab,var(--alert-tint)_26%,transparent)]",
  "[&>[data-slot=alert-action]]:[--accent:color-mix(in_oklab,var(--alert-tint)_10%,transparent)]",
  "[&>[data-slot=alert-action]]:[--accent-active:color-mix(in_oklab,var(--alert-tint)_16%,transparent)]",
  "[&>[data-slot=alert-close]]:[--accent:color-mix(in_oklab,var(--alert-tint)_10%,transparent)]",
  "[&>[data-slot=alert-close]]:[--accent-active:color-mix(in_oklab,var(--alert-tint)_16%,transparent)]",
]

// shadcn's variant names, for code pasted from it. `tone`, when given, wins.
const shadcnVariants = { default: "neutral", destructive: "destructive" } as const

// The status glyphs: inline, 16 on a 16 viewBox, stroke 1.5, the same shapes as
// Toast's (tests/status-icons.test.tsx keeps the copies alike). Neutral and info share the circled "i"; the tint tells them apart.
function ToneGlyph({ tone }: { tone: AlertTone }) {
  const glyph = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.25,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: "size-4 shrink-0",
  } as const
  if (tone === "success") {
    return (
      <svg {...glyph}>
        <circle cx="12" cy="12" r="10" />
        <path d="m16 9-5.5 5.5L8 12" />
      </svg>
    )
  }
  if (tone === "warning") {
    return (
      <svg {...glyph}>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
    )
  }
  if (tone === "destructive") {
    return (
      <svg {...glyph}>
        <circle cx="12" cy="12" r="10" />
        <line x1="12" x2="12" y1="8" y2="12" />
        <line x1="12" x2="12.01" y1="16" y2="16" />
      </svg>
    )
  }
  return (
    <svg {...glyph}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  )
}

const AlertContext = React.createContext<{ close: () => void } | null>(null)

// When the × closes the alert it takes the focused button with it, and the
// browser drops focus to the top of the page: a keyboard or screen reader user
// is thrown back to the start. So focus goes to the alert's neighbour: the next
// thing that can take focus after it, or the one before it when it is last.
// tabindex="-1" is left out on every kind: roving groups (Tabs, Radio, Toolbar)
// mark their inactive items that way, and focus belongs on the group's one stop.
const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type=hidden])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]",
]
  .map((selector) => `${selector}:not([tabindex='-1'])`)
  .join(", ")

// The part of the page the alert belongs to: the dialog it is in, or the main
// content. Focus never leaves it, so it does not jump into something that only
// happens to come later in the document, such as an open toast's buttons at the
// end of the body. With neither, the whole page.
const boundarySelector = "dialog, [role=dialog], [role=alertdialog], main, [role=main]"

// Hidden by a class (display:none, visibility:hidden) or inside a closed
// <details>: not a place for focus. checkVisibility() is in every current browser;
// where it is missing (jsdom in tests) everything counts as visible.
function isVisible(element: HTMLElement) {
  return typeof element.checkVisibility === "function" ? element.checkVisibility({ visibilityProperty: true }) : true
}

function canTakeFocus(element: HTMLElement, root: HTMLElement) {
  return !root.contains(element) && !element.closest("[inert], [hidden]") && isVisible(element)
}

// The nearest element after the alert, else the nearest before it. Checked one
// by one from the alert outward and stopped at the first that fits, so a long
// page is not measured element by element (checkVisibility asks for layout).
function findNeighbour(root: HTMLElement) {
  const boundary = root.parentElement?.closest<HTMLElement>(boundarySelector) ?? root.ownerDocument.body
  const all = Array.from(boundary.querySelectorAll<HTMLElement>(focusableSelector))
  let firstAfter = all.findIndex((element) => root.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
  if (firstAfter === -1) firstAfter = all.length
  for (let index = firstAfter; index < all.length; index++) {
    if (canTakeFocus(all[index], root)) return all[index]
  }
  for (let index = firstAfter - 1; index >= 0; index--) {
    if (canTakeFocus(all[index], root)) return all[index]
  }
  return null
}

// 1: what a screen reader hears before the alert's text, since the icon is
// hidden from it and the colour cannot reach it. Neutral says nothing extra.
const defaultToneLabels: Record<AlertTone, string | undefined> = {
  neutral: undefined,
  info: "Info",
  success: "Success",
  warning: "Warning",
  destructive: "Error",
}

export interface AlertProps extends React.ComponentProps<"div"> {
  /** The status: its colour and default icon. `neutral` by default. */
  tone?: AlertTone
  /**
   * `plain` (default): a neutral card, the icon and the text in the tone's colour.
   * `subtle`: the whole alert tinted, for a message that has to be seen from afar.
   */
  emphasis?: AlertEmphasis
  /** shadcn's API, for code pasted from it. Prefer `tone`. */
  variant?: keyof typeof shadcnVariants
  /**
   * Where AlertAction sits. `auto` (default): at the end of the text, and under it
   * when the alert itself is narrower than 384px. `inline` always at the end,
   * `stacked` always under it.
   */
  layout?: "auto" | "inline" | "stacked"
  /**
   * The word a screen reader hears first: "Info", "Success", "Warning" or
   * "Error" by tone, none for neutral. Pass a translation, or `false` for none
   * (when the title already says it).
   */
  toneLabel?: string | false
  /** Replaces the tone's icon; `false` leaves it out. An svg passed as a child (shadcn's way) also replaces it. */
  icon?: React.ReactNode | false
  /** Whether it shows. Controlled; leave it out and AlertClose hides the alert by itself. */
  open?: boolean
  defaultOpen?: boolean
  /** Called when AlertClose is pressed. */
  onOpenChange?: (open: boolean) => void
  /**
   * Where focus goes when AlertClose closes the alert. By default the next
   * element after the alert that can take focus, or the one before it.
   */
  finalFocus?: React.RefObject<HTMLElement | null>
}

/**
 * A message in the page. `warning` and `destructive` are `role="alert"` (read at
 * once when they appear), the other tones `role="status"` (read when the screen
 * reader is idle); pass `role` to change it.
 */
function Alert({
  className,
  tone,
  variant,
  emphasis = "plain",
  layout = "auto",
  toneLabel,
  icon,
  open,
  defaultOpen = true,
  onOpenChange,
  finalFocus,
  role,
  children,
  ...props
}: AlertProps) {
  const resolvedTone: AlertTone = tone ?? (variant ? shadcnVariants[variant] : "neutral")
  const spokenTone = toneLabel === false ? undefined : (toneLabel ?? defaultToneLabels[resolvedTone])
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const isOpen = open ?? internalOpen
  const rootRef = React.useRef<HTMLDivElement>(null)
  const focusAfterClose = React.useRef<HTMLElement | null>(null)
  // No useMemo: the only reader is AlertClose, and the React Compiler memoizes
  // this itself (a hand-written useMemo here could not be kept, as it reads refs).
  const context = {
    close: () => {
      // Only when focus is inside the alert (the × was pressed with it): a close
      // from elsewhere leaves focus where it is. Found now, while the alert is
      // still in the page; used once it is gone.
      const root = rootRef.current
      focusAfterClose.current =
        root && root.contains(root.ownerDocument.activeElement) ? (finalFocus?.current ?? findNeighbour(root)) : null
      setInternalOpen(false)
      onOpenChange?.(false)
    },
  }

  React.useEffect(() => {
    // Still open: the page may close it a render later (a transition, after an
    // await), so the target is kept until it does. It is only used while focus
    // has fallen to the body, so a page that kept the alert open loses nothing.
    const target = focusAfterClose.current
    if (!target || isOpen) return
    focusAfterClose.current = null
    // Closed: focus the neighbour, unless the page has already put focus
    // somewhere itself.
    if (!target.isConnected) return
    const active = target.ownerDocument.activeElement
    if (!active || active === target.ownerDocument.body) target.focus()
  })

  if (!isOpen) return null

  return (
    <AlertContext.Provider value={context}>
      <div
        ref={rootRef}
        data-slot="alert"
        data-tone={resolvedTone}
        data-emphasis={emphasis}
        data-layout={layout}
        role={role ?? (resolvedTone === "warning" || resolvedTone === "destructive" ? "alert" : "status")}
        className={cn(
          // One grid: icon · text · action · close. The columns are auto and the
          // gaps are margins on the parts, so a part that is not there leaves no
          // empty gap behind (a grid gap stays between empty tracks).
          "group/alert relative grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto_auto] items-start",
          // 3: with layout auto the alert is a size container, so its parts follow
          // its own width, not the screen's: a narrow column in a wide page stacks
          // too. A size container takes no width from its content, which is why it
          // is only on auto: a w-fit alert takes inline or stacked.
          "data-[layout=auto]:@container/alert",
          // Rounded 8, as the fields it sits among; 12 above and below, 16 at the
          // sides. A button at the end sits 12 from the edge on every side, so the
          // end is 12 when there is one. The × is 32 with a 16 glyph and shows its
          // fill under the pointer, so alone in the corner it sits 6 from the end,
          // the same 6 it has above it: an even corner, and the glyph 14 in.
          "rounded-lg px-4 py-3 has-[>[data-slot=alert-action]]:not-has-[>[data-slot=alert-close]]:pe-3 has-[>[data-slot=alert-close]]:pe-1.5",
          "font-sans text-body-sm wrap-break-word",
          tintClasses[resolvedTone],
          emphasis === "subtle" ? [subtleClasses[resolvedTone], subtleButtonClasses] : plainClasses,
          // An svg passed as a child (shadcn's way) takes the icon's place and size,
          // and our own icon steps aside.
          "[&>svg]:col-start-1 [&>svg]:row-start-1 [&>svg]:me-3 [&>svg]:mt-0.5 [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4 [&>svg:not([class*='size-'])]:[stroke-width:2.25]",
          "has-[>svg]:[&>[data-slot=alert-icon]]:hidden",
          // Forced colors drop the fill and the ring (a box-shadow): a system-colour
          // border gives the alert back its edge.
          "forced-colors:border forced-colors:border-[CanvasText]",
          className,
        )}
        {...props}
      >
        {spokenTone ? (
          // Before the title in reading order, so it is heard as "Error: Payment
          // failed". Text, not a name on the icon: text in a live region is read
          // more reliably when the alert appears.
          <span data-slot="alert-tone-label" className="sr-only">
            {spokenTone}:{" "}
          </span>
        ) : null}
        {icon === false ? null : (
          <span
            data-slot="alert-icon"
            aria-hidden="true"
            // An icon library's 24px default comes down to 16; one that sets its own size-* keeps it.
            className="col-start-1 row-start-1 me-3 flex h-5 items-center [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4 [&>svg:not([class*='size-'])]:[stroke-width:2.25]"
          >
            {icon ?? <ToneGlyph tone={resolvedTone} />}
          </span>
        )}
        {children}
      </div>
    </AlertContext.Provider>
  )
}

// Links in the text keep the text's colour and are underlined, so colour is never
// their only sign; Button's focus outline. Under the pointer the underline gets
// thicker: Dialog's links turn --foreground there, which on a coloured alert would
// swap the tone for black, so the colour stays and the line answers instead.
const linkClasses =
  "[&_a]:rounded-xs [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:decoration-2 [&_a]:outline-none [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-solid [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-ring"

/** The alert's one line, or its heading. A div; `render` makes it a heading of the page's level. */
function AlertTitle({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    render,
    props: {
      ...props,
      "data-slot": "alert-title",
      className: cn("col-start-2 min-w-0 font-medium", linkClasses, className),
    },
  })
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        // 2 under a title. It keeps the tone's colour, where a fade would drop under
        // 4.5:1; only the neutral tone has the muted text.
        "col-start-2 min-w-0 text-pretty [[data-slot=alert-title]~&]:mt-0.5 group-data-[tone=neutral]/alert:text-muted-foreground",
        // A list of points (several errors) and paragraphs.
        "[&_ul]:list-disc [&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5 [&_li]:mt-0.5 [&_p:not(:first-child)]:mt-1",
        linkClasses,
        className,
      )}
      {...props}
    />
  )
}

/**
 * The alert's buttons. At the end of the text, centred on it; with
 * `layout="stacked"` on the Alert, under the text. Buttons are `size="sm"`: on a
 * plain alert an outline one for the main action, on a subtle one a secondary
 * one, which takes the alert's colour there; a ghost one for the second action.
 */
function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn(
        "flex shrink-0 items-center gap-2",
        // Inline: its own column, over every row, centred beside the text.
        "group-data-[layout=inline]/alert:col-start-3 group-data-[layout=inline]/alert:row-start-1 group-data-[layout=inline]/alert:row-end-3 group-data-[layout=inline]/alert:ms-3 group-data-[layout=inline]/alert:self-center",
        // Stacked: under the text, in its column; a row of buttons wraps.
        "group-data-[layout=stacked]/alert:col-start-2 group-data-[layout=stacked]/alert:mt-2.5 group-data-[layout=stacked]/alert:flex-wrap",
        // Auto: stacked while the alert is under 384px (@sm), inline from there.
        // Written out in full: Tailwind only builds classes it finds as text.
        "group-data-[layout=auto]/alert:col-start-2 group-data-[layout=auto]/alert:mt-2.5 group-data-[layout=auto]/alert:flex-wrap",
        "group-data-[layout=auto]/alert:@sm/alert:col-start-3 group-data-[layout=auto]/alert:@sm/alert:row-start-1 group-data-[layout=auto]/alert:@sm/alert:row-end-3 group-data-[layout=auto]/alert:@sm/alert:ms-3 group-data-[layout=auto]/alert:@sm/alert:mt-0 group-data-[layout=auto]/alert:@sm/alert:self-center group-data-[layout=auto]/alert:@sm/alert:flex-nowrap",
        className,
      )}
      {...props}
    />
  )
}

/**
 * The × that closes the alert: our ghost icon button, named
 * "Close" (`aria-label` translates it). It hides the alert and hands focus to
 * the alert's neighbour (`finalFocus` on the Alert names another place);
 * `onOpenChange` on the Alert hears it.
 */
function AlertClose({
  className,
  onClick,
  children,
  "aria-label": ariaLabel,
  ...props
}: React.ComponentProps<typeof Button>) {
  const context = React.useContext(AlertContext)
  // The × alone needs a name. With children of its own (a word, say "Dismiss")
  // they are the name: a default "Close" over visible text would break WCAG 2.5.3,
  // where the name has to contain what is shown.
  const label = ariaLabel ?? (children == null ? "Close" : undefined)
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      data-slot="alert-close"
      {...(label ? { "aria-label": label } : {})}
      className={cn(
        // The last column, on the title's line: 32 high beside a 20 line, so it is
        // pulled 6 into the padding and a one-line alert stays 44 high.
        // On a tint it takes the alert's colour; on a plain alert it is the ghost Button as it is.
        "col-start-4 row-start-1 -my-1.5 ms-3 shrink-0 group-data-[emphasis=subtle]/alert:text-inherit!",
        // Beside an inline button it is 4 after it and centred on the text as the
        // button is, so the two stand on one line. Left in the corner it sat 11
        // higher than the button, which showed in the hover fill.
        // Read from the alert (:has), not from a sibling before it, so it holds
        // whichever of the two is written first.
        // There it is 12 from the end, as the button would be: 6 of padding plus 6.
        "group-[[data-layout=inline]:has(>[data-slot=alert-action])]/alert:ms-1 group-[[data-layout=inline]:has(>[data-slot=alert-action])]/alert:me-1.5 group-[[data-layout=inline]:has(>[data-slot=alert-action])]/alert:row-end-3 group-[[data-layout=inline]:has(>[data-slot=alert-action])]/alert:my-0 group-[[data-layout=inline]:has(>[data-slot=alert-action])]/alert:self-center",
        // The same for auto, from 384px; under it the buttons are stacked and the ×
        // stays in the corner.
        "group-[[data-layout=auto]:has(>[data-slot=alert-action])]/alert:@sm/alert:ms-1 group-[[data-layout=auto]:has(>[data-slot=alert-action])]/alert:@sm/alert:me-1.5 group-[[data-layout=auto]:has(>[data-slot=alert-action])]/alert:@sm/alert:row-end-3 group-[[data-layout=auto]:has(>[data-slot=alert-action])]/alert:@sm/alert:my-0 group-[[data-layout=auto]:has(>[data-slot=alert-action])]/alert:@sm/alert:self-center",
        className,
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) context?.close()
      }}
      {...props}
    >
      {children ?? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      )}
    </Button>
  )
}

export { Alert, AlertAction, AlertClose, AlertDescription, AlertTitle }
