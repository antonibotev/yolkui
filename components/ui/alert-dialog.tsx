"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

// Asks before something that cannot be undone. shadcn's parts and names on Base UI
// AlertDialog (role="alertdialog"). It is Dialog without the ×: the choice must be
// a button. A click on the backdrop never closes it (Base UI); Escape does, as
// Cancel.
// The surface is Dialog's, copied so this file installs alone;
// tests/alert-dialog.test.tsx compares the two.

function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

// Development only: a dialog with no name is announced as just "dialog". Base UI
// does not warn (Radix does), so we check once it has opened: an aria-label, or an
// aria-labelledby that points at text (DialogTitle, className="sr-only" if hidden).
// A child of the popup, so it mounts each time the popup opens; it finds the popup
// by an id. Copied into dialog.tsx and alert-dialog.tsx, so each installs alone.
function NameWarning({ part, id }: { part: string; id: string }) {
  React.useEffect(() => {
    // A frame later: Base UI wires the title's id after it mounts.
    const frame = requestAnimationFrame(() => {
      const node = document.querySelector(`[data-alert-dialog="${id}"]`)
      if (!node) return
      const ids = node.getAttribute("aria-labelledby")?.split(/\s+/) ?? []
      const named =
        !!node.getAttribute("aria-label")?.trim() || ids.some((i) => document.getElementById(i)?.textContent?.trim())
      if (!named) {
        console.warn(
          `${part}: give it a ${part.replace("Content", "Title")}, so a screen reader can say what it is (className="sr-only" to hide it).`,
        )
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [part, id])
  return null
}

// Work in progress: an action whose onClick returned a promise. While it runs
// Escape does not close the alert (a slip would leave the request with nothing on
// screen); Cancel still does, so a request that hangs never locks anyone in. When
// the work ends the alert closes itself.
type Pending = {
  pending: boolean
  /** Starts the wait; returns how to end it: close the alert, or keep it open. */
  start: () => (close: boolean) => void
}
const PendingContext = React.createContext<Pending>({ pending: false, start: () => () => {} })

function AlertDialog<Payload>({
  onOpenChange,
  onOpenChangeComplete,
  actionsRef,
  ...props
}: AlertDialogPrimitive.Root.Props<Payload>) {
  const [pending, setPending] = React.useState(false)
  // Read in onOpenChange, which may run before the state has rendered.
  const pendingRef = React.useRef(false)
  // Each opening is its own wait: work started in an alert its owner then closed
  // (open={false}) must not lock, or close, the next one.
  const opening = React.useRef(0)
  const ownActions = React.useRef<AlertDialogPrimitive.Root.Actions | null>(null)
  const actions = actionsRef ?? ownActions
  // Stable, so an effect can depend on it.
  const start = React.useCallback(() => {
    const mine = opening.current
    pendingRef.current = true
    setPending(true)
    return (close: boolean) => {
      if (mine !== opening.current) return
      pendingRef.current = false
      setPending(false)
      if (close) actions.current?.close()
    }
  }, [actions])
  const value = React.useMemo<Pending>(() => ({ pending, start }), [pending, start])
  return (
    <PendingContext.Provider value={value}>
      <AlertDialogPrimitive.Root
        data-slot="alert-dialog"
        actionsRef={actions}
        onOpenChange={(open, details) => {
          // While an action works, only a button closes it (Cancel, or the owner's
          // own close()): not Escape, the back gesture or anything by accident.
          const deliberate = details.reason === "close-press" || details.reason === "imperative-action"
          if (!open && pendingRef.current && !deliberate) {
            details.cancel()
            return
          }
          onOpenChange?.(open, details)
        }}
        onOpenChangeComplete={(open) => {
          if (!open) {
            opening.current += 1
            pendingRef.current = false
            setPending(false)
          }
          onOpenChangeComplete?.(open)
        }}
        {...props}
      />
    </PendingContext.Provider>
  )
}

/**
 * Links triggers anywhere on the page to one alert (Base UI's handle): pass it to
 * AlertDialog and to each AlertDialogTrigger as `handle`, with a `payload` per trigger.
 */
const createAlertDialogHandle = AlertDialogPrimitive.createHandle

function AlertDialogTrigger<Payload>(props: AlertDialogPrimitive.Trigger.Props<Payload>) {
  const slot = props.render ? {} : { "data-slot": "alert-dialog-trigger" }
  return <AlertDialogPrimitive.Trigger {...slot} {...props} />
}

function AlertDialogPortal(props: AlertDialogPrimitive.Portal.Props) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
}

function AlertDialogOverlay({ className, ...props }: AlertDialogPrimitive.Backdrop.Props) {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-overlay"
      className={mergeClassName(
        cn(
          "fixed inset-0 z-50 bg-black/20 dark:bg-black/70",
          "transition-opacity duration-150 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
        ),
        className,
      )}
      {...props}
    />
  )
}

// Dialog's popup, copied (see dialog.tsx for the reasons behind each line).
const popupClassName = cn(
  "fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-[calc(50%-1.25rem*var(--nested-dialogs,0))]",
  "flex w-[calc(100%-2rem)] flex-col gap-4 sm:max-w-md",
  "max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain",
  "rounded-2xl bg-popover p-6 font-sans text-body-sm text-popover-foreground",
  "shadow-(--dialog-shadow) ring-1 ring-hairline",
  "[--avatar-cutout:var(--color-popover)]",
  "wrap-break-word",
  "scale-[calc(1-0.1*var(--nested-dialogs,0))]",
  "transition-[opacity,scale,translate,filter] duration-150 ease-out motion-reduce:transition-[opacity,filter]",
  "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
  "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
  "data-nested-dialog-open:brightness-95 dark:data-nested-dialog-open:brightness-75",
  "outline-none forced-colors:border forced-colors:border-[CanvasText]",
)

type AlertDialogSize = "default" | "sm"
type AlertDialogLayout = "start" | "center"

// Two axes, never mixed: layout decides the
// text and the buttons, size only the width, as Chakra's, Mantine's, Atlassian's
// and Carbon's size. They reach the parts through context, so a part never styles
// itself from an ancestor's attribute (Card's lesson with nested sizes).
const LayoutContext = React.createContext<AlertDialogLayout>("start")

// 448 at the start, as Dialog; 384 centred (shadcn's alert width: centred lines
// across 448 read as a wide slab); 320 at sm, either layout.
const widths = {
  start: { default: "", sm: "max-w-xs sm:max-w-xs" },
  center: { default: "sm:max-w-sm", sm: "max-w-xs sm:max-w-xs" },
} as const

type AlertDialogContentProps = AlertDialogPrimitive.Popup.Props & {
  /**
   * "start" (default): text at the start, buttons at the end, stacked on a phone, as
   * Dialog. "center": text centred in balanced lines, the buttons share the row at
   * every width (macOS and iOS alerts).
   */
  layout?: AlertDialogLayout
  /** The width only: "default" (448, or 384 centred) or "sm" (320). shadcn's sm also centres, so sm without a layout centres. */
  size?: AlertDialogSize
}

/**
 * The alert with its backdrop, in a portal. Focus starts on AlertDialogCancel,
 * wherever it sits (the WAI-ARIA APG's least destructive button, and Radix's rule;
 * Base UI takes the first button): Enter on a freshly opened alert never deletes
 * anything. With no Cancel, or with your own initialFocus, Base UI's rule applies.
 */
function AlertDialogContent({ className, size = "default", layout, children, ...props }: AlertDialogContentProps) {
  const resolved: AlertDialogLayout = layout ?? (size === "sm" ? "center" : "start")
  const id = React.useId()
  return (
    <LayoutContext.Provider value={resolved}>
      <AlertDialogPortal>
        <AlertDialogOverlay />
        <AlertDialogPrimitive.Popup
          data-slot="alert-dialog-content"
          data-size={size}
          data-layout={resolved}
          className={mergeClassName(cn(popupClassName, widths[resolved][size]), className)}
          data-alert-dialog={id}
          initialFocus={(openType) => {
            const popup = document.querySelector<HTMLElement>(`[data-alert-dialog="${id}"]`)
            // Opened by touch, the popup itself, as Base UI's own default: a passed
            // initialFocus replaces that rule, and true would focus the first button.
            if (openType === "touch") return popup
            return popup?.querySelector<HTMLElement>("[data-slot=alert-dialog-cancel]") ?? true
          }}
          {...props}
        >
          {children}
          {process.env.NODE_ENV !== "production" ? <NameWarning part="AlertDialogContent" id={id} /> : null}
        </AlertDialogPrimitive.Popup>
      </AlertDialogPortal>
    </LayoutContext.Provider>
  )
}

/** Title and description (and a tile above them), aligned by the layout. */
function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  const layout = React.useContext(LayoutContext)
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "flex flex-col gap-1",
        // Centred text wraps balanced (text-wrap inherits), never a long line and a stub.
        layout === "center"
          ? "items-center text-center text-balance"
          : // At the start a tile sits beside the title and description (shadcn's
            // layout), 16 from the text, at every width.
            "has-[>[data-slot=alert-dialog-media]]:grid has-[>[data-slot=alert-dialog-media]]:grid-cols-[auto_minmax(0,1fr)] has-[>[data-slot=alert-dialog-media]]:gap-x-4",
        className,
      )}
      {...props}
    />
  )
}

