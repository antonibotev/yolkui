"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  createDialogHandle,
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  type DialogCloseProps,
} from "@/components/ui/dialog"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

// A dialog placed at an edge of the screen: a form, filters or details beside the
// page they belong to. It is our Dialog with another place and another way in, so
// it keeps Dialog's focus handling, its async close and its handles. For a panel
// that follows a finger (a bottom sheet on a phone), use Drawer.
// shadcn's parts and names, so pasted code works.
//
//   <Sheet>
//     <SheetTrigger render={<Button variant="outline" />}>Edit profile</SheetTrigger>
//     <SheetContent>
//       <SheetHeader>
//         <SheetTitle>Edit profile</SheetTitle>
//         <SheetDescription>Change your name and your photo.</SheetDescription>
//       </SheetHeader>
//       <SheetFooter>
//         <SheetClose render={<Button />}>Save</SheetClose>
//       </SheetFooter>
//     </SheetContent>
//   </Sheet>

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

// Development only: a sheet with no name is announced as just "dialog". A child of
// the popup, so it mounts each time the popup opens; it finds the popup by an id.
function NameWarning({ id }: { id: string }) {
  React.useEffect(() => {
    // A frame later: Base UI wires the title's id after it mounts.
    const frame = requestAnimationFrame(() => {
      const node = document.querySelector(`[data-sheet="${id}"]`)
      if (!node) return
      const ids = node.getAttribute("aria-labelledby")?.split(/\s+/) ?? []
      const named =
        !!node.getAttribute("aria-label")?.trim() || ids.some((i) => document.getElementById(i)?.textContent?.trim())
      if (!named) {
        console.warn('SheetContent: give it a SheetTitle, so a screen reader can say what it is (className="sr-only" to hide it).')
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [id])
  return null
}

/** Base UI's modal: only a fully modal sheet covers the page with a backdrop. */
const ModalContext = React.createContext<boolean | "trap-focus">(true)

function Sheet<Payload>({ modal = true, ...props }: React.ComponentProps<typeof Dialog<Payload>>) {
  return (
    <ModalContext.Provider value={modal}>
      <Dialog data-slot="sheet" modal={modal} {...props} />
    </ModalContext.Provider>
  )
}

/** Links a trigger anywhere on the page to a sheet: `<SheetTrigger handle={…}>`, `<Sheet handle={…}>`. */
const createSheetHandle = createDialogHandle

// Unstyled: pass the control it should look like through render (a Button).
// data-slot only on its own button: on a rendered component it would replace that
// component's slot.
function SheetTrigger<Payload>(props: React.ComponentProps<typeof DialogTrigger<Payload>>) {
  const slot = props.render ? {} : { "data-slot": "sheet-trigger" }
  return <DialogTrigger {...slot} {...props} />
}

/**
 * Closes the sheet. Unstyled too: `render={<Button variant="outline" />}`. It
 * waits for an async onClick, as DialogClose does: the button loads and the sheet
 * closes when the work ends.
 */
function SheetClose(props: DialogCloseProps) {
  const slot = props.render ? {} : { "data-slot": "sheet-close" }
  return <DialogClose {...slot} {...props} />
}

type SheetSide = "top" | "right" | "bottom" | "left"

type SheetContentProps = SheetPrimitive.Popup.Props & {
  /**
   * The edge of the screen the sheet sits on. `right` by default. Left and right
   * are sides of the screen, the same in both text directions: in a right-to-left
   * app pass the other one.
   */
  side?: SheetSide
  /** The × in the corner (shadcn's prop). On by default: Base UI asks for a visible close button. */
  showCloseButton?: boolean
  /** The ×'s accessible name. */
  closeLabel?: string
}

/**
 * The sheet itself, with its backdrop, in a portal. A side sheet is as tall as the
 * screen, three quarters of a phone wide and 384 from sm up; a top or bottom one
 * is as tall as its content. Longer content scrolls inside. Focus moves to the
 * first control inside and returns to the trigger when the sheet closes.
 */
function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  closeLabel = "Close",
  ...props
}: SheetContentProps) {
  const modal = React.useContext(ModalContext)
  const nameCheck = React.useId()
  return (
    <DialogPortal data-slot="sheet-portal">
      {/* A sheet that leaves the page usable (modal={false}, "trap-focus") must not cover it. */}
      {modal === true ? <DialogOverlay data-slot="sheet-overlay" /> : null}
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        data-sheet={nameCheck}
        {...(showCloseButton ? { "data-close-button": "" } : {})}
        className={mergeClassName(
          cn(
            "group/sheet fixed z-50 flex flex-col overflow-y-auto overscroll-contain",
            // Dialog's surface: --popover, a hairline and the dialog shadow.
            "bg-popover font-sans text-body-sm text-popover-foreground shadow-(--dialog-shadow) ring-1 ring-hairline",
            "[--avatar-cutout:var(--color-popover)] wrap-break-word",
            "outline-none forced-colors:border forced-colors:border-[CanvasText]",
            // It fades in over 200ms and moves the last 40px from its edge; under
            // reduced motion it only fades.
            "transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-[opacity]",
            "data-starting-style:opacity-0 data-ending-style:opacity-0",
            "motion-reduce:data-starting-style:translate-none motion-reduce:data-ending-style:translate-none",
            // The edge it sits on, with 16 corners on the open side (Dialog's radius).
            "data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:w-3/4 data-[side=right]:rounded-l-2xl data-[side=right]:sm:max-w-sm",
            "data-[side=right]:data-starting-style:translate-x-10 data-[side=right]:data-ending-style:translate-x-10",
            "data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:w-3/4 data-[side=left]:rounded-r-2xl data-[side=left]:sm:max-w-sm",
            "data-[side=left]:data-starting-style:-translate-x-10 data-[side=left]:data-ending-style:-translate-x-10",
            "data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:max-h-[calc(100dvh-6rem)] data-[side=top]:rounded-b-2xl",
            "data-[side=top]:data-starting-style:-translate-y-10 data-[side=top]:data-ending-style:-translate-y-10",
            "data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:max-h-[calc(100dvh-6rem)] data-[side=bottom]:rounded-t-2xl",
            "data-[side=bottom]:data-starting-style:translate-y-10 data-[side=bottom]:data-ending-style:translate-y-10",
          ),
          className,
        )}
        {...props}
      >
        {children}
        {process.env.NODE_ENV !== "production" ? <NameWarning id={nameCheck} /> : null}
        {showCloseButton ? (
          // The sheet scrolls as a whole, so the × rides in a strip with no height that
          // sticks to the top: it stays in its corner over scrolled content and over a
          // sticky header. Drawn first, yet last in the page, so Tab reaches it last.
          <div data-slot="sheet-close-anchor" className="sticky top-0 z-20 order-first h-0 shrink-0">
            <DialogClose
              data-slot="sheet-close-button"
              aria-label={closeLabel}
              // 32 square, its glyph centred on the title's line (16 padding + 12).
              render={<Button variant="ghost" size="icon-sm" className="absolute end-3 top-3" />}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </DialogClose>
          </div>
        ) : null}
      </SheetPrimitive.Popup>
    </DialogPortal>
  )
}

/** The title and the description, 16 from the edges, with room for the × at the end. */
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("flex shrink-0 flex-col gap-1 p-4 group-data-close-button/sheet:pe-12", className)} {...props} />
}

/** Actions at the end of the sheet, stacked and full width, the primary one first. */
function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-footer" className={cn("mt-auto flex shrink-0 flex-col gap-2 p-4", className)} {...props} />
}

function SheetTitle(props: React.ComponentProps<typeof DialogTitle>) {
  return <DialogTitle data-slot="sheet-title" {...props} />
}

function SheetDescription(props: React.ComponentProps<typeof DialogDescription>) {
  return <DialogDescription data-slot="sheet-description" {...props} />
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription, createSheetHandle }
export type { SheetContentProps }
