"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { useDirection } from "@base-ui/react/direction-provider"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

// A short message at the edge of the screen after something happened, which leaves
// by itself. It never takes focus and never blocks the page. shadcn's parts and
// names on Base UI Toast, so pasted code works. The surface of our menus and
// Dialog, a status icon in its own colour, a close button on every toast, a stack
// that opens under the pointer, at the bottom end of the screen.

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

/** Where the toasts sit. "end" is the right in a left-to-right page. On a phone every position is the full width. */
type ToastPosition = "bottom-end" | "bottom-start" | "bottom-center" | "top-end" | "top-start" | "top-center"

type ToasterSettings = {
  position: ToastPosition
  closeLabel: string
  label: string
  /** How long toasts stay (the Provider's timeout), and how long one with an action stays. */
  timeout: number
  actionTimeout: number
}
const ToasterContext = React.createContext<ToasterSettings>({
  position: "bottom-end",
  closeLabel: "Close",
  label: "Notifications",
  timeout: 5000,
  actionTimeout: 10000,
})

/**
 * The manager behind `<Toaster />`: `toast.add({ title, description })` from
 * anywhere, also outside React. It returns the toast's id for `toast.close(id)`
 * and `toast.update(id, …)`; `toast.promise(promise, { loading, success, error })`
 * follows a piece of work.
 */
const toast = ToastPrimitive.createToastManager()

function ToastProvider(props: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />
}

function ToastPortal(props: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />
}

// 16 from the edges; the full width on a phone, 360 from sm up. Above dialogs
// (z-50), which open later in the DOM. It has no height of its own: the toasts are
// positioned from its edge, so it never covers the page (pointer-events-none).
// On a phone whose page runs under the system's bars (viewport-fit=cover), the
// edge is the safe area when that is more than 16, so a toast never sits under
// the home indicator or a notch.
const bottom = "bottom-[max(1rem,env(safe-area-inset-bottom))]"
const top = "top-[max(1rem,env(safe-area-inset-top))]"
const viewportPosition: Record<ToastPosition, string> = {
  "bottom-end": `${bottom} sm:start-auto sm:end-4`,
  "bottom-start": `${bottom} sm:start-4 sm:end-auto`,
  "bottom-center": `${bottom} sm:mx-auto`,
  "top-end": `${top} sm:start-auto sm:end-4`,
  "top-start": `${top} sm:start-4 sm:end-auto`,
  "top-center": `${top} sm:mx-auto`,
}

function ToastViewport({ className, ...props }: ToastPrimitive.Viewport.Props) {
  const { position, label } = React.useContext(ToasterContext)
  const top = position.startsWith("top")
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      data-position={position}
      // The landmark's name (Base UI's is a fixed "Notifications").
      aria-label={label}
      className={mergeClassName(
        cn(
          "pointer-events-none fixed z-100 outline-none sm:inset-x-4 sm:w-90",
          "inset-x-[max(1rem,env(safe-area-inset-left),env(safe-area-inset-right))]",
          // Toasts grow away from the edge they sit at: -1 is upward.
          top ? "[--toast-dir:1]" : "[--toast-dir:-1]",
          viewportPosition[position],
        ),
        className,
      )}
      {...props}
    />
  )
}

const toastClassName = cn(
  "group/toast pointer-events-auto absolute inset-x-0 z-[calc(1000-var(--toast-index))] select-none",
  "in-data-[position^=bottom]:bottom-0 in-data-[position^=bottom]:origin-bottom in-data-[position^=top]:top-0 in-data-[position^=top]:origin-top",
  // The surface of our menus and Dialog, rounded as Card (12).
  "rounded-xl bg-popover font-sans text-body-sm text-popover-foreground",
  "shadow-(--popover-shadow) ring-1 ring-hairline",
  // A surface with its own fill sets the avatar cutout (Card's rule).
  "[--avatar-cutout:var(--color-popover)]",
  "forced-colors:border forced-colors:border-[CanvasText]",
  // A toast takes focus from F6 or Tab: Button's outline, never a ring.
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
  // The stack (Base UI's): behind the newest, each older toast is 10% smaller and
  // peeks 12px past it, as tall as the newest. Under the pointer or with focus
  // inside, the stack opens into a list, 12 apart.
  "[--gap:0.75rem] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
  "[--height:var(--toast-frontmost-height,var(--toast-height))]",
  "[--offset-y:calc(var(--toast-offset-y)*var(--toast-dir)+var(--toast-index)*var(--gap)*var(--toast-dir)+var(--toast-swipe-movement-y))]",
  "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+var(--toast-dir)*(var(--toast-index)*var(--peek)+var(--shrink)*var(--height))))_scale(var(--scale))]",
  "[transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms] motion-reduce:[transition:opacity_150ms]",
  // Fills the gap to the next toast, so the pointer never falls between two and closes the list.
  "after:absolute after:inset-x-0 after:h-[calc(var(--gap)+1px)] after:content-['']",
  "in-data-[position^=bottom]:after:top-full in-data-[position^=top]:after:bottom-full",
  "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
  // More than the limit (3): the oldest wait, hidden.
  "data-limited:opacity-0",
  // It comes in from the edge it sits at and leaves the same way, or the way it was swiped.
  "data-starting-style:[transform:translateY(calc(var(--toast-dir)*-150%))]",
  "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(calc(var(--toast-dir)*-150%))]",
  "data-ending-style:opacity-0",
  "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
  "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
  "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
)

