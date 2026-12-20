"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

// A color as the picker holds it: hue 0 to 360, the rest 0 to 1. Hue and saturation
// live here and not in the hex, so black keeps its hue and gray keeps where it was.
type Hsva = { h: number; s: number; v: number; a: number }

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

function hsvaToRgba({ h, s, v, a }: Hsva) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return { r: f(5), g: f(3), b: f(1), a }
}

function rgbaToHsva(r: number, g: number, b: number, a: number): Hsva {
  const [red, green, blue] = [r / 255, g / 255, b / 255]
  const max = Math.max(red, green, blue)
  const delta = max - Math.min(red, green, blue)
  let h = 0
  if (delta) {
    if (max === red) h = ((green - blue) / delta) % 6
    else if (max === green) h = (blue - red) / delta + 2
    else h = (red - green) / delta + 4
  }
  return { h: (h * 60 + 360) % 360, s: max ? delta / max : 0, v: max, a }
}

const pair = (value: number) => value.toString(16).padStart(2, "0")

/** "#0ea5e9", or "#0ea5e980" when the color is not opaque. */
function toHex(color: Hsva) {
  const { r, g, b, a } = hsvaToRgba(color)
  return `#${pair(r)}${pair(g)}${pair(b)}${a < 1 ? pair(Math.round(a * 255)) : ""}`
}

/** Reads #rgb, #rgba, #rrggbb and #rrggbbaa, with or without the #. Anything else is null. */
function parseHex(text: string): Hsva | null {
  const hex = text.trim().replace(/^#/, "")
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex)) return null
  const full = hex.length <= 4 ? [...hex].map((digit) => digit + digit).join("") : hex
  const channel = (at: number) => parseInt(full.slice(at, at + 2), 16)
  return rgbaToHsva(channel(0), channel(2), channel(4), full.length === 8 ? channel(6) / 255 : 1)
}

const opaque = (color: Hsva) => toHex({ ...color, a: 1 })

type ColorPickerContextValue = {
  color: Hsva
  hex: string
  set: (next: Partial<Hsva>) => void
  disabled: boolean
}

const ColorPickerContext = React.createContext<ColorPickerContextValue | null>(null)

function useColorPicker(part: string) {
  const context = React.useContext(ColorPickerContext)
  if (!context) throw new Error(`${part} must be used within a <ColorPicker />`)
  return context
}

// Two shades of gray in squares, so a see-through color shows that it is one.
const checkerboard = "bg-[conic-gradient(var(--color-gray-300)_25%,white_0_50%,var(--color-gray-300)_0_75%,white_0)] bg-size-[8px_8px]"

type ColorPickerProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** The color as hex, when you hold it: "#0ea5e9", or "#0ea5e980" with an alpha. */
  value?: string
  /** The color at first. Black without it. */
  defaultValue?: string
  /** Called with the new hex on every change, also during a drag. */
  onValueChange?: (value: string) => void
  /** The name the color has in a form. */
  name?: string
  /** Nothing in the picker changes the color, and the form gets nothing. */
  disabled?: boolean
}

/**
 * Chooses a color. Every part edits the same value, a hex string: an area for
 * saturation and brightness, a slider for hue and one for alpha, a text field
 * that reads a hex, and presets. Use the parts you need.
 *
 * Name it with aria-label or aria-labelledby. It is often the content of a Popover
 * whose trigger shows the color.
 */
