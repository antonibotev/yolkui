import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"

// Vitest runs without globals, so Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup()
})

// jsdom has no matchMedia. An example that reads a media query (a Dialog on a wide
// screen, a Drawer on a phone) gets a phone: every query answers no.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}

// jsdom has no ResizeObserver, and Resizable's engine builds one as it mounts.
// Nothing has a size in jsdom, so this one never reports.
if (typeof window !== "undefined" && !window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

// jsdom has no IntersectionObserver, and Carousel's engine builds one to learn which
// slides show. Nothing has a place in jsdom, so this one never reports.
if (typeof window !== "undefined" && !window.IntersectionObserver) {
  window.IntersectionObserver = class {
    root = null
    rootMargin = ""
    thresholds = []
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
}

// With a ResizeObserver in place, Base UI's Scroll Area goes on to ask its viewport
// for running animations, which jsdom does not have. Only that viewport gets the
// method: Base UI waits for animations wherever an element has it, and every other
// component's tests count on jsdom having none.
if (typeof Element !== "undefined" && !("getAnimations" in Element.prototype)) {
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    get(this: Element) {
      return this.matches("[data-slot=scroll-area-viewport]") ? () => [] : undefined
    },
  })
}

// Recharts draws nothing in a container that measures zero, and jsdom lays nothing
// out: its container reads as 320 by 200 here, so every chart example draws.
if (typeof Element !== "undefined") {
  for (const [property, size] of [
    ["clientWidth", 320],
    ["clientHeight", 200],
  ] as const) {
    const original = Object.getOwnPropertyDescriptor(Element.prototype, property)
    Object.defineProperty(Element.prototype, property, {
      configurable: true,
      get(this: Element) {
        return this.classList.contains("recharts-responsive-container") ? size : (original?.get?.call(this) ?? 0)
      },
    })
  }
}