/**
 * One toast. Swiping throws it toward the edge it sits at: down (up at the top),
 * and toward the nearer side.
 */
function Toast({ className, swipeDirection, ...props }: ToastPrimitive.Root.Props) {
  const { position } = React.useContext(ToasterContext)
  const direction = useDirection()
  const vertical = position.startsWith("top") ? "up" : "down"
  const end = direction === "rtl" ? "left" : "right"
  const start = direction === "rtl" ? "right" : "left"
  const sides = position.endsWith("end") ? [end] : position.endsWith("start") ? [start] : [start, end]
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      swipeDirection={swipeDirection ?? ([vertical, ...sides] as ToastPrimitive.Root.Props["swipeDirection"])}
      className={mergeClassName(toastClassName, className)}
      {...props}
    />
  )
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={mergeClassName(
        cn(
          "flex h-full items-center gap-3 overflow-hidden p-4 wrap-break-word",
          // The close button is a 32 square with a 16 glyph: 12 at its side leaves the glyph 20 from the edge.
          "has-[[data-slot=toast-close]]:pe-3",
          // Behind the newest toast only the surface shows; the text comes back when the stack opens.
          "transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-behind:opacity-0 data-expanded:opacity-100",
        ),
        className,
      )}
      {...props}
    />
  )
}

// The toast is select-none so a drag swipes it away (Base UI's). With a mouse the
// text can still be selected and copied (an error's reference number): a mouse
// press that starts on the text never reaches the toast, so it selects instead
// of dragging; the padding, the icon and the space beside the text still drag.
// A finger swipes from anywhere, text included. w-fit keeps the selectable area
// to the words themselves.
const selectable = "w-fit max-w-full [@media(pointer:fine)]:select-text"
function keepMousePressForSelection<E extends HTMLElement>(onPointerDown: React.PointerEventHandler<E> | undefined) {
  return (event: React.PointerEvent<E>) => {
    onPointerDown?.(event)
    if (event.pointerType === "mouse") event.stopPropagation()
  }
}

function ToastTitle({ className, onPointerDown, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={mergeClassName(cn("font-medium", selectable), className)}
      onPointerDown={keepMousePressForSelection(onPointerDown)}
      {...props}
    />
  )
}

function ToastDescription({ className, onPointerDown, ...props }: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      // A link inside is underlined, so colour is not its only sign (Dialog's).
      className={mergeClassName(cn("text-muted-foreground [&_a]:underline [&_a]:underline-offset-4", selectable), className)}
      onPointerDown={keepMousePressForSelection(onPointerDown)}
      {...props}
    />
  )
}

/** The toast's one button ("Undo"), from `actionProps`. Our outline Button, sm. */
function ToastAction({ className, render = <Button variant="outline" size="sm" />, ...props }: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={mergeClassName("shrink-0", className)}
      {...props}
    />
  )
}

/** The ×. Named "Close" (`closeLabel` on Toaster, or `aria-label` here). */
function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-sm" />,
  ...props
}: ToastPrimitive.Close.Props) {
  const { closeLabel } = React.useContext(ToasterContext)
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label={closeLabel}
      render={render}
      className={mergeClassName("shrink-0", className)}
      {...props}
    >
      {children ?? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      )}
    </ToastPrimitive.Close>
  )
}

// The status glyphs: inline, 16 on a 16 viewBox, stroke 1.5, as every glyph of
// ours. Each in its status colour on the neutral surface; the title always says
// what happened, so colour is never the only sign. The colour is the tone's
// subtle text (--x-subtle-foreground), the token Badge's outline uses for a
// status colour drawn on a neutral surface. --success, --info and --warning are
// fills, made to sit under their own -foreground; as a line on white, light
// --warning (orange-500) is 2.8:1, under the 3:1 an icon needs.
const iconColor: Record<string, string> = {
  success: "text-success-subtle-foreground",
  info: "text-info-subtle-foreground",
  warning: "text-warning-subtle-foreground",
  error: "text-destructive-subtle-foreground",
  loading: "text-muted-foreground",
}

