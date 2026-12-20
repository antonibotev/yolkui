import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Carousel, type CarouselApi, CarouselContent, CarouselIndicators, CarouselItem, CarouselNext, CarouselPrevious, useCarousel } from "@/components/ui/carousel"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const slots = (container: Element, name: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot=${name}]`)]

// jsdom lays nothing out, and the engine places slides from what it measures: the
// window is 300 by 200, and each slide fills it, one after another along the axis.
let vertical = false
const place = (element: HTMLElement) => {
  if (element.dataset.slot !== "carousel-item") return 0
  return [...element.parentElement!.children].indexOf(element)
}
const observers: { callback: IntersectionObserverCallback; targets: Element[] }[] = []

beforeEach(() => {
  vertical = false
  observers.length = 0
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300)
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(200)
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    return vertical ? 0 : place(this) * 300
  })
  vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
    return vertical ? place(this) * 200 : 0
  })
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      entry: { callback: IntersectionObserverCallback; targets: Element[] }
      constructor(callback: IntersectionObserverCallback) {
        this.entry = { callback, targets: [] }
        observers.push(this.entry)
      }
      observe(target: Element) {
        this.entry.targets.push(target)
      }
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Tells the engine which slides show, as the browser's observer would. */
function show(...indexes: number[]) {
  act(() => {
    for (const { callback, targets } of observers) {
      callback(targets.map((target, index) => ({ target, isIntersecting: indexes.includes(index) }) as IntersectionObserverEntry), {} as IntersectionObserver)
    }
  })
}

type Props = React.ComponentProps<typeof Carousel> & { count?: number; item?: (index: number) => React.ComponentProps<typeof CarouselItem>; extra?: React.ReactNode }

function Numbers({ count = 4, item, extra, ...props }: Props) {
  return (
    <Carousel aria-label="Numbers" {...props}>
      <CarouselContent>
        {Array.from({ length: count }, (_, index) => (
          <CarouselItem key={index} {...item?.(index)}>
            Slide {index + 1}
            <a href={`#${index + 1}`}>Link {index + 1}</a>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      {extra}
    </Carousel>
  )
}

const previous = () => screen.getByRole("button", { name: "Previous slide" })
const next = () => screen.getByRole("button", { name: "Next slide" })

/** Renders and hands back the engine's API, which says where the carousel is. */
function setup(props: Props = {}) {
  let api: CarouselApi
  const view = render(<Numbers setApi={(value) => (api = value)} {...props} />)
  return { ...view, at: () => api!.selectedScrollSnap(), api: () => api! }
}

