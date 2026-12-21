"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

// A window over the page that takes focus and keeps it until it closes: Escape,
// a click on the backdrop, the × or a button inside. shadcn's parts and names on
// Base UI Dialog, so pasted code works. A 20% backdrop (70% on dark), an × in the corner, a
// plain footer as Card's, and on phones the same dialog with stacked buttons.

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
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
      const node = document.querySelector(`[data-dialog="${id}"]`)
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

// Work in progress: a DialogClose whose onClick returned a promise (a Save). While
// it runs Escape and the backdrop do not close the dialog (a slip would leave the
// save with nothing on screen); a button still does (Cancel, the ×), so a request
// that hangs never locks anyone in. When the work ends the dialog closes itself.
// Alert Dialog's, copied so each file installs alone.
type Pending = {
  start: () => (close: boolean) => void
  /** Base UI's modal: only a fully modal dialog covers the page with a backdrop. */
  modal: boolean | "trap-focus"
}
const PendingContext = React.createContext<Pending>({ start: () => () => {}, modal: true })

function Dialog<Payload>({
  onOpenChange,
  onOpenChangeComplete,
  actionsRef,
  modal = true,
  ...props
}: DialogPrimitive.Root.Props<Payload>) {
  const pendingRef = React.useRef(false)
  // Each opening is its own wait: work from an opening its owner closed must not
  // lock, or close, the next one.
  const opening = React.useRef(0)
  const ownActions = React.useRef<DialogPrimitive.Root.Actions | null>(null)
  const actions = actionsRef ?? ownActions
  const value = React.useMemo<Pending>(
    () => ({
      modal,
      start: () => {
        const mine = opening.current
        pendingRef.current = true
        return (close) => {
          if (mine !== opening.current) return
          pendingRef.current = false
          if (close) actions.current?.close()
        }
      },
    }),
    [actions, modal],
  )
  return (
    <PendingContext.Provider value={value}>
      <DialogPrimitive.Root
        data-slot="dialog"
        modal={modal}
        actionsRef={actions}
        onOpenChange={(open, details) => {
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
          }
          onOpenChangeComplete?.(open)
        }}
        {...props}
      />
    </PendingContext.Provider>
  )
}

/**
 * Links triggers anywhere on the page to one dialog (Base UI's handle): pass it to
 * Dialog and to each DialogTrigger as `handle`, with a `payload` per trigger, and
 * read it in Dialog's children as a function: `{({ payload }) => …}`.
 */
const createDialogHandle = DialogPrimitive.createHandle

// Unstyled: pass the look through render (`render={<Button variant="outline" />}`).
// data-slot only on its own button: on a rendered component it would replace that
// component's slot. The key is left out, not undefined (Tooltip's lesson).
function DialogTrigger<Payload>(props: DialogPrimitive.Trigger.Props<Payload>) {
  const slot = props.render ? {} : { "data-slot": "dialog-trigger" }
  return <DialogPrimitive.Trigger {...slot} {...props} />
}

function DialogPortal(props: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

type DialogCloseProps = Omit<DialogPrimitive.Close.Props, "onClick"> & {
  /**
   * Runs, then the dialog closes. Return a promise (an async function, a Save) and
   * the dialog waits for it: the button loads, and it closes when the promise
   * resolves. It stays open if the promise rejects or resolves to `false`, so an
   * error can show inside it.
   */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
  /**
   * For work your code tracks itself (a data library's isPending, a transition):
   * the button loads while it is true and never closes the dialog by itself; close
   * it from your code when the work succeeds. As AlertDialogAction's.
   */
  loading?: boolean
}

function isPromise(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | null)?.then === "function"
}

/**
 * Closes the dialog. Unstyled, as the trigger: `render={<Button variant="outline" />}`.
 * An async onClick is waited for, as AlertDialogAction's: a Save that
 * closed at once left the old value on screen with the request still running.
 */