// Badge's subtle tones, copied so this file installs alone: the same tokens and
// the same ring (the tone's text at 7%, 10% on dark), so a tile beside a Badge or
// an Avatar fallback reads as one family.
const mediaTones = {
  neutral: "bg-secondary text-secondary-foreground [--media-ring:var(--color-secondary-foreground)]",
  brand: "bg-brand-subtle text-brand-subtle-foreground [--media-ring:var(--color-brand-subtle-foreground)]",
  accent: "bg-accent-subtle text-accent-subtle-foreground [--media-ring:var(--color-accent-subtle-foreground)]",
  success: "bg-success-subtle text-success-subtle-foreground [--media-ring:var(--color-success-subtle-foreground)]",
  info: "bg-info-subtle text-info-subtle-foreground [--media-ring:var(--color-info-subtle-foreground)]",
  warning: "bg-warning-subtle text-warning-subtle-foreground [--media-ring:var(--color-warning-subtle-foreground)]",
  destructive:
    "bg-destructive-subtle text-destructive-subtle-foreground [--media-ring:var(--color-destructive-subtle-foreground)]",
} as const

type AlertDialogMediaProps = React.ComponentProps<"div"> & {
  /** Badge's tones: the tile is the subtle Badge of that tone. Match the action ("destructive" for a delete). */
  tone?: keyof typeof mediaTones
}