describe("Carousel", () => {
  describe("structure", () => {
    it("is a region that a screen reader calls a carousel", () => {
      const { container } = setup()
      const root = slot(container, "carousel")
      expect(root).toHaveAttribute("role", "region")
      expect(root).toHaveAttribute("aria-roledescription", "carousel")
      expect(screen.getByRole("region", { name: "Numbers" })).toBe(root)
    })

    it("renders shadcn's data-slot on every part", () => {
      const { container } = setup({ extra: <CarouselIndicators /> })
      for (const name of ["carousel", "carousel-content", "carousel-item", "carousel-previous", "carousel-next", "carousel-indicators", "carousel-indicator"]) {
        expect(slot(container, name), name).toBeInTheDocument()
      }
    })

    it("makes each slide a group that a screen reader calls a slide", () => {
      const { container } = setup()
      for (const item of slots(container, "carousel-item")) {
        expect(item).toHaveAttribute("role", "group")
        expect(item).toHaveAttribute("aria-roledescription", "slide")
      }
    })

    it("names each slide by its place among the slides", () => {
      const { container } = setup()
      expect(slots(container, "carousel-item").map((item) => item.getAttribute("aria-label"))).toEqual(["1 of 4", "2 of 4", "3 of 4", "4 of 4"])
    })

    it("keeps a slide's own aria-label or aria-labelledby", () => {
      const { container } = setup({ item: (index) => (index === 0 ? { "aria-label": "Welcome" } : index === 1 ? { "aria-labelledby": "title" } : {}) })
      const items = slots(container, "carousel-item")
      expect(items[0]).toHaveAttribute("aria-label", "Welcome")
      expect(items[1]).not.toHaveAttribute("aria-label")
      expect(items[2]).toHaveAttribute("aria-label", "3 of 4")
    })

    it("spaces horizontal slides with logical padding and a matching negative margin", () => {
      const { container } = setup()
      expect(slot(container, "carousel-content").firstElementChild).toHaveClass("flex", "-ms-4")
      expect(slot(container, "carousel-item")).toHaveClass("ps-4", "basis-full", "min-w-0", "shrink-0", "grow-0")
    })

    it("stacks vertical slides with padding above", () => {
      vertical = true
      const { container } = setup({ orientation: "vertical" })
      expect(slot(container, "carousel")).toHaveAttribute("data-orientation", "vertical")
      expect(slot(container, "carousel-content").firstElementChild).toHaveClass("flex-col", "-mt-4")
      expect(slot(container, "carousel-item")).toHaveClass("pt-4")
    })

    it("gives CarouselContent's className to the row of slides, not to the window", () => {
      const { container } = render(
        <Carousel aria-label="Numbers">
          <CarouselContent className="-ms-1" data-testid="row">
            <CarouselItem className="basis-1/3 ps-1">One</CarouselItem>
          </CarouselContent>
        </Carousel>,
      )
      expect(screen.getByTestId("row")).toHaveClass("-ms-1")
      expect(screen.getByTestId("row")).not.toHaveClass("-ms-4")
      expect(slot(container, "carousel-content")).toHaveClass("overflow-hidden")
      expect(slot(container, "carousel-item")).toHaveClass("basis-1/3", "ps-1")
    })

    it("passes className and other props to the root", () => {
      const { container } = setup({ className: "max-w-xs", id: "numbers" })
      expect(slot(container, "carousel")).toHaveClass("relative", "max-w-xs")
      expect(slot(container, "carousel")).toHaveAttribute("id", "numbers")
    })
  })

  describe("the buttons", () => {
    it("names the buttons Previous slide and Next slide", () => {
      setup()
      expect(previous()).toBeInTheDocument()
      expect(next()).toBeInTheDocument()
    })

    it("takes another name through aria-label", () => {
      render(
        <Carousel aria-label="Numbers">
          <CarouselContent>
            <CarouselItem>One</CarouselItem>
          </CarouselContent>
          <CarouselPrevious aria-label="Back" />
          <CarouselNext aria-label="Forward" />
        </Carousel>,
      )
      expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument()
      expect(screen.getByRole("button", { name: "Forward" })).toBeInTheDocument()
    })

    it("draws its chevron unless you pass children", () => {
      const { container } = render(
        <Carousel aria-label="Numbers">
          <CarouselContent>
            <CarouselItem>One</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext>Go on</CarouselNext>
        </Carousel>,
      )
      expect(slot(container, "carousel-previous").querySelector("svg")).toHaveAttribute("aria-hidden", "true")
      expect(slot(container, "carousel-next").querySelector("svg")).toBeNull()
      expect(slot(container, "carousel-next")).toHaveTextContent("Go on")
    })

    it("goes one slide on when Next is pressed and one back when Previous is", () => {
      const { at } = setup()
      fireEvent.click(next())
      expect(at()).toBe(1)
      fireEvent.click(next())
      expect(at()).toBe(2)
      fireEvent.click(previous())
      expect(at()).toBe(1)
    })

    it("keeps Previous in the Tab order at the first slide, with aria-disabled", () => {
      const { at } = setup()
      expect(previous()).toHaveAttribute("aria-disabled", "true")
      expect(previous()).not.toBeDisabled()
      expect(next()).not.toHaveAttribute("aria-disabled", "true")
      fireEvent.click(previous())
      expect(at()).toBe(0)
    })

    it("keeps Next focused and in the Tab order when it reaches the last slide", () => {
      const { at } = setup()
      next().focus()
      for (let step = 0; step < 3; step++) fireEvent.click(next())
      expect(at()).toBe(3)
      expect(next()).toHaveAttribute("aria-disabled", "true")
      expect(next()).not.toBeDisabled()
      expect(next()).toHaveFocus()
      expect(previous()).not.toHaveAttribute("aria-disabled", "true")
    })

    it("never stops either button when the carousel loops", () => {
      const { at } = setup({ opts: { loop: true } })
      expect(previous()).not.toHaveAttribute("aria-disabled", "true")
      fireEvent.click(previous())
      expect(at()).toBe(3)
      fireEvent.click(next())
      expect(at()).toBe(0)
    })

    it("is an outline icon button of the small size, and takes a Button's props", () => {
      const { container } = render(
        <Carousel aria-label="Numbers">
          <CarouselContent>
            <CarouselItem>One</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext variant="ghost" size="icon" className="end-2" />
        </Carousel>,
      )
      expect(slot(container, "carousel-previous")).toHaveAttribute("data-variant", "outline")
      expect(slot(container, "carousel-previous")).toHaveClass("size-8", "-start-12", "absolute")
      expect(slot(container, "carousel-next")).toHaveAttribute("data-variant", "ghost")
      expect(slot(container, "carousel-next")).toHaveClass("size-9", "end-2")
    })

    it("puts the buttons above and below a vertical carousel", () => {
      vertical = true
      const { container } = setup({ orientation: "vertical" })
      expect(slot(container, "carousel-previous")).toHaveClass("-top-12")
      expect(slot(container, "carousel-next")).toHaveClass("-bottom-12")
    })

    it("changes the slide at once when the system asks for reduced motion", () => {
      vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))
      const { api } = setup()
      const scrollNext = vi.spyOn(api(), "scrollNext")
      fireEvent.click(next())
      expect(scrollNext).toHaveBeenCalledWith(true)
      expect(api().selectedScrollSnap()).toBe(1)
    })

    it("glides to the next slide otherwise", () => {
      const { api } = setup()
      const scrollNext = vi.spyOn(api(), "scrollNext")
      fireEvent.click(next())
      expect(scrollNext).toHaveBeenCalledWith(false)
    })
  })

  describe("the keyboard", () => {
    const press = (element: Element, key: string, init: KeyboardEventInit = {}) => fireEvent.keyDown(element, { key, ...init })

    it("goes on with ArrowRight and back with ArrowLeft while focus is inside", () => {
      const { at } = setup()
      press(next(), "ArrowRight")
      expect(at()).toBe(1)
      press(next(), "ArrowLeft")
      expect(at()).toBe(0)
    })

    it("uses ArrowDown and ArrowUp in a vertical carousel, and leaves ArrowRight alone", () => {
      vertical = true
      const { at } = setup({ orientation: "vertical" })
      press(next(), "ArrowRight")
      expect(at()).toBe(0)
      press(next(), "ArrowDown")
      expect(at()).toBe(1)
      press(next(), "ArrowUp")
      expect(at()).toBe(0)
    })

    it("leaves ArrowDown alone in a horizontal carousel, so the page scrolls", () => {
      const { at } = setup()
      expect(press(next(), "ArrowDown")).toBe(true)
      expect(at()).toBe(0)
    })

    it("swaps the arrows right to left: ArrowLeft goes on", () => {
      let api: CarouselApi
      render(
        <DirectionProvider direction="rtl">
          <Numbers setApi={(value) => (api = value)} />
        </DirectionProvider>,
      )
      press(next(), "ArrowRight")
      expect(api!.selectedScrollSnap()).toBe(0)
      press(next(), "ArrowLeft")
      expect(api!.selectedScrollSnap()).toBe(1)
      press(next(), "ArrowRight")
      expect(api!.selectedScrollSnap()).toBe(0)
    })

    it("tells the engine the direction of the DirectionProvider", () => {
      let api: CarouselApi
      render(
        <DirectionProvider direction="rtl">
          <Numbers setApi={(value) => (api = value)} />
        </DirectionProvider>,
      )
      expect(api!.internalEngine().options.direction).toBe("rtl")
    })

    it("follows opts.direction when it is set, as pasted shadcn code sets it", () => {
      const { at, api } = setup({ opts: { direction: "rtl" } })
      expect(api().internalEngine().options.direction).toBe("rtl")
      press(next(), "ArrowLeft")
      expect(at()).toBe(1)
    })

    it("prevents the page from scrolling on an arrow it handles", () => {
      setup()
      expect(press(next(), "ArrowRight")).toBe(false)
    })

    it("leaves the arrows to a text field inside a slide", () => {
      const { at } = setup({ extra: <input aria-label="Email" /> })
      expect(press(screen.getByLabelText("Email"), "ArrowRight")).toBe(true)
      expect(at()).toBe(0)
    })

    it("leaves the arrows to a widget inside a slide that moves by them", () => {
      const { at } = setup({
        extra: (
          <div role="tablist" aria-label="Views">
            <button role="tab" aria-selected="true">
              One
            </button>
          </div>
        ),
      })
      press(screen.getByRole("tab"), "ArrowRight")
      expect(at()).toBe(0)
    })

    it("does nothing when a part inside already handled the key", () => {
      const { at } = setup({ extra: <button onKeyDown={(event) => event.preventDefault()}>Own keys</button> })
      press(screen.getByRole("button", { name: "Own keys" }), "ArrowRight")
      expect(at()).toBe(0)
    })

    it("ignores an arrow pressed with a modifier key", () => {
      const { at } = setup()
      for (const init of [{ altKey: true }, { ctrlKey: true }, { metaKey: true }, { shiftKey: true }]) press(next(), "ArrowRight", init)
      expect(at()).toBe(0)
    })

    it("calls your onKeyDown first, and stops when it prevents the default", () => {
      const onKeyDown = vi.fn((event: React.KeyboardEvent) => {
        if (event.key === "ArrowRight") event.preventDefault()
      })
      const { at } = setup({ onKeyDown })
      press(next(), "ArrowRight")
      expect(onKeyDown).toHaveBeenCalledTimes(1)
      expect(at()).toBe(0)
      press(next(), "ArrowLeft")
      expect(onKeyDown).toHaveBeenCalledTimes(2)
    })
  })

  describe("slides out of view", () => {
    it("keeps every slide reachable until the engine has measured", () => {
      const { container } = setup()
      for (const item of slots(container, "carousel-item")) expect(item).not.toHaveAttribute("inert")
    })

    it("makes the slides that do not show inert, so Tab and a screen reader skip them", () => {
      const { container } = setup()
      show(0)
      const items = slots(container, "carousel-item")
      expect(items.map((item) => item.hasAttribute("inert"))).toEqual([false, true, true, true])
      expect(items[0]).toHaveAttribute("data-in-view")
      expect(items[1]).toHaveAttribute("data-hidden")
    })

    it("follows the slides as they come into view", () => {
      const { container } = setup()
      show(0)
      show(1, 2)
      expect(slots(container, "carousel-item").map((item) => item.hasAttribute("inert"))).toEqual([true, false, false, true])
    })

    it("moves focus to the window of slides when the slide that holds it leaves the view", () => {
      const { container } = setup()
      show(0)
      screen.getByRole("link", { name: "Link 1" }).focus()
      show(1)
      expect(slot(container, "carousel-content")).toHaveFocus()
      expect(slot(container, "carousel-content")).toHaveAttribute("tabindex", "-1")
    })

    it("leaves focus alone when it is not in the slide that leaves", () => {
      setup()
      show(0)
      next().focus()
      show(1)
      expect(next()).toHaveFocus()
    })

    it("asks the engine to count a slide as showing only when part of it does", () => {
      const { api } = setup()
      expect(api().internalEngine().options.inViewThreshold).toBe(0.01)
    })
  })

  describe("announcements", () => {
    const autoplay = (playing: boolean) => ({ name: "autoplay", options: {}, init() {}, destroy() {}, isPlaying: () => playing })

    it("lets a screen reader say the slide that arrives", () => {
      const { container } = setup()
      expect(slot(container, "carousel-content")).toHaveAttribute("aria-live", "polite")
      expect(slot(container, "carousel-content")).toHaveAttribute("aria-atomic", "false")
    })

    it("stays quiet while an autoplay plugin moves the slides", () => {
      const { container } = setup({ plugins: [autoplay(true)] })
      expect(slot(container, "carousel-content")).toHaveAttribute("aria-live", "off")
    })

    it("speaks again when the plugin reports that it stopped, and goes quiet when it plays", () => {
      const { container, api } = setup({ plugins: [autoplay(true)] })
      const emit = api().emit as (name: string) => void
      act(() => emit("autoplay:stop"))
      expect(slot(container, "carousel-content")).toHaveAttribute("aria-live", "polite")
      act(() => emit("autoplay:play"))
      expect(slot(container, "carousel-content")).toHaveAttribute("aria-live", "off")
    })
  })

  describe("CarouselIndicators", () => {
    const dots = () => screen.getAllByRole("button", { name: /^Slide \d$/ })

    it("draws one dot for each stop, in a named group", () => {
      setup({ extra: <CarouselIndicators /> })
      expect(screen.getByRole("group", { name: "Choose slide" })).toBeInTheDocument()
      expect(dots().map((dot) => dot.getAttribute("aria-label"))).toEqual(["Slide 1", "Slide 2", "Slide 3", "Slide 4"])
    })

    it("marks the dot of the slide that shows as current, and no other", () => {
      setup({ extra: <CarouselIndicators /> })
      expect(dots().map((dot) => dot.getAttribute("aria-current"))).toEqual(["true", null, null, null])
      expect(dots()[0]).toHaveAttribute("aria-disabled", "true")
      expect(dots()[0]).toHaveAttribute("data-current")
      expect(dots()[1]).not.toHaveAttribute("aria-disabled", "true")
    })

    it("goes to a slide when its dot is pressed", () => {
      const { at } = setup({ extra: <CarouselIndicators /> })
      fireEvent.click(dots()[2])
      expect(at()).toBe(2)
      expect(dots().map((dot) => dot.getAttribute("aria-current"))).toEqual([null, null, "true", null])
    })

    it("follows the Next button", () => {
      setup({ extra: <CarouselIndicators /> })
      fireEvent.click(next())
      expect(dots()[1]).toHaveAttribute("aria-current", "true")
    })

    it("keeps every dot a real button that stays in the Tab order", () => {
      setup({ extra: <CarouselIndicators /> })
      for (const dot of dots()) {
        expect(dot).toHaveAttribute("type", "button")
        expect(dot).not.toBeDisabled()
      }
    })

    it("names the dots and the group in your words", () => {
      setup({ extra: <CarouselIndicators aria-label="Pick a photo" getLabel={(index) => `Photo ${index + 1}`} /> })
      expect(screen.getByRole("group", { name: "Pick a photo" })).toBeInTheDocument()
      expect(screen.getAllByRole("button", { name: /^Photo \d$/ })).toHaveLength(4)
    })
  })

  describe("the API", () => {
    it("hands Embla's API to setApi", () => {
      const { api } = setup()
      expect(typeof api().scrollTo).toBe("function")
      expect(api().scrollSnapList()).toHaveLength(4)
    })

    it("passes opts to the engine", () => {
      const { api } = setup({ opts: { loop: true, align: "start" } })
      expect(api().internalEngine().options).toMatchObject({ loop: true, align: "start", axis: "x" })
    })

    it("sets the engine's axis from orientation, whatever opts says", () => {
      vertical = true
      const { api } = setup({ orientation: "vertical", opts: { axis: "x" } })
      expect(api().internalEngine().options.axis).toBe("y")
    })

    it("gives a part of your own the state through useCarousel", () => {
      function Counter() {
        const { selected, snaps, canScrollPrev, canScrollNext, orientation } = useCarousel()
        return <p data-testid="counter">{`${selected + 1} of ${snaps} ${canScrollPrev} ${canScrollNext} ${orientation}`}</p>
      }
      setup({ extra: <Counter /> })
      expect(screen.getByTestId("counter")).toHaveTextContent("1 of 4 false true horizontal")
      fireEvent.click(next())
      expect(screen.getByTestId("counter")).toHaveTextContent("2 of 4 true true horizontal")
    })

    it("throws when a part is used outside a Carousel", () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {})
      expect(() => render(<CarouselItem />)).toThrow("useCarousel must be used within a <Carousel />")
      error.mockRestore()
    })
  })

  describe("development warnings", () => {
    const frame = () => act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))

    it("warns when nothing names the carousel", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <Carousel>
          <CarouselContent>
            <CarouselItem>One</CarouselItem>
          </CarouselContent>
        </Carousel>,
      )
      await frame()
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("Carousel: give it a name"))
    })

    it("stays quiet when aria-label or aria-labelledby names it", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      setup()
      render(
        <Carousel aria-labelledby="title">
          <CarouselContent>
            <CarouselItem>One</CarouselItem>
          </CarouselContent>
        </Carousel>,
      )
      await frame()
      expect(warn).not.toHaveBeenCalled()
    })
  })

  describe("accessibility", () => {
    it("has no axe violations at rest, with dots", async () => {
      const { container } = setup({ extra: <CarouselIndicators /> })
      await expectNoA11yViolations(container)
    })

    it("has no axe violations with slides out of view and a button stopped", async () => {
      const { container } = setup({ extra: <CarouselIndicators /> })
      show(0)
      await expectNoA11yViolations(container)
    })

    it("has no axe violations in a vertical carousel", async () => {
      vertical = true
      const { container } = setup({ orientation: "vertical" })
      await expectNoA11yViolations(container)
    })
  })

  describe("examples", () => {
    const names = Object.keys(examples).filter((name) => name.startsWith("carousel-"))

    it("has the nine examples of the docs page", () => {
      expect(names.sort()).toEqual(["carousel-api", "carousel-autoplay", "carousel-demo", "carousel-indicators", "carousel-loop", "carousel-orientation", "carousel-rtl", "carousel-size", "carousel-spacing"])
    })

    for (const name of ["carousel-api", "carousel-autoplay", "carousel-demo", "carousel-indicators", "carousel-loop", "carousel-orientation", "carousel-rtl", "carousel-size", "carousel-spacing"] as const) {
      it(`renders ${name} with a name and no axe violations`, async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
        const Example = examples[name]
        const { container, unmount } = render(<Example />)
        expect(slot(container, "carousel")).toHaveAttribute("aria-label")
        await expectNoA11yViolations(container)
        expect(warn).not.toHaveBeenCalled()
        unmount()
      })
    }

    it("changes the autoplay example's button to say what it will do", () => {
      render(React.createElement(examples["carousel-autoplay"]))
      const button = screen.getByRole("button", { name: "Stop slide rotation" })
      fireEvent.click(button)
      expect(screen.getByRole("button", { name: "Start slide rotation" })).toBeInTheDocument()
      fireEvent.click(screen.getByRole("button", { name: "Start slide rotation" }))
      expect(screen.getByRole("button", { name: "Stop slide rotation" })).toBeInTheDocument()
    })

    it("names the right-to-left example's parts in Arabic", () => {
      render(React.createElement(examples["carousel-rtl"]))
      expect(screen.getByRole("region", { name: "أرقام" })).toBeInTheDocument()
      expect(screen.getByRole("button", { name: "الشريحة التالية" })).toBeInTheDocument()
      expect(screen.getByRole("group", { name: "اختر شريحة" })).toBeInTheDocument()
    })
  })
})
