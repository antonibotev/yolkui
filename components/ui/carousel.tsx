"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselProps = {
  /** Embla's options: align, loop, slidesToScroll, dragFree and the rest. */
  opts?: CarouselOptions
  /** Embla plugins, such as embla-carousel-autoplay. */
  plugins?: CarouselPlugin
  /** `horizontal` moves sideways with ArrowLeft and ArrowRight, `vertical` up and down with ArrowUp and ArrowDown. */
  orientation?: "horizontal" | "vertical"
  /** Receives Embla's API once the carousel is ready: scrollTo, selectedScrollSnap, on("select") and the rest. */
  setApi?: (api: CarouselApi) => void
}

type CarouselState = {
  /** The snap the carousel rests on, from 0. */
  selected: number
  /** How many snaps there are. Slides that show together share one. */
  snaps: number
  canScrollPrev: boolean
  canScrollNext: boolean
  /** The slides, in order. */
  slides: HTMLElement[]
  /** The indexes of the slides that show, in whole or in part. */
  inView: number[]
  /** True while an autoplay plugin moves the slides by itself. */
  playing: boolean
}

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  scrollTo: (index: number) => void
  focusViewport: () => void
  setViewport: (node: HTMLElement | null) => void
} & CarouselState &
  CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

/** The carousel's state and Embla's API, for a part of your own: a counter, a pause button. */
function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

const empty: CarouselState = { selected: 0, snaps: 0, canScrollPrev: false, canScrollNext: false, slides: [], inView: [], playing: false }

const sameList = <T,>(a: T[], b: T[]) => a.length === b.length && a.every((item, index) => item === b[index])

// What Embla tells us it changed.
const changes = ["select", "reInit", "slidesInView", "slidesChanged"]

type Autoplay = { isPlaying?: () => boolean }

/** Embla keeps its state to itself and reports changes as events: this reads it into one object React can follow. */
function createStore(api: CarouselApi) {
  let last = empty
  // The autoplay plugin reports a start or a stop before its own isPlaying()
  // changes, so the event is the answer and isPlaying() only the first reading.
  let playing: boolean | undefined
  const on = api?.on as ((name: string, callback: () => void) => void) | undefined
  const off = api?.off as ((name: string, callback: () => void) => void) | undefined
  return {
    subscribe(notify: () => void) {
      const played = () => {
        playing = true
        notify()
      }
      const stopped = () => {
        playing = false
        notify()
      }
      for (const name of changes) on?.(name, notify)
      on?.("autoplay:play", played)
      on?.("autoplay:stop", stopped)
      return () => {
        for (const name of changes) off?.(name, notify)
        off?.("autoplay:play", played)
        off?.("autoplay:stop", stopped)
      }
    },
    read() {
      if (!api) return empty
      const autoplay = (api.plugins() as { autoplay?: Autoplay }).autoplay
      const next: CarouselState = {
        selected: api.selectedScrollSnap(),
        snaps: api.scrollSnapList().length,
        canScrollPrev: api.canScrollPrev(),
        canScrollNext: api.canScrollNext(),
        slides: api.slideNodes(),
        inView: api.slidesInView(),
        playing: playing ?? autoplay?.isPlaying?.() ?? false,
      }
      const same =
        next.selected === last.selected &&
        next.snaps === last.snaps &&
        next.canScrollPrev === last.canScrollPrev &&
        next.canScrollNext === last.canScrollNext &&
        next.playing === last.playing &&
        sameList(next.slides, last.slides) &&
        sameList(next.inView, last.inView)
      if (!same) last = next
      return last
    },
  }
}

const readEmpty = () => empty

// A key pressed in one of these belongs to it, not to the carousel.
const ownsArrows =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="slider"], [role="tablist"], [role="radiogroup"], [role="listbox"], [role="menu"], [role="menubar"], [role="tree"], [role="grid"], [role="toolbar"], [role="combobox"], [role="spinbutton"]'

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true

/**
 * Slides in a row that move one step at a time: by the Previous and Next buttons,
 * by a drag or a swipe, and by the arrow keys while focus is inside. Name it with
 * aria-label ("Featured products"), without the word "carousel": a screen reader
 * adds it.
 *
 * It stands on Embla Carousel: opts, plugins and setApi are Embla's own.
 */