/**
 * An icon (shadcn's part, our rules). Centred it sits above the title; at the start
 * beside the title and description, as shadcn's. It changes nothing else. A 40
 * square, radius 8 as the controls, a 16px glyph as every icon of ours, 16 from the
 * text. Colours are Badge's subtle tones (`tone`, neutral by default). Decorative:
 * the title says what the alert is about.
 */
function AlertDialogMedia({ className, tone = "neutral", ...props }: AlertDialogMediaProps) {
  const centred = React.useContext(LayoutContext) === "center"
  return (
    <div
      data-slot="alert-dialog-media"
      data-tone={tone}
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-clip rounded-lg",
        // Centred: above the title, 16 from it (gap-1 + 12). At the start: beside the
        // title and description, spanning both rows.
        centred ? "mb-3" : "row-span-2",
        "inset-ring inset-ring-(color:--media-ring)/7 dark:inset-ring-(color:--media-ring)/10",
        mediaTones[tone],
        "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
        "forced-colors:border forced-colors:border-[CanvasText]",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Dialog's footer at the start layout: at the end, Cancel first, 16 apart; stacked on
 * a phone, the action on top. Centred: the buttons share the row equally, and stack
 * (the action on top) only when their labels do not fit side by side.
 */
function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  const layout = React.useContext(LayoutContext)
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        layout === "center"
          ? cn(
              // Equal shares of one row while both labels fit (each grows from the same
              // 48px basis, never below its label; a basis under padding + border, 34,
              // left the outline button 2px wider); when they do not, they wrap, the action on
              // top (wrap-reverse), as the start layout stacks on a phone. Measured
              // A long label at 320 ran 7px out of a fixed 2-column grid.
              "flex flex-wrap-reverse gap-x-4 gap-y-2",
              "*:min-w-fit *:grow *:basis-12",
            )
          : "flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-4",
        className,
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({ className, ...props }: AlertDialogPrimitive.Title.Props) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={mergeClassName("text-h6 font-semibold text-popover-foreground", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({ className, ...props }: AlertDialogPrimitive.Description.Props) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={mergeClassName("text-body-sm text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground", className)}
      {...props}
    />
  )
}

type AlertDialogButtonProps = Omit<AlertDialogPrimitive.Close.Props, "render"> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">

type AlertDialogActionProps = Omit<AlertDialogButtonProps, "onClick"> & {
  /**
   * Runs, then the alert closes. Return a promise (an async function) and the alert
   * waits for it: the button loads, Escape is off (Cancel still leaves), and it
   * closes when the promise resolves. It stays open if the promise rejects or resolves to
   * `false`, so an error can show inside it.
   */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
  /**
   * For work your code tracks itself (a data library's isPending, a transition):
   * pass it here, as Button's loading. The action then loads while it is true and
   * never closes the alert by itself; close it from your code when the work
   * succeeds. The pattern of Radix, MUI, Chakra and React Aria.
   */
  loading?: boolean
  /** Announced to screen readers when the work starts (Button's loadingText). "Working" by default. */
  loadingText?: string
}

function isPromise(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | null)?.then === "function"
}

/**
 * The action: a Button that closes the alert after its onClick runs, as Base UI's
 * Close. An async onClick is waited for (as Ant Design's
 * onOk): closing at once left a delete running with nothing on screen to say so.
 * Name what happens ("Delete project", not "OK"); variant="destructive" when it destroys.
 */
function AlertDialogAction({
  variant = "default",
  size,
  onClick,
  loading,
  loadingText = "Working",
  disabled,
  ...props
}: AlertDialogActionProps) {
  const { pending, start } = React.useContext(PendingContext)
  const [working, setWorking] = React.useState(false)
  // The app tracks the work: while it runs, the alert is as guarded as while a
  // promise of ours runs (Escape off, Cancel still leaves).
  const managed = loading !== undefined
  React.useEffect(() => {
    if (!loading) return
    const end = start()
    return () => end(false)
  }, [loading, start])
  const busy = working || loading === true
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-action"
      // Another action is working: this one waits.
      disabled={disabled || (pending && !busy)}
      render={<Button variant={variant} size={size} loading={busy} loadingText={loadingText} />}
      onClick={(event) => {
        const result = onClick?.(event)
        if (managed) {
          // The app closes it when its work succeeds.
          event.preventBaseUIHandler()
          return
        }
        if (!isPromise(result)) return
        // Base UI's Close would close now; we close when the work is done.
        event.preventBaseUIHandler()
        const end = start()
        setWorking(true)
        result.then(
          (value) => {
            setWorking(false)
            end(value !== false)
          },
          (error: unknown) => {
            setWorking(false)
            end(false)
            // Not swallowed: it surfaces as any rejected click handler would.
            throw error
          },
        )
      }}
      {...props}
    />
  )
}

/**
 * Closes the alert and does nothing else; an outline Button. Put it first. It works
 * while an action is loading too: the way out of a request that never answers
 * (abort the request in onOpenChange if it should stop).
 */
function AlertDialogCancel({ variant = "outline", size, ...props }: AlertDialogButtonProps) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
  createAlertDialogHandle,
}
export type { AlertDialogActionProps, AlertDialogContentProps, AlertDialogMediaProps }
