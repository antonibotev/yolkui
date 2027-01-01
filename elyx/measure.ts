/**
 * Elyx has no layout while the code runs, so every element measures 100 by 20, and
 * Recharts drew each chart at that size. This hands a chart the size its classes ask
 * for (h-76, w-60, max-w-xl), and 448 pixels across, 16 by 9, when they ask for none.
 * Slider places its thumb by the size of its track, so the track gets its size too.
 * Every other element keeps the size Elyx gives it.
 */
const WIDTHS: Record<string, number> = { xs: 320, sm: 384, md: 448, lg: 512, xl: 576, "2xl": 672 }

/** The pixels a class such as h-76 or h-[300px] asks for, or 0. */
function pixels(classes: string[], side: "h" | "w") {
  for (const name of classes) {
    const match = /^([hw])-(?:(\d+)|\[(\d+)px\])$/.exec(name)
    if (match?.[1] === side) return match[2] ? Number(match[2]) * 4 : Number(match[3])
  }
  return 0
}

function chartSize(target: Element) {
  let width = 0
  let height = 0
  let square = false
  let above = 0
  for (let node: Element | null = target; node && !width; node = node.parentElement) {
    const classes = String(node.getAttribute("class") ?? "").split(/\s+/)
    const slot = node.getAttribute("data-slot") ?? ""
    square ||= classes.includes("aspect-square")
    if (!height) {
      height = pixels(classes, "h")
    }
    // The heading or the legend over the plot, and the space under it.
    if (slot === "chart") {
      const before = [...(node.parentElement?.children ?? [])].filter((child) => child !== node && child.localName === "div")
      if (before.length) above = 24 + (before.some((child) => String(child.innerHTML ?? "").includes("text-h3")) ? 48 : 16)
    }
    const max = classes.map((name) => /^max-w-(\w+)$/.exec(name)).find((match) => match && match[1] in WIDTHS)
    width = pixels(classes, "w") || (max ? WIDTHS[max[1]] : 0)
  }
  if (square) {
    const side = height || (target.closest?.('[data-slot="donut-chart"]') ? 176 : width || WIDTHS.md)
    return { width: side, height: side }
  }
  width ||= WIDTHS.md
  return { width, height: height ? height - above : Math.round((width * 9) / 16) }
}

/** The track's and the thumb's size, from the slider's classes. */
function sliderSize(target: Element) {
  const slot = target.getAttribute("data-slot")
  if (slot === "slider-thumb") return { width: 20, height: 20 }
  if (slot !== "slider-control") return null
  const size = { width: 0, height: 0 }
  for (let node: Element | null = target.parentElement; node; node = node.parentElement) {
    const classes = String(node.getAttribute("class") ?? "").split(/\s+/)
    const max = classes.map((name) => /^max-w-(\w+)$/.exec(name)).find((match) => match && match[1] in WIDTHS)
    size.width ||= pixels(classes, "w") || (max ? WIDTHS[max[1]] : 0)
    size.height ||= pixels(classes, "h")
  }
  return { width: size.width || WIDTHS.md, height: size.height || 160 }
}

let measuring = false
/**
 * The root passes its first element here. Elyx's element class can only be reached
 * from a drawn element, and refs run in order, so this is in place before a slider measures.
 */
export function measureFrom(element: Element | null) {
  if (!element || measuring) return
  measuring = true
  const elements = Object.getPrototypeOf(element)
  const getRect = elements.getBoundingClientRect
  elements.getBoundingClientRect = function (this: Element) {
    const size = sliderSize(this)
    return size ? { ...size, x: 0, y: 0, top: 0, left: 0, right: size.width, bottom: size.height } : getRect.call(this)
  }
}

// Recharts asks for an element's style right before it reads the size, and Elyx's own
// element class is out of reach, so the size goes on the chart's element at that point.
const getStyle = window.getComputedStyle
window.getComputedStyle = (element, pseudo) => {
  if (String(element.getAttribute("class") ?? "").includes("recharts-responsive-container")) {
    const size = chartSize(element)
    Object.defineProperty(element, "clientWidth", { configurable: true, value: size.width })
    Object.defineProperty(element, "clientHeight", { configurable: true, value: size.height })
  }
  return getStyle.call(window, element, pseudo)
}

// Recharts starts its animation from nothing, and a board shows that first frame.
// With reduced motion a chart draws finished at once.
const match = window.matchMedia
window.matchMedia = (query) => {
  const result = match.call(window, query)
  return query.includes("prefers-reduced-motion") ? ({ ...result, matches: !query.includes("no-preference"), media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } as unknown as MediaQueryList) : result
}