function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  className,
  children,
  onKeyDown,
  ...props
}: React.ComponentProps<"div"> & CarouselProps) {
  const rtl = useDirection() === "rtl"
  const [carouselRef, api] = useEmblaCarousel(
    {
      direction: rtl ? "rtl" : "ltr",
      // A slide counts as showing once a hundredth of it does. At Embla's 0 the
      // slide that only touches the edge of the window counts too.
      inViewThreshold: 0.01,
      ...opts,
      axis: orientation === "horizontal" ? "x" : "y",
    },
    plugins,
  )
  const store = React.useMemo(() => createStore(api), [api])
  const state = React.useSyncExternalStore(store.subscribe, store.read, readEmpty)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const viewportRef = React.useRef<HTMLElement | null>(null)

  // With reduced motion the slide changes at once instead of gliding.
  const scrollPrev = React.useCallback(() => api?.scrollPrev(reducedMotion()), [api])
  const scrollNext = React.useCallback(() => api?.scrollNext(reducedMotion()), [api])
  const scrollTo = React.useCallback((index: number) => api?.scrollTo(index, reducedMotion()), [api])
  const setViewport = React.useCallback((node: HTMLElement | null) => {
    viewportRef.current = node
  }, [])
  const focusViewport = React.useCallback(() => viewportRef.current?.focus({ preventScroll: true }), [])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const owner = (event.target as HTMLElement).closest(ownsArrows)
    if (owner && owner !== event.currentTarget && event.currentTarget.contains(owner)) return

    const horizontal = orientation === "horizontal"
    // Embla's own direction option wins over the provider's, as it does for the scroll.
    const reversed = horizontal && (opts?.direction ?? (rtl ? "rtl" : "ltr")) === "rtl"
    const previous = horizontal ? (reversed ? "ArrowRight" : "ArrowLeft") : "ArrowUp"
    const next = horizontal ? (reversed ? "ArrowLeft" : "ArrowRight") : "ArrowDown"
    if (event.key === previous) {
      event.preventDefault()
      scrollPrev()
    } else if (event.key === next) {
      event.preventDefault()
      scrollNext()
    }
  }

  React.useEffect(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  // Nothing names the carousel: a screen reader says "carousel" and not what is in it.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const root = rootRef.current
      if (root && !root.hasAttribute("aria-label") && !root.hasAttribute("aria-labelledby")) {
        console.warn('Carousel: give it a name with aria-label or aria-labelledby, such as aria-label="Featured products".')
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <CarouselContext.Provider
      value={{ carouselRef, api, opts, plugins, setApi, orientation, scrollPrev, scrollNext, scrollTo, focusViewport, setViewport, ...state }}
    >
      <div
        ref={rootRef}
        onKeyDown={handleKeyDown}
        className={cn("relative font-sans", className)}
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        data-orientation={orientation}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

/**
 * The window the slides move behind. className and the other props go to the row
 * of slides inside it: set the space between slides there (-ms-4 beside ps-4 on
 * each CarouselItem), and a height when the carousel is vertical.
 */
function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { carouselRef, orientation, playing, setViewport } = useCarousel()

  // One function for the life of the part: a new one each render would take the
  // window away from the carousel and hand it back on every change.
  const ref = React.useCallback(
    (node: HTMLDivElement | null) => {
      carouselRef(node)
      setViewport(node)
    },
    [carouselRef, setViewport],
  )

  return (
    <div
      ref={ref}
      // A screen reader says the slide that arrives. While the slides move by
      // themselves it stays quiet, or it would talk over everything else.
      aria-live={playing ? "off" : "polite"}
      aria-atomic="false"
      // Focus lands here when the slide that held it moves out of sight.
      tabIndex={-1}
      className="overflow-hidden outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      data-slot="carousel-content"
    >
      <div className={cn("flex", orientation === "horizontal" ? "-ms-4" : "-mt-4 flex-col", className)} {...props} />
    </div>
  )
}

/**
 * One slide. It fills the carousel; a basis class shows several at once
 * (basis-1/3). A screen reader names it by its place ("2 of 5") unless you give it
 * an aria-label or aria-labelledby of its own.
 */
function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  const { orientation, slides, inView, focusViewport } = useCarousel()
  const [node, setNode] = React.useState<HTMLDivElement | null>(null)
  const index = node ? slides.indexOf(node) : -1
  // Embla reports nothing in view until it has measured; until then every slide stays reachable.
  const hidden = index >= 0 && inView.length > 0 && !inView.includes(index)
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined

  // Tab and a screen reader skip a slide that does not show: it is inert. That
  // would drop the focus it holds to the page, so the window of slides takes the
  // focus first, and Tab goes on from the carousel.
  React.useLayoutEffect(() => {
    if (!node) return
    if (hidden && node.contains(document.activeElement)) focusViewport()
    node.toggleAttribute("inert", hidden)
  }, [hidden, node, focusViewport])

  return (
    <div
      ref={setNode}
      role="group"
      aria-roledescription="slide"
      {...(!named && index >= 0 && { "aria-label": `${index + 1} of ${slides.length}` })}
      data-slot="carousel-item"
      {...(index >= 0 && { [hidden ? "data-hidden" : "data-in-view"]: "" })}
      className={cn("min-w-0 shrink-0 grow-0 basis-full", orientation === "horizontal" ? "ps-4" : "pt-4", className)}
      {...props}
    />
  )
}