function ToastIcon({ type }: { type: string | undefined }) {
  if (!type || !(type in iconColor)) return null
  const glyph = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.25, strokeLinecap: "round", strokeLinejoin: "round" } as const
  return (
    <span
      data-slot="toast-icon"
      aria-hidden="true"
      // On the title's line (20 high), whatever the toast's height.
      className={cn("flex h-5 shrink-0 items-center [&_svg]:size-4 [&_svg]:[stroke-width:2.25]", iconColor[type])}
    >
      {type === "success" ? (
        <svg {...glyph}>
          <circle cx="12" cy="12" r="10" />
          <path d="m16 9-5.5 5.5L8 12" />
        </svg>
      ) : type === "info" ? (
        <svg {...glyph}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      ) : type === "warning" ? (
        <svg {...glyph}>
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      ) : type === "error" ? (
        // The circled "!", as Alert's destructive tone (a test keeps the two
        // alike). A circled × read as "remove" more than "failed".
        <svg {...glyph}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
      ) : (
        // Reduced motion slows the spin rather than stopping it (Button's).
        <svg {...glyph} data-slot="spinner" className="animate-spin motion-reduce:animate-[spin_2s_linear_infinite]">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      )}
    </span>
  )
}

function hasText(node: React.ReactNode) {
  return node !== undefined && node !== null && node !== false && node !== ""
}

// One toast of the Toaster's list. A toast with an action stays longer: five
// seconds is short to read a message and reach its button, most of all with a
// keyboard or a screen magnifier (WCAG 2.2.1; Material lets a snackbar stay up to
// 10 seconds). Base UI has one timeout for every toast, so a toast that carries an
// action and was given no timeout of its own is handed the longer one as soon as
// it appears, which restarts its timer. A timeout written on the toast, a loading
// toast and a Toaster that never dismisses (timeout 0) are left alone.
function ToastItem({ item }: { item: ToastPrimitive.Root.ToastObject }) {
  const { timeout, actionTimeout } = React.useContext(ToasterContext)
  const { update } = ToastPrimitive.useToastManager()
  const extend =
    item.actionProps !== undefined &&
    item.timeout === undefined &&
    item.type !== "loading" &&
    timeout > 0 &&
    actionTimeout > timeout
  React.useEffect(() => {
    if (extend) update(item.id, { timeout: actionTimeout })
  }, [extend, update, item.id, actionTimeout])
  return (
    <Toast toast={item}>
      <ToastContent>
        {/* The icon and the text share a row aligned at the top, so the icon sits on
            the title's line; the toast centres that row on the × beside it, so a
            toast with one line keeps its icon level with the words. */}
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <ToastIcon type={item.type} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {/* A toast with one text (`toast.promise` with plain texts, a bare
                description) shows it as the title. Base UI names a toast by its
                title only, so as a description it was a dialog with no name, and
                one grey line read as inactive. */}
            {hasText(item.title) ? (
              <>
                <ToastTitle />
                <ToastDescription />
              </>
            ) : (
              <ToastTitle>{item.description}</ToastTitle>
            )}
          </div>
        </div>
        {/* The action and the × are 4 apart, 12 from the text. The × is on every
            toast, a loading one too: work that never ends must not leave a toast
            nobody can close (Dialog's rule for a request that hangs). */}
        <div className="flex shrink-0 items-center gap-1">
          <ToastAction />
          <ToastClose />
        </div>
      </ToastContent>
    </Toast>
  )
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()
  return toasts.map((item) => <ToastItem key={item.id} item={item} />)
}

type ToasterProps = ToastPrimitive.Provider.Props & {
  /** Where the toasts sit. Bottom, at the end by default; the full width on a phone. */
  position?: ToastPosition
  /** The ×'s accessible name. */
  closeLabel?: string
  /** The name of the region that holds the toasts, which a screen reader lists among the page's landmarks. */
  label?: string
  /**
   * How long a toast with an action stays, in milliseconds: 10 seconds, so there
   * is time to reach its button. A `timeout` written on the toast wins.
   */
  actionTimeout?: number
}

/**
 * Put one in the root layout; it draws every toast `toast.add()` creates. Toasts
 * leave after `timeout` (5 seconds; 0 keeps them), one with an action after
 * `actionTimeout` (10 seconds); the timer waits while the pointer or focus is on
 * them, and at most `limit` (3) show at once.
 */
function Toaster({
  children,
  toastManager = toast,
  position = "bottom-end",
  closeLabel = "Close",
  label = "Notifications",
  actionTimeout = 10000,
  ...props
}: ToasterProps) {
  const timeout = props.timeout ?? 5000
  const settings = React.useMemo(
    () => ({ position, closeLabel, label, timeout, actionTimeout }),
    [position, closeLabel, label, timeout, actionTimeout],
  )
  return (
    <ToasterContext.Provider value={settings}>
      <ToastProvider toastManager={toastManager} {...props}>
        {children}
        <ToastPortal>
          <ToastViewport>
            <ToastList />
          </ToastViewport>
        </ToastPortal>
      </ToastProvider>
    </ToasterContext.Provider>
  )
}

const createToastManager = ToastPrimitive.createToastManager
const useToastManager = ToastPrimitive.useToastManager

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  createToastManager,
  toast,
  useToastManager,
}
export type { ToastPosition }
