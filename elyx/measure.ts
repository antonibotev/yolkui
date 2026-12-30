/**
 * Elyx has no layout while the code runs, so every element measures 100 by 20, and
 * Recharts drew each chart at that size. This hands a chart the size its classes ask
 * for. Every other element keeps the size Elyx gives it.
 */
const WIDTHS: Record<string, number> = { xs: 320, sm: 384, md: 448, lg: 512, xl: 576, "2xl": 672 }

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
      const own = classes.map((name) => /^h-(\d+)$/.exec(name)).find(Boolean)
      if (own) height = Number(own[1]) * 4
    }
    // The heading or the legend over the plot, and the space under it.
    if (slot === "chart") {
      const before = [...(node.parentElement?.children ?? [])].filter((child) => child !== node && child.localName === "div")
      if (before.length) above = 24 + (before.some((child) => String(child.innerHTML ?? "").includes("text-h3")) ? 48 : 16)
    }
    const max = classes.map((name) => /^max-w-(\w+)$/.exec(name)).find((match) => match && match[1] in WIDTHS)
    if (max) width = WIDTHS[max[1]]
  }
  if (square) {
    const side = height || (target.closest?.('[data-slot="donut-chart"]') ? 176 : width)
    return { width: side, height: side }
  }
  return width && height ? { width, height: height - above } : null
}

// Recharts asks for an element's style right before it reads the size, and Elyx's own
// element class is out of reach, so the size goes on the chart's element at that point.
const getStyle = window.getComputedStyle
window.getComputedStyle = (element, pseudo) => {
  if (String(element.getAttribute("class") ?? "").includes("recharts-responsive-container")) {
    const size = chartSize(element)
    if (size) {
      Object.defineProperty(element, "clientWidth", { configurable: true, value: size.width })
      Object.defineProperty(element, "clientHeight", { configurable: true, value: size.height })
    }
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