function DialogClose({ onClick, render, loading, ...props }: DialogCloseProps) {
  const { start } = React.useContext(PendingContext)
  const [promised, setWorking] = React.useState(false)
  const managed = loading !== undefined
  React.useEffect(() => {
    if (!loading) return
    const end = start()
    return () => end(false)
  }, [loading, start])
  const working = promised || loading === true
  const slot = render ? {} : { "data-slot": "dialog-close" }
  // Our Button shows its loading state (and announces it); anything else is aria-busy.
  const isButton = React.isValidElement<React.ComponentProps<typeof Button>>(render) && render.type === Button
  const element =
    working && isButton
      ? React.cloneElement(render, { loading: true, loadingText: render.props.loadingText ?? "Working" })
      : render
  return (
    <DialogPrimitive.Close
      {...slot}
      {...(working && !isButton ? { "aria-busy": true } : {})}
      render={element}
      onClick={(event) => {
        if (working) {
          event.preventBaseUIHandler()
          return
        }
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
 * Covers the page while the dialog is open: black at 20%, 70% on dark, so the page
 * stays readable and the dialog is clearly in front. No blur (it costs frames on
 * weak phones). shadcn calls it DialogOverlay.
 */
function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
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

// Shared by Dialog and Alert Dialog (copied into alert-dialog.tsx so each installs
// alone; tests/alert-dialog.test.tsx compares them).
const popupClassName = cn(
  // Centred, 16 from the edges on a phone, 448 wide from sm up. Physical left/top:
  // centring is symmetric, so it needs no flip in RTL.
  "fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-[calc(50%-1.25rem*var(--nested-dialogs,0))]",
  "flex w-[calc(100%-2rem)] flex-col gap-4 sm:max-w-md",
  // Taller than the screen: the popup scrolls, never the page behind it.
  "max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain",
  // 16, a step rounder than Card's 12, and Dropdown Menu's surface: --popover, a hairline, a shadow.
  "rounded-2xl bg-popover p-6 font-sans text-body-sm text-popover-foreground",
  "shadow-(--dialog-shadow) ring-1 ring-hairline",
  // A surface with its own fill sets the avatar cutout (Card's rule).
  "[--avatar-cutout:var(--color-popover)]",
  // A word too long for the line breaks instead of running out (Card's).
  "wrap-break-word",
  // Opens with a 150ms fade and scale from 95%, as every popup of ours.
  // A dialog over this one (Base UI's nested demo): this one steps
  // back, 10% smaller and 20px lower per level, and dims, so it peeks out below.
  // The nested one draws no backdrop (Base UI), so the page never darkens twice.
  "scale-[calc(1-0.1*var(--nested-dialogs,0))]",
  "transition-[opacity,scale,translate,filter] duration-150 ease-out motion-reduce:transition-[opacity,filter]",
  "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
  "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
  "data-nested-dialog-open:brightness-95 dark:data-nested-dialog-open:brightness-75",
  // Focused itself only when opened by touch (Base UI, so no keyboard pops up); no outline then.
  "outline-none forced-colors:border forced-colors:border-[CanvasText]",
)

// scroll="outside" (Base UI's "outside scroll dialog"): the popup sits in a
// viewport that scrolls, so a very tall dialog runs past the bottom of the screen
// and the whole of it scrolls, as a page. The popup no longer clips, so a part can
// sit outside its edge (an × above the corner).
const outsideClassName = cn(
  "relative top-auto left-auto w-full translate-x-0 translate-y-[calc(1.25rem*var(--nested-dialogs,0))]",
  "max-h-none overflow-visible",
)

type DialogContentProps = DialogPrimitive.Popup.Props & {
  /**
   * Where a dialog taller than the screen scrolls. "inside" (default): the dialog
   * stays on screen and scrolls inside. "outside": it runs past the bottom and the
   * whole dialog scrolls over the page (Base UI's Viewport).
   */
  scroll?: "inside" | "outside"
  /** The × in the corner (shadcn's prop). On by default: Base UI asks for a visible close button. */
  showCloseButton?: boolean
  /** The ×'s accessible name. */
  closeLabel?: string
}

/**
 * The dialog itself, with its backdrop, in a portal. Focus moves to the first
 * control inside (the ×, last in the DOM, is never first) and returns to the
 * trigger when it closes.
 */
function DialogContent({
  className,
  children,
  showCloseButton = true,
  closeLabel = "Close",
  scroll = "inside",
  ...props
}: DialogContentProps) {
  const nameCheck = React.useId()
  const { modal } = React.useContext(PendingContext)
  const popup = (
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-scroll={scroll}
        data-dialog={nameCheck}
        // Taller than the screen and scrolling as a whole: start at the top, on the
        // dialog itself. Focus on the first control (often a button at the very
        // end) opened it scrolled to the bottom, the title cut off.
        {...(scroll === "outside"
          ? {
              initialFocus: (openType: string) => {
                const node = document.querySelector<HTMLElement>(`[data-dialog="${nameCheck}"]`)
                // Opened by touch, the popup itself, as Base UI's own default: a passed
                // initialFocus replaces that rule, and true would focus the first field.
                if (openType === "touch") return node
                return node && node.offsetHeight > window.innerHeight - 32 ? node : true
              },
            }
          : {})}
        {...(showCloseButton ? { "data-close-button": "" } : {})}
        className={mergeClassName(scroll === "outside" ? cn(popupClassName, outsideClassName) : popupClassName, className)}
        {...props}
      >
        {children}
        {process.env.NODE_ENV !== "production" ? <NameWarning part="DialogContent" id={nameCheck} /> : null}
        {showCloseButton ? (
          // A dialog taller than the screen scrolls as a whole, so the × rides in a strip
          // with no height that sticks to the top of what scrolls (inside the padding):
          // it keeps its corner while the text scrolls under it. Drawn first, yet last
          // in the page, so Tab reaches it last. -mb-4 takes back the gap a flex child adds.
          <div data-slot="dialog-close-anchor" className="sticky top-0 z-20 order-first -mb-4 h-0 shrink-0">
            <DialogPrimitive.Close
              data-slot="dialog-close-button"
              aria-label={closeLabel}
              // 32 square, its glyph centred on the title's line: 20 from the top and the
              // end of the dialog, which is 4 outside the strip.
              render={<Button variant="ghost" size="icon-sm" className="absolute -end-1 -top-1" />}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </DialogPrimitive.Close>
          </div>
        ) : null}
      </DialogPrimitive.Popup>
  )
  return (
    <DialogPortal>
      {/* A dialog that leaves the page usable (modal={false}, "trap-focus") must not cover it. */}
      {modal === true ? <DialogOverlay /> : null}
      {scroll === "outside" ? (
        <DialogPrimitive.Viewport
          data-slot="dialog-viewport"
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain"
        >
          {/* Centred while it fits, from the top once it does not; 16 from the edges. */}
          <div className="flex min-h-full items-center justify-center p-4">{popup}</div>
        </DialogPrimitive.Viewport>
      ) : (
        popup
      )}
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-1",
        // Room for the × at the end, so a long title never runs under it.
        "in-data-close-button:pe-8",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Actions at the end, the secondary first and the primary last (Card's footer: no
 * fill, no line), 16 apart (8 when stacked). On a phone they stack full width with the primary on top, near
 * the thumb; the DOM order stays, so Tab and focus start on the secondary.
 */
function DialogFooter({
  className,
  children,
  showCloseButton = false,
  closeLabel = "Close",
  ...props
}: React.ComponentProps<"div"> & {
  /** shadcn's: an outline Close button after the actions, for a dialog with nothing else to do. */
  showCloseButton?: boolean
  /** Its text. */
  closeLabel?: string
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-4", className)}
      {...props}
    >
      {children}
      {showCloseButton ? <DialogPrimitive.Close render={<Button variant="outline" />}>{closeLabel}</DialogPrimitive.Close> : null}
    </div>
  )
}

/** 16/600. An h2 by default (Base UI); the dialog is named by it. */
function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={mergeClassName("text-h6 font-semibold text-popover-foreground", className)}
      {...props}
    />
  )
}

/** 14, muted. The dialog is described by it. */
function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={mergeClassName("text-body-sm text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  createDialogHandle,
}
export type { DialogCloseProps, DialogContentProps }
