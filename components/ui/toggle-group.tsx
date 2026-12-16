"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { useDirection } from "@base-ui/react/direction-provider"

import { cn } from "@/lib/utils"
import { Toggle, type ToggleProps } from "@/components/ui/toggle"

type GroupStyle = Pick<ToggleProps, "variant" | "size" | "shape" | "fill">

const ToggleGroupContext = React.createContext<GroupStyle & { disabled?: boolean }>({})

export interface ToggleGroupProps extends Omit<ToggleGroupPrimitive.Props, "className">, GroupStyle {
  className?: string
  /** The gap between items, in Tailwind spacing units (1 = 4px). 0 joins them into one control. */
  spacing?: number
}

/** Hands a node to a ref the caller passed, a function or an object. */
function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.RefObject<T | null>).current = value
}

/** A group of toggles with no name is announced as just "group". */
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const node = ref.current
    // Inside a Toolbar the toolbar is the named landmark of the row; the WAI-ARIA
    // APG does not ask its groups for a name, so no warning there.
    if (node?.closest("[role=toolbar]")) return
    if (node && !node.getAttribute("aria-label")?.trim() && !node.getAttribute("aria-labelledby")?.trim()) {
      console.warn("YolkUI ToggleGroup: it has no name. Pass aria-label or aria-labelledby, e.g. \"Text formatting\".", node)
    }
  }, [ref])
}

/**
 * Toggles that work as one: Tab enters the group once and the arrow keys move
 * between items (Base UI's roving focus), as the WAI-ARIA APG asks of a set of
 * toggle buttons. One item can be on at a time, or several with `multiple`.
 * variant, size, shape and fill set here apply to every item.
 */
function ToggleGroup({
  className,
  variant,
  size,
  shape,
  fill,
  spacing = 1,
  orientation = "horizontal",
  disabled = false,
  onKeyDownCapture,
  children,
  ref,
  ...props
}: ToggleGroupProps & { ref?: React.Ref<HTMLDivElement> }) {
  const groupRef = React.useRef<HTMLDivElement | null>(null)
  useNameWarning(groupRef)
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      groupRef.current = node
      setRef(ref, node)
    },
    [ref],
  )
  const direction = useDirection()
  // A disabled item stays reachable by the arrow keys (it is focusable, so a tooltip
  // can say why), but Base UI's roving focus skips anything with aria-disabled and
  // ToggleGroup offers no option to keep it. The moves that touch one are ours;
  // every other move stays Base UI's. Arrows only move focus here, never toggle.
  const handleKeyDown: NonNullable<ToggleGroupPrimitive.Props["onKeyDownCapture"]> = (event) => {
    onKeyDownCapture?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const keys: Record<string, number> =
      orientation === "vertical"
        ? { ArrowDown: 1, ArrowUp: -1 }
        : { ArrowRight: direction === "rtl" ? -1 : 1, ArrowLeft: direction === "rtl" ? 1 : -1 }
    const step = keys[event.key]
    if (!step || !groupRef.current) return
    // Inside a Toolbar the toolbar moves focus across all its items, and it keeps
    // aria-disabled ones (it tells Base UI which are disabled), so nothing to do here.
    if (groupRef.current.closest("[role=toolbar]")) return
    const items = Array.from(groupRef.current.querySelectorAll<HTMLElement>("[data-slot=toggle-group-item]"))
    const from = items.indexOf(document.activeElement as HTMLElement)
    if (from === -1) return
    const target = items[(from + step + items.length) % items.length]
    const isDisabled = (item: HTMLElement) => item.getAttribute("aria-disabled") === "true"
    if (!isDisabled(target) && !isDisabled(items[from])) return
    event.preventDefault()
    event.stopPropagation()
    target.focus()
  }
  // A disabled group is never handed to Base UI, which would disable every item
  // natively and take them all out of the tab order. Each item takes it instead and
  // stays focusable (aria-disabled), as every inactive control here does.
  const style = React.useMemo(() => ({ variant, size, shape, fill, disabled }), [variant, size, shape, fill, disabled])
  return (
    <ToggleGroupPrimitive
      ref={mergedRef}
      data-slot="toggle-group"
      data-spacing={spacing}
      data-orientation={orientation}
      data-shape={shape ?? "default"}
      aria-disabled={disabled || undefined}
      {...(disabled ? { "data-disabled": "" } : {})}
      orientation={orientation}
      onKeyDownCapture={handleKeyDown}
      style={{ "--toggle-group-gap": `calc(var(--spacing) * ${spacing})` } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit items-center gap-(--toggle-group-gap)",
        "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={style}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

/**
 * An item of a ToggleGroup: a Toggle with a `value`. Its own variant, size, shape
 * and fill are used only where the group sets none.
 */
function ToggleGroupItem({ className, variant, size, shape, fill, disabled, ...props }: ToggleProps) {
  const group = React.useContext(ToggleGroupContext)
  return (
    <Toggle
      data-slot="toggle-group-item"
      variant={group.variant ?? variant}
      size={group.size ?? size}
      shape={group.shape ?? shape}
      fill={group.fill ?? fill}
      disabled={group.disabled || disabled}
      className={cn(
        // The focused item rises above its neighbours, so its outline is never cut.
        "focus-visible:z-10",
        // spacing 0 joins the items: only the group's ends keep their corners, and
        // outline items share one border at each seam. Logical sides, so RTL flips.
        "group-data-[spacing=0]/toggle-group:rounded-none",
        "group-data-[spacing=0]/toggle-group:group-data-[orientation=horizontal]/toggle-group:first:rounded-s-lg group-data-[spacing=0]/toggle-group:group-data-[orientation=horizontal]/toggle-group:last:rounded-e-lg",
        "group-data-[spacing=0]/toggle-group:group-data-[orientation=vertical]/toggle-group:first:rounded-t-lg group-data-[spacing=0]/toggle-group:group-data-[orientation=vertical]/toggle-group:last:rounded-b-lg",
        "group-data-[spacing=0]/toggle-group:group-data-[shape=pill]/toggle-group:group-data-[orientation=horizontal]/toggle-group:first:rounded-s-full group-data-[spacing=0]/toggle-group:group-data-[shape=pill]/toggle-group:group-data-[orientation=horizontal]/toggle-group:last:rounded-e-full",
        "group-data-[spacing=0]/toggle-group:group-data-[orientation=horizontal]/toggle-group:data-[variant=outline]:not-first:border-s-0",
        "group-data-[spacing=0]/toggle-group:group-data-[orientation=vertical]/toggle-group:data-[variant=outline]:not-first:border-t-0",
        className,
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
