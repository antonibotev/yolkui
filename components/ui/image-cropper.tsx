"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** A crop: a box in the image's own pixels, from its top left corner. */
type Crop = { x: number; y: number; width: number; height: number }
type Size = { width: number; height: number }
type HandlePosition = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw"

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const round = (crop: Crop): Crop => ({ x: Math.round(crop.x), y: Math.round(crop.y), width: Math.round(crop.width), height: Math.round(crop.height) })
const same = (a: Crop, b: Crop) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height

/** The largest box of a ratio that fits the image, shrunk to four fifths so its edges show, in the middle. */
function initialCrop(image: Size, aspectRatio?: number): Crop {
  let width = image.width
  let height = image.height
  if (aspectRatio) {
    if (width / height > aspectRatio) width = height * aspectRatio
    else height = width / aspectRatio
  }
  width *= 0.8
  height *= 0.8
  return round({ x: (image.width - width) / 2, y: (image.height - height) / 2, width, height })
}

/** Keeps a crop inside the image without changing its size. */
function move(crop: Crop, dx: number, dy: number, image: Size): Crop {
  return round({ ...crop, x: clamp(crop.x + dx, 0, image.width - crop.width), y: clamp(crop.y + dy, 0, image.height - crop.height) })
}

/** Moves the edges a handle holds, inside the image, no smaller than the minimum, on the ratio when there is one. */
function resize(start: Crop, position: HandlePosition, dx: number, dy: number, image: Size, min: Size, aspectRatio?: number): Crop {
  let left = start.x
  let top = start.y
  let right = start.x + start.width
  let bottom = start.y + start.height
  if (position.includes("w")) left = clamp(left + dx, 0, right - min.width)
  if (position.includes("e")) right = clamp(right + dx, left + min.width, image.width)
  if (position.includes("n")) top = clamp(top + dy, 0, bottom - min.height)
  if (position.includes("s")) bottom = clamp(bottom + dy, top + min.height, image.height)
  if (!aspectRatio) return round({ x: left, y: top, width: right - left, height: bottom - top })

  const middleX = start.x + start.width / 2
  const middleY = start.y + start.height / 2
  // An edge at the top or the bottom sets the height; every other handle sets the width.
  let width = position === "n" || position === "s" ? (bottom - top) * aspectRatio : right - left
  let height = width / aspectRatio
  // How far the box may grow from the side that stays put.
  const roomX = position === "n" || position === "s" ? 2 * Math.min(middleX, image.width - middleX) : position.includes("w") ? right : image.width - left
  const roomY = position === "e" || position === "w" ? 2 * Math.min(middleY, image.height - middleY) : position.includes("n") ? bottom : image.height - top
  const fit = Math.min(1, roomX / width, roomY / height)
  width *= fit
  height *= fit
  const x = position === "n" || position === "s" ? middleX - width / 2 : position.includes("w") ? right - width : left
  const y = position === "e" || position === "w" ? middleY - height / 2 : position.includes("n") ? bottom - height : top
  return round({ x, y, width, height })
}

type ImageCropperContextValue = {
  src: string
  image: Size | null
  setImage: (image: Size) => void
  crop: Crop | null
  setCrop: (crop: Crop) => void
  aspectRatio?: number
  min: Size
  disabled: boolean
  // Screen pixels to image pixels, from the image's size on screen.
  scale: () => number
  // The viewport hands its element in, and the parts ask for the selection inside it.
  setViewport: (node: HTMLDivElement | null) => void
  focusSelection: () => void
}

const ImageCropperContext = React.createContext<ImageCropperContextValue | null>(null)

function useImageCropper(part: string) {
  const context = React.useContext(ImageCropperContext)
  if (!context) throw new Error(`${part} must be used within an <ImageCropper />`)
  return context
}

type ImageCropperProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  /** The picture to crop. */
  src: string
  /** The crop, when you hold it, in the image's own pixels. */
  crop?: Crop
  /** The crop at first. Without it: the middle of the image, four fifths as large as fits. */
  defaultCrop?: Crop
  /** Called with the new crop on every change, also during a drag. */
  onCropChange?: (crop: Crop) => void
  /** Keeps the crop's width over its height: 1 for a square, 16 / 9 for wide. Without it the crop is free. */
  aspectRatio?: number
  /** The least width of the crop, in image pixels. */
  minWidth?: number
  /** The least height of the crop, in image pixels. */
  minHeight?: number
  /** The crop cannot change. The selection stays focusable. */
  disabled?: boolean
}

/**
 * Chooses the part of a picture to keep: a selection to move and resize over the
 * image. The crop is a box in the image's own pixels, ready for `cropImage`.
 *
 * Name it with aria-label. Until the image has loaded the root has aria-busy and
 * there is no selection.
 */
function ImageCropper({ src, crop: cropProp, defaultCrop, onCropChange, aspectRatio, minWidth = 16, minHeight = 16, disabled = false, className, children, ...props }: ImageCropperProps) {
  const [image, setImage] = React.useState<Size | null>(null)
  const [own, setOwn] = React.useState<Crop | null>(defaultCrop ?? null)
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  // The ratio the crop was last fitted to: a new one refits it about its middle.
  const [fitted, setFitted] = React.useState(aspectRatio)

  let crop = cropProp ?? own ?? (image ? initialCrop(image, aspectRatio) : null)
  if (fitted !== aspectRatio) {
    setFitted(aspectRatio)
    if (image && crop && aspectRatio && cropProp === undefined) {
      const middle = { x: crop.x + crop.width / 2, y: crop.y + crop.height / 2 }
      const next = initialCrop(image, aspectRatio)
      crop = move({ ...next, x: middle.x - next.width / 2, y: middle.y - next.height / 2 }, 0, 0, image)
      setOwn(crop)
    }
  }

  const setCrop = React.useCallback(
    (next: Crop) => {
      if (disabled || (crop && same(crop, next))) return
      if (cropProp === undefined) setOwn(next)
      onCropChange?.(next)
    },
    [crop, cropProp, disabled, onCropChange],
  )

  const scale = React.useCallback(() => {
    const drawn = viewportRef.current?.querySelector("img")?.getBoundingClientRect().width
    return image && drawn ? image.width / drawn : 1
  }, [image])

  const setViewport = React.useCallback((node: HTMLDivElement | null) => {
    viewportRef.current = node
  }, [])
  // A drag gives the selection the focus, so the arrow keys carry on from it. The
  // mark keeps the keyboard's outline away: a browser may show it after a script's
  // focus(), and the dark frame would come and go with whatever held the focus before.
  const focusSelection = React.useCallback(() => {
    const selection = viewportRef.current?.querySelector<HTMLElement>("[data-slot=image-cropper-selection]")
    selection?.setAttribute("data-pointer-focus", "")
    selection?.focus()
  }, [])

  const context = React.useMemo(
    () => ({ src, image, setImage, crop, setCrop, aspectRatio, min: { width: minWidth, height: minHeight }, disabled, scale, setViewport, focusSelection }),
    [src, image, crop, setCrop, aspectRatio, minWidth, minHeight, disabled, scale, setViewport, focusSelection],
  )

  // Nothing names the cropper: its selection is a slider over no picture in particular.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const root = rootRef.current
    if (root && !root.hasAttribute("aria-label") && !root.hasAttribute("aria-labelledby")) {
      console.warn('ImageCropper: give it a name with aria-label or aria-labelledby, such as aria-label="Profile photo".')
    }
  }, [])

  return (
    <ImageCropperContext.Provider value={context}>
      <div
        ref={rootRef}
        role="group"
        data-slot="image-cropper"
        aria-busy={!image}
        {...(!image && { "data-loading": "" })}
        {...(disabled && { "aria-disabled": true, "data-disabled": "" })}
        className={cn("flex w-full min-w-0 flex-col gap-3 font-sans text-body-sm text-foreground", className)}
        {...props}
      >
        {children}
      </div>
    </ImageCropperContext.Provider>
  )
}

