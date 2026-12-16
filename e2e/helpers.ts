import { expect, type Locator, type Page } from "@playwright/test"

export type Theme = "light" | "dark"

/** Opens the playground in a theme, set before the first paint as a returning visitor's would be. */
export async function open(page: Page, theme: Theme = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto("/playground")
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** The playground section under an h2 with this text. */
export function section(page: Page, title: string): Locator {
  return page.locator("section").filter({ has: page.getByRole("heading", { level: 2, name: title, exact: true }) })
}

export function css(locator: Locator, property: string, pseudo?: string) {
  return locator.evaluate(
    (el, [p, ps]) => getComputedStyle(el, ps ?? null).getPropertyValue(p),
    [property, pseudo] as const,
  )
}

/** A CSS colour as the browser resolves it, so token values compare with computed ones. */
export function resolveColor(page: Page, value: string) {
  return page.evaluate((v) => {
    const probe = document.createElement("div")
    probe.style.color = v
    document.body.append(probe)
    const out = getComputedStyle(probe).color
    probe.remove()
    return out
  }, value)
}

/**
 * Presses the Menu key on the focused element. A browser answers it with a contextmenu
 * event at the element (Chromium, and Firefox on Windows and Linux), but Playwright's
 * Firefox and WebKit send only the keydown; there the same event is fired by hand, as
 * the browser would: button 0, no pointer held, at the element's middle.
 */
export async function pressMenuKey(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __menuKey?: boolean; __menuKeyListener?: () => void }
    w.__menuKey = false
    w.__menuKeyListener = () => (w.__menuKey = true)
    window.addEventListener("contextmenu", w.__menuKeyListener, { capture: true })
  })
  await page.keyboard.press("ContextMenu")
  await page.evaluate(() => {
    const w = window as unknown as { __menuKey?: boolean; __menuKeyListener?: () => void }
    window.removeEventListener("contextmenu", w.__menuKeyListener!, { capture: true })
    if (w.__menuKey) return
    const el = document.activeElement as HTMLElement
    const r = el.getBoundingClientRect()
    el.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true, composed: true, view: window, button: 0, buttons: 0, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }),
    )
  })
}

/**
 * Hovers an item in a list or menu. Base UI skips a mouse move with no movement in
 * WebKit (Safari fires them when a list scrolls under a still pointer, mui/base-ui#4002),
 * and Playwright's WebKit reports every move as movementX and movementY 0, so a hover
 * never lights an item there. A real mouse moves, so after the hover one move with
 * movement is sent at the element's middle (the other engines already had one).
 */
export async function hoverItem(locator: Locator) {
  await locator.hover()
  await locator.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const at = { bubbles: true, cancelable: true, composed: true, view: window, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, movementX: 1, movementY: 1 }
    el.dispatchEvent(new PointerEvent("pointermove", { ...at, pointerType: "mouse", isPrimary: true }))
    el.dispatchEvent(new MouseEvent("mousemove", at))
  })
}

/**
 * Waits until React has hydrated this element (it carries React's props key). On a slow
 * runner a click or a key before then lands on the server's HTML and nothing answers it.
 */
export async function hydrated(locator: Locator) {
  // Polled from the test, not inside the page: a wait inside the page stops when its timers do.
  await expect.poll(() => locator.first().evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps$")))).toBe(true)
}


/**
 * Waits until a page of calendar examples has hydrated: the demo picks today only then
 * (its HTML leaves the day out, so it never depends on the server's clock).
 */
export async function calendarsReady(page: Page) {
  await page.locator('[data-variant="demo"] [data-selected-single]').waitFor()
}