// Lucide's shapes (lucide.dev, ISC License): the chevrons, turned to point up and down in a vertical carousel and mirrored right to left.
function Chevron({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="group-data-[orientation=horizontal]/carousel-button:rtl:-scale-x-100 group-data-[orientation=vertical]/carousel-button:rotate-90"
    >
      <path d={direction === "previous" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  )
}

/**
 * Goes one step back. At the first slide it stays in the Tab order and does
 * nothing, so focus does not jump away when you reach the start. Its name is
 * "Previous slide"; pass aria-label for another language.
 */
function CarouselPrevious({ className, variant = "outline", size = "icon-sm", children, ...props }: React.ComponentProps<typeof Button>) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()

  return (
    <Button
      data-slot="carousel-previous"
      data-orientation={orientation}
      variant={variant}
      size={size}
      className={cn(
        "group/carousel-button absolute touch-manipulation rounded-full",
        orientation === "horizontal" ? "inset-y-0 -start-12 my-auto" : "-top-12 left-1/2 -translate-x-1/2",
        className,
      )}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      aria-label="Previous slide"
      {...props}
    >
      {children ?? <Chevron direction="previous" />}
    </Button>
  )
}

/** Goes one step on. At the last slide it stays in the Tab order and does nothing. Its name is "Next slide"; pass aria-label for another language. */
function CarouselNext({ className, variant = "outline", size = "icon-sm", children, ...props }: React.ComponentProps<typeof Button>) {
  const { orientation, scrollNext, canScrollNext } = useCarousel()

  return (
    <Button
      data-slot="carousel-next"
      data-orientation={orientation}
      variant={variant}
      size={size}
      className={cn(
        "group/carousel-button absolute touch-manipulation rounded-full",
        orientation === "horizontal" ? "inset-y-0 -end-12 my-auto" : "-bottom-12 left-1/2 -translate-x-1/2",
        className,
      )}
      disabled={!canScrollNext}
      onClick={scrollNext}
      aria-label="Next slide"
      {...props}
    >
      {children ?? <Chevron direction="next" />}
    </Button>
  )
}

type CarouselIndicatorsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The name of each dot, from its number. The default is "Slide 1", "Slide 2". */
  getLabel?: (index: number) => string
}

/**
 * A row of dots, one for each stop of the carousel: they show where it is and go
 * to a slide when pressed. The dot of the slide that shows is wider, and a screen
 * reader says it is the current one. Each dot is a Tab stop, so leave them out
 * of a carousel with many slides.
 */
function CarouselIndicators({ className, getLabel = (index) => `Slide ${index + 1}`, "aria-label": label = "Choose slide", ...props }: CarouselIndicatorsProps) {
  const { snaps, selected, scrollTo } = useCarousel()

  return (
    <div role="group" aria-label={label} data-slot="carousel-indicators" className={cn("mt-2 flex min-h-6 flex-wrap items-center justify-center", className)} {...props}>
      {Array.from({ length: snaps }, (_, index) => {
        const current = index === selected
        return (
          <button
            key={index}
            type="button"
            aria-label={getLabel(index)}
            data-slot="carousel-indicator"
            {...(current && { "aria-current": "true" as const, "aria-disabled": true, "data-current": "" })}
            onClick={() => {
              if (!current) scrollTo(index)
            }}
            className="group/indicator flex h-6 cursor-pointer touch-manipulation items-center justify-center rounded-md px-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring focus-visible:outline-solid aria-disabled:cursor-default"
          >
            <span className="block h-2 w-2 rounded-full bg-muted-foreground/40 group-hover/indicator:bg-muted-foreground group-data-current/indicator:w-4 group-data-current/indicator:bg-foreground forced-colors:bg-[ButtonText] forced-colors:group-data-current/indicator:bg-[Highlight]" />
          </button>
        )
      })}
    </div>
  )
}

export { type CarouselApi, Carousel, CarouselContent, CarouselIndicators, CarouselItem, CarouselNext, CarouselPrevious, useCarousel }