/** The frame the image shows in. It is as wide as its parent, and the image keeps its shape inside it. */
function ImageCropperViewport({ className, ref, ...props }: React.ComponentProps<"div">) {
  const cropper = useImageCropper("ImageCropperViewport")
  return (
    <div
      ref={(node) => {
        cropper.setViewport(node)
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      }}
      data-slot="image-cropper-viewport"
      // A picture has no reading direction: its left is left on every page.
      dir="ltr"
      className={cn("relative w-fit max-w-full touch-none rounded-lg bg-muted select-none forced-color-adjust-none", className)}
      {...props}
    />
  )
}

/** The picture. Give it `alt`: what it shows, for someone who cannot see it. */
function ImageCropperImage({ className, alt, onLoad, ...props }: Omit<React.ComponentProps<"img">, "src">) {
  const cropper = useImageCropper("ImageCropperImage")
  const { setImage } = cropper
  const ref = React.useRef<HTMLImageElement | null>(null)

  // An image from the cache has loaded before React could listen.
  React.useEffect(() => {
    const node = ref.current
    if (node?.complete && node.naturalWidth) setImage({ width: node.naturalWidth, height: node.naturalHeight })
  }, [setImage])

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a component has no framework's image, and the crop needs the file's own pixels.
    <img
      ref={ref}
      data-slot="image-cropper-image"
      src={cropper.src}
      alt={alt}
      draggable={false}
      className={cn("block h-auto max-w-full rounded-[inherit]", className)}
      onLoad={(event) => {
        onLoad?.(event)
        const node = event.currentTarget
        if (node.naturalWidth) setImage({ width: node.naturalWidth, height: node.naturalHeight })
      }}
      {...props}
    />
  )
}

// Starts a drag on an element: it follows the pointer until the button lifts, in image pixels.
function useDrag(change: (start: Crop, dx: number, dy: number) => Crop) {
  const cropper = useImageCropper("ImageCropper")
  const startRef = React.useRef<{ crop: Crop; x: number; y: number; scale: number } | null>(null)

  return {
    onPointerDown(event: React.PointerEvent<HTMLElement>) {
      if (cropper.disabled || event.button !== 0 || !cropper.crop) return
      event.preventDefault()
      event.stopPropagation()
      // Capture keeps the drag alive when the pointer leaves the handle. A pointer that is already gone throws here; the drag still starts.
      try {
        event.currentTarget.setPointerCapture?.(event.pointerId)
      } catch {}
      startRef.current = { crop: cropper.crop, x: event.clientX, y: event.clientY, scale: cropper.scale() }
      // Focus stays on the selection, where the keys are.
      cropper.focusSelection()
    },
    onPointerMove(event: React.PointerEvent<HTMLElement>) {
      const start = startRef.current
      if (!start) return
      cropper.setCrop(change(start.crop, (event.clientX - start.x) * start.scale, (event.clientY - start.y) * start.scale))
    },
    onPointerUp() {
      startRef.current = null
    },
    onPointerCancel() {
      startRef.current = null
    },
  }
}

type ImageCropperSelectionProps = React.ComponentProps<"div"> & {
  /** Says where the crop is, for a screen reader. For another language. */
  getValueText?: (crop: Crop) => string
}

/**
 * The crop, drawn over the image with the rest dimmed. Drag it to move it. With
 * focus on it the arrow keys move it, further with Shift, and resize it with Alt.
 */