function ColorPicker({ value: valueProp, defaultValue = "#000000", onValueChange, name, disabled = false, className, children, ...props }: ColorPickerProps) {
  const [color, setColor] = React.useState<Hsva>(() => parseHex(valueProp ?? defaultValue) ?? { h: 0, s: 0, v: 0, a: 1 })
  // The value prop as last read: a new one that is another color replaces ours.
  const [seen, setSeen] = React.useState(valueProp)
  if (valueProp !== seen) {
    setSeen(valueProp)
    const next = valueProp === undefined ? null : parseHex(valueProp)
    if (next && toHex(next) !== toHex(color)) setColor(next)
  }
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const hex = toHex(color)

  const set = React.useCallback(
    (change: Partial<Hsva>) => {
      if (disabled) return
      const next = { ...color, ...change }
      if (next.h === color.h && next.s === color.s && next.v === color.v && next.a === color.a) return
      setColor(next)
      if (toHex(next) !== toHex(color)) onValueChange?.(toHex(next))
    },
    [color, disabled, onValueChange],
  )

  const context = React.useMemo(() => ({ color, hex, set, disabled }), [color, hex, set, disabled])

  // Nothing names the picker: its sliders are "hue" and "alpha" of nothing in particular.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const root = rootRef.current
    if (root && !root.hasAttribute("aria-label") && !root.hasAttribute("aria-labelledby")) {
      console.warn('ColorPicker: give it a name with aria-label or aria-labelledby, such as aria-label="Brand color".')
    }
  }, [])

  return (
    <ColorPickerContext.Provider value={context}>
      <div
        ref={rootRef}
        role="group"
        data-slot="color-picker"
        {...(disabled && { "aria-disabled": true, "data-disabled": "" })}
        style={{ "--color-picker-color": hex, "--color-picker-opaque": opaque(color), "--color-picker-hue": `hsl(${color.h} 100% 50%)` } as React.CSSProperties}
        className={cn("flex w-full max-w-64 min-w-0 flex-col gap-3 font-sans text-body-sm text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-60 forced-colors:data-disabled:opacity-100", className)}
        {...props}
      >
        {children}
        {name && !disabled ? <input type="hidden" name={name} value={hex} /> : null}
      </div>
    </ColorPickerContext.Provider>
  )
}

type ColorPickerAreaProps = React.ComponentProps<"div">

/**
 * Saturation across and brightness up, for the hue the slider sets. A press moves
 * the thumb there and starts a drag. Put a ColorPickerAreaThumb in it.
 */
function ColorPickerArea({ className, children, onPointerDown, onPointerMove, ...props }: ColorPickerAreaProps) {
  const picker = useColorPicker("ColorPickerArea")
  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    if (!box.width || !box.height) return
    picker.set({ s: clamp((event.clientX - box.left) / box.width), v: clamp(1 - (event.clientY - box.top) / box.height) })
  }

  return (
    <div
      data-slot="color-picker-area"
      // Color has no reading direction: saturation grows to the right on every page.
      dir="ltr"
      className={cn(
        "relative h-40 w-full touch-none rounded-md select-none forced-color-adjust-none",
        "bg-[linear-gradient(to_top,#000,transparent),linear-gradient(to_right,#fff,var(--color-picker-hue))]",
        "ring-1 ring-hairline ring-inset",
        picker.disabled ? "cursor-not-allowed" : "cursor-crosshair",
        className,
      )}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (event.defaultPrevented || picker.disabled || event.button !== 0) return
        event.preventDefault()
        // A pointer that is already gone throws here; the press still counts.
        try {
          event.currentTarget.setPointerCapture?.(event.pointerId)
        } catch {}
        event.currentTarget.querySelector<HTMLElement>("[data-slot=color-picker-area-thumb]")?.focus()
        move(event)
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) move(event)
      }}
      {...props}
    >
      {children}
    </div>
  )
}

type ColorPickerAreaThumbProps = React.ComponentProps<"div"> & {
  /** Says where the color sits, for a screen reader. For another language. */
  getValueText?: (saturation: number, brightness: number) => string
}

/**
 * Where the color sits in the area. It takes focus: the arrow keys move it by 1%,
 * and by 10% with Shift. A screen reader hears both numbers.
 */