function ImageCropperSelection({
  className,
  children,
  getValueText = (crop) => `${crop.width} by ${crop.height} pixels, ${crop.x} from the left and ${crop.y} from the top`,
  onKeyDown,
  onBlur,
  style,
  ...props
}: ImageCropperSelectionProps) {
  const cropper = useImageCropper("ImageCropperSelection")
  const { image, crop } = cropper
  const drag = useDrag((start, dx, dy) => (image ? move(start, dx, dy, image) : start))
  if (!image || !crop) return null
  const percent = (value: number, of: number) => `${(value / of) * 100}%`
  const box = { left: percent(crop.x, image.width), top: percent(crop.y, image.height), width: percent(crop.width, image.width), height: percent(crop.height, image.height) }

  return (
    <>
      {/* The shadow of a box as large as the crop dims everything outside it. Its own
          layer cuts it at the picture's edges, so the handles of a crop at an edge
          are free to stand out past the picture. */}
      <div data-slot="image-cropper-shade" aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <div style={box} className="absolute shadow-[0_0_0_9999px_rgb(0_0_0/0.5)]" />
      </div>
      <div
      role="slider"
      tabIndex={0}
      data-slot="image-cropper-selection"
      aria-label="Crop"
      aria-valuemin={0}
      aria-valuemax={image.width - crop.width}
      aria-valuenow={crop.x}
      aria-valuetext={getValueText(crop)}
      {...(cropper.disabled && { "aria-disabled": true })}
      style={{ ...box, ...style }}
      className={cn(
        "absolute outline-1 outline-white outline-solid",
        cropper.disabled ? "cursor-not-allowed" : "cursor-move",
        // The keyboard's focus shows; the focus a drag gives does not.
        "not-data-pointer-focus:focus-visible:outline-2 not-data-pointer-focus:focus-visible:outline-ring",
        "forced-colors:outline-[Highlight]",
        className,
      )}
      {...drag}
      onBlur={(event) => {
        onBlur?.(event)
        event.currentTarget.removeAttribute("data-pointer-focus")
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // A key means the keyboard is in use, so its outline shows from here on, as a
        // browser decides it for any control: every key but a modifier by itself or a shortcut.
        if (!["Shift", "Control", "Alt", "Meta"].includes(event.key) && !event.metaKey && !event.ctrlKey) {
          event.currentTarget.removeAttribute("data-pointer-focus")
        }
        if (event.defaultPrevented) return
        const direction = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[event.key]
        if (!direction) return
        event.preventDefault()
        // One step is a hundredth of the image, so it shows on a large photo too.
        const step = Math.max(1, Math.round(image.width / 100)) * (event.shiftKey ? 10 : 1)
        const [dx, dy] = [direction[0] * step, direction[1] * step]
        cropper.setCrop(event.altKey ? resize(crop, "se", dx, dy, image, cropper.min, cropper.aspectRatio) : move(crop, dx, dy, image))
      }}
      {...props}
    >
      {children}
    </div>
    </>
  )
}

/** Lines across the selection in thirds, to place a subject by. For the eye only. */
function ImageCropperGrid({ className, ...props }: React.ComponentProps<"div">) {
  useImageCropper("ImageCropperGrid")
  return (
    <div
      data-slot="image-cropper-grid"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0",
        "bg-[linear-gradient(to_right,transparent_calc(100%/3-0.5px),rgb(255_255_255/0.5)_calc(100%/3-0.5px),rgb(255_255_255/0.5)_calc(100%/3+0.5px),transparent_calc(100%/3+0.5px),transparent_calc(200%/3-0.5px),rgb(255_255_255/0.5)_calc(200%/3-0.5px),rgb(255_255_255/0.5)_calc(200%/3+0.5px),transparent_calc(200%/3+0.5px)),linear-gradient(to_bottom,transparent_calc(100%/3-0.5px),rgb(255_255_255/0.5)_calc(100%/3-0.5px),rgb(255_255_255/0.5)_calc(100%/3+0.5px),transparent_calc(100%/3+0.5px),transparent_calc(200%/3-0.5px),rgb(255_255_255/0.5)_calc(200%/3-0.5px),rgb(255_255_255/0.5)_calc(200%/3+0.5px),transparent_calc(200%/3+0.5px))]",
        className,
      )}
      {...props}
    />
  )
}

const handlePlace: Record<HandlePosition, string> = {
  n: "top-0 left-1/2 cursor-ns-resize",
  ne: "top-0 left-full cursor-nesw-resize",
  e: "top-1/2 left-full cursor-ew-resize",
  se: "top-full left-full cursor-nwse-resize",
  s: "top-full left-1/2 cursor-ns-resize",
  sw: "top-full left-0 cursor-nesw-resize",
  w: "top-1/2 left-0 cursor-ew-resize",
  nw: "top-0 left-0 cursor-nwse-resize",
}