function ColorPickerAreaThumb({ className, getValueText = (saturation, brightness) => `Saturation ${saturation}%, brightness ${brightness}%`, onKeyDown, ...props }: ColorPickerAreaThumbProps) {
  const picker = useColorPicker("ColorPickerAreaThumb")
  const { s, v } = picker.color
  const [saturation, brightness] = [Math.round(s * 100), Math.round(v * 100)]

  return (
    <div
      role="slider"
      tabIndex={0}
      data-slot="color-picker-area-thumb"
      aria-label="Saturation and brightness"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={saturation}
      aria-valuetext={getValueText(saturation, brightness)}
      {...(picker.disabled && { "aria-disabled": true })}
      style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%` }}
      className={cn(
        "absolute size-4 -translate-1/2 rounded-full border-2 border-white bg-(--color-picker-opaque) shadow-[0_0_0_1px_rgb(0_0_0/0.3),0_1px_3px_rgb(0_0_0/0.3)]",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        const step = event.shiftKey ? 0.1 : 0.01
        const moves: Record<string, Partial<Hsva>> = {
          ArrowRight: { s: clamp(s + step) },
          ArrowLeft: { s: clamp(s - step) },
          ArrowUp: { v: clamp(v + step) },
          ArrowDown: { v: clamp(v - step) },
          Home: { s: 0 },
          End: { s: 1 },
          PageUp: { v: clamp(v + 0.1) },
          PageDown: { v: clamp(v - 0.1) },
        }
        const change = moves[event.key]
        if (!change) return
        event.preventDefault()
        picker.set(change)
      }}
      {...props}
    />
  )
}

type ColorPickerSliderProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** What the slider edits: the hue around the color wheel, or how opaque the color is. */
  channel: "hue" | "alpha"
  /** The thumb's name. "Hue" and "Alpha" without it. */
  "aria-label"?: string
}

/**
 * One channel on a track painted with what it changes: every hue, or the color
 * from clear to solid. It is Base UI's Slider, so the pointer, the arrow keys,
 * Home, End and Page Up and Down all work as in a Slider.
 */
function ColorPickerSlider({ channel, className, "aria-label": label, ...props }: ColorPickerSliderProps) {
  const picker = useColorPicker("ColorPickerSlider")
  const rtl = useDirection() === "rtl"
  const hue = channel === "hue"
  const value = hue ? Math.round(picker.color.h) : Math.round(picker.color.a * 100)
  const to = rtl ? "left" : "right"
  const track = hue
    ? `linear-gradient(to ${to}, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)`
    : `linear-gradient(to ${to}, transparent, var(--color-picker-opaque))`

  return (
    <SliderPrimitive.Root
      data-slot="color-picker-slider"
      data-channel={channel}
      value={value}
      min={0}
      max={hue ? 360 : 100}
      disabled={picker.disabled}
      thumbAlignment="edge"
      onValueChange={(next) => picker.set(hue ? { h: next as number } : { a: (next as number) / 100 })}
      className={cn("w-full", className)}
      {...(props as object)}
    >
      <SliderPrimitive.Control className="relative flex h-4 w-full touch-none items-center select-none not-data-disabled:cursor-pointer data-disabled:cursor-not-allowed">
        <SliderPrimitive.Track className={cn("relative h-3 w-full rounded-full forced-color-adjust-none", !hue && checkerboard)}>
          <span aria-hidden="true" style={{ backgroundImage: track }} className="absolute inset-0 rounded-full ring-1 ring-hairline ring-inset" />
          <SliderPrimitive.Thumb
            data-slot="color-picker-slider-thumb"
            aria-label={label ?? (hue ? "Hue" : "Alpha")}
            getAriaValueText={(_formatted, current) => (hue ? `${current}°` : `${current}%`)}
            className={cn(
              "block size-4 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.3),0_1px_3px_rgb(0_0_0/0.3)]",
              hue ? "bg-(--color-picker-hue)" : "bg-(--color-picker-opaque)",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid",
            )}
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

/** A square filled with the color, over a checkerboard that shows through when it is not opaque. It is for the eye only. */
function ColorPickerSwatch({ className, ...props }: React.ComponentProps<"span">) {
  useColorPicker("ColorPickerSwatch")
  return (
    <span data-slot="color-picker-swatch" aria-hidden="true" className={cn("relative block size-8 shrink-0 overflow-hidden rounded-md forced-color-adjust-none", checkerboard, className)} {...props}>
      <span className="absolute inset-0 rounded-[inherit] bg-(--color-picker-color) ring-1 ring-hairline ring-inset" />
    </span>
  )
}

type ColorPickerInputProps = Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange">

/**
 * The color as hex text. Enter, or leaving the field, reads the text: a
 * hex in any of its lengths, with or without the #. Text that is not a color
 * goes back to the current one.
 */
function ColorPickerInput({ className, onBlur, onKeyDown, "aria-label": label = "Hex color", ...props }: ColorPickerInputProps) {
  const picker = useColorPicker("ColorPickerInput")
  // The text in the field before Enter reads it. Null shows the picker's own hex.
  const [draft, setDraft] = React.useState<string | null>(null)

  const commit = () => {
    if (draft === null) return
    const next = parseHex(draft)
    if (next) picker.set(next)
    setDraft(null)
  }

  return (
    <Input
      data-slot="color-picker-input"
      aria-label={label}
      spellCheck={false}
      autoComplete="off"
      autoCapitalize="off"
      disabled={picker.disabled}
      value={draft ?? picker.hex}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={(event) => {
        onBlur?.(event)
        commit()
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (event.key === "Enter") {
          // Read the color here. The form around the picker does not submit on this Enter.
          event.preventDefault()
          commit()
        } else if (event.key === "Escape" && draft !== null) {
          event.stopPropagation()
          setDraft(null)
        }
      }}
      className={cn("font-mono", className)}
      {...props}
    />
  )
}

/** A row of preset colors. Name it when the presets are a set: aria-label="Brand colors". */
function ColorPickerSwatches({ className, "aria-label": label = "Presets", ...props }: React.ComponentProps<"div">) {
  useColorPicker("ColorPickerSwatches")
  return <div role="group" aria-label={label} data-slot="color-picker-swatches" className={cn("flex flex-wrap gap-1.5", className)} {...props} />
}

type ColorPickerSwatchItemProps = Omit<React.ComponentProps<"button">, "value"> & {
  /** The preset's color, as hex. */
  value: string
}

/**
 * One preset. A press sets the color to it. It is a button, so give it a name in
 * words with aria-label ("Sky blue"); without one its hex is its name.
 */
function ColorPickerSwatchItem({ value, className, onClick, "aria-label": label, ...props }: ColorPickerSwatchItemProps) {
  const picker = useColorPicker("ColorPickerSwatchItem")
  const parsed = parseHex(value)
  const current = parsed !== null && toHex(parsed) === picker.hex

  return (
    <button
      type="button"
      data-slot="color-picker-swatch-item"
      aria-label={label ?? value}
      aria-pressed={current}
      {...(picker.disabled && { "aria-disabled": true })}
      className={cn(
        "relative block size-6 shrink-0 cursor-pointer overflow-hidden rounded-md forced-color-adjust-none aria-disabled:cursor-not-allowed",
        checkerboard,
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
        // The current preset keeps an outline in the text color, so the choice does not rest on the fill.
        "aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-foreground aria-pressed:outline-solid aria-pressed:focus-visible:outline-ring",
        className,
      )}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || !parsed) return
        picker.set(parsed)
      }}
      {...props}
    >
      <span style={{ backgroundColor: value }} className="absolute inset-0 rounded-[inherit] ring-1 ring-hairline ring-inset" />
    </button>
  )
}

export { ColorPicker, ColorPickerArea, ColorPickerAreaThumb, ColorPickerInput, ColorPickerSlider, ColorPickerSwatch, ColorPickerSwatches, ColorPickerSwatchItem }