type ImageCropperHandleProps = React.ComponentProps<"span"> & {
  /** The corner or the edge it resizes from: "se" is the bottom right, "n" the top edge. */
  position: HandlePosition
}

/**
 * A grip on a corner or an edge of the selection, to resize it with the pointer.
 * Put it inside ImageCropperSelection. The keyboard resizes from the selection
 * itself, with Alt and the arrow keys, so a handle takes no focus.
 */
function ImageCropperHandle({ position, className, ...props }: ImageCropperHandleProps) {
  const cropper = useImageCropper("ImageCropperHandle")
  const { image } = cropper
  const drag = useDrag((start, dx, dy) => (image ? resize(start, position, dx, dy, image, cropper.min, cropper.aspectRatio) : start))

  return (
    <span
      data-slot="image-cropper-handle"
      data-position={position}
      aria-hidden="true"
      className={cn(
        // A 12px square on the line, in a 24px area a finger can find.
        "absolute z-10 flex size-6 -translate-1/2 items-center justify-center",
        // The square is the Slider's knob in another shape: the same fill, lift, top edge and ring.
        "after:size-3 after:rounded-xs after:bg-switch-thumb",
        "after:shadow-[0_var(--handle-lift-y,1px)_var(--handle-lift-blur,3px)_0_var(--handle-lift,var(--soft-lift)),inset_0_var(--soft-edge-offset)_0_0_var(--switch-thumb-edge),inset_0_0_0_1px_var(--switch-thumb-ring)]",
        "forced-colors:after:border forced-colors:after:border-[CanvasText] forced-colors:after:bg-[Canvas]",
        cropper.disabled
          ? "cursor-not-allowed!"
          : // Hover lifts it, as the knob: a deeper shadow and a stronger ring, and on dark a lighter fill.
            cn(
              "hover:[--handle-lift-blur:6px] hover:[--handle-lift-y:2px] hover:[--handle-lift:color-mix(in_oklab,var(--foreground)_14%,transparent)] hover:[--switch-thumb-ring:color-mix(in_oklab,var(--foreground)_32%,transparent)]",
              "not-forced-colors:dark:hover:after:bg-(--color-gray-500) dark:hover:[--handle-lift:color-mix(in_oklab,var(--color-black)_45%,transparent)] dark:hover:[--switch-thumb-edge:color-mix(in_oklab,var(--foreground)_26%,transparent)] dark:hover:[--switch-thumb-ring:color-mix(in_oklab,var(--foreground)_26%,transparent)]",
            ),
        handlePlace[position],
        className,
      )}
      {...drag}
      {...props}
    />
  )
}

type CropImageOptions = {
  /** The file type to write. */
  type?: "image/png" | "image/jpeg" | "image/webp"
  /** 0 to 1, for JPEG and WebP. */
  quality?: number
}

/**
 * Cuts a crop out of a picture, in the browser, and gives the result as a Blob to
 * upload or show. Pass the same `src` as the cropper's, or an image element.
 */
async function cropImage(source: string | HTMLImageElement, crop: Crop, { type = "image/png", quality }: CropImageOptions = {}): Promise<Blob> {
  const image =
    typeof source === "string"
      ? await new Promise<HTMLImageElement>((resolve, reject) => {
          const node = new Image()
          // Without this a picture from another site taints the canvas, and the browser hands nothing back.
          node.crossOrigin = "anonymous"
          node.onload = () => resolve(node)
          node.onerror = () => reject(new Error(`cropImage: could not load ${source}`))
          node.src = source
        })
      : source
  const canvas = document.createElement("canvas")
  canvas.width = crop.width
  canvas.height = crop.height
  const context = canvas.getContext("2d")
  if (!context) throw new Error("cropImage: this browser gave no 2D canvas")
  context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height)
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("cropImage: the canvas gave no file"))), type, quality))
}

export { cropImage, ImageCropper, ImageCropperGrid, ImageCropperHandle, ImageCropperImage, ImageCropperSelection, ImageCropperViewport }
export type { Crop }
