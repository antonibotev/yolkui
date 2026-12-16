// Checks a React example renders on a server and the browser takes over that HTML
// without a mismatch. Adapted from Vercel UI SDK's checkServer (`LICENSE` here):
// theirs renders a primitive's parts with the DOM, the clock and randomness taken
// away and reports each read; ours renders with the browser's globals taken away,
// then hydrates that HTML the way a browser does, in another language and another
// time zone than the server's, and reports what React says did not match.
import * as React from "react"
import { renderToString } from "react-dom/server"
import { hydrateRoot } from "react-dom/client"
import { act } from "@testing-library/react"

import { settle } from "./input"

// What a server has none of. Reading one while rendering is not a problem by itself
// (`typeof window` is how code tells the two apart); rendering something else from it is.
const browserGlobals = ["window", "document", "navigator", "location", "localStorage", "sessionStorage", "matchMedia", "self"]

function withoutBrowser<T>(run: () => T) {
  const restores: (() => void)[] = []
  for (const name of browserGlobals) {
    const saved = Object.getOwnPropertyDescriptor(globalThis, name)
    if (saved && saved.configurable === false) continue
    Object.defineProperty(globalThis, name, { configurable: true, get: () => undefined })
    restores.push(() => (saved ? Object.defineProperty(globalThis, name, saved) : delete (globalThis as Record<string, unknown>)[name]))
  }
  try {
    return run()
  } finally {
    restores.reverse().forEach((restore) => restore())
  }
}

// Formatting with no locale named uses the runtime's own: the server's is en-US,
// a visitor's browser may be anything. The browser side formats as bg-BG.
const browserLocale = "bg-BG"

function inBrowserLocale<T>(run: () => T) {
  const restores: (() => void)[] = []
  const pick = (locales: unknown) => (locales === undefined ? browserLocale : locales)
  for (const name of ["NumberFormat", "DateTimeFormat", "PluralRules", "RelativeTimeFormat", "ListFormat", "Collator"] as const) {
    const Original = Intl[name] as unknown as new (locales?: unknown, options?: unknown) => object
    if (!Original) continue
    const Wrapped = function (this: unknown, locales?: unknown, options?: unknown) {
      return new Original(pick(locales), options)
    } as unknown as typeof Original
    Object.assign(Wrapped, Original)
    Wrapped.prototype = Original.prototype
    ;(Intl as Record<string, unknown>)[name] = Wrapped
    restores.push(() => ((Intl as Record<string, unknown>)[name] = Original))
  }
  const methods: [object, string][] = [
    [Number.prototype, "toLocaleString"],
    [Date.prototype, "toLocaleString"],
    [Date.prototype, "toLocaleDateString"],
    [Date.prototype, "toLocaleTimeString"],
  ]
  for (const [target, name] of methods) {
    const original = (target as Record<string, (...args: unknown[]) => string>)[name]
    ;(target as Record<string, unknown>)[name] = function (this: unknown, locales?: unknown, options?: unknown) {
      return original.call(this, pick(locales), options)
    }
    restores.push(() => ((target as Record<string, unknown>)[name] = original))
  }
  try {
    return run()
  } finally {
    restores.reverse().forEach((restore) => restore())
  }
}

// The time zone a visitor may be in when the server is in UTC: UTC+14, so from
// 10:00 UTC on, "today" on the server is yesterday in the browser.
const serverZone = "UTC"
const browserZone = "Pacific/Kiritimati"

async function inZone<T>(zone: string, run: () => T | Promise<T>) {
  const before = process.env.TZ
  process.env.TZ = zone
  try {
    return await run()
  } finally {
    if (before === undefined) delete process.env.TZ
    else process.env.TZ = before
  }
}

const firstLines = (text: string, count = 60) => text.split("\n").slice(0, count).join("\n")

/**
 * Renders `element` as a server would (no `window`, `document` or `navigator`,
 * en-US, UTC), then hydrates that HTML as a browser would (bg-BG, UTC+14), and
 * reports a throw on the server, a hydration mismatch, or any other error React
 * recovers from. Returns the server HTML; throws one error that lists every problem.
 */
async function checkServer(element: () => React.ReactElement) {
  const problems: string[] = []
  let html = ""
  await inZone(serverZone, () => {
    try {
      html = withoutBrowser(() => renderToString(element()))
    } catch (error) {
      problems.push(`throws on the server: ${firstLines(String((error as Error).message), 3)}`)
    }
  })
  if (problems.length) throw new Error(`checkServer found 1 problem:\n- ${problems[0]}`)

  const container = document.createElement("div")
  container.innerHTML = html
  document.body.append(container)
  const logged: string[] = []
  const error = console.error
  console.error = (...args: unknown[]) => {
    const text = args.map(String).join(" ")
    if (/hydrat|did(n't| not) match|server rendered/i.test(text)) logged.push(text)
    else error(...args)
  }
  let root: ReturnType<typeof hydrateRoot> | undefined
  try {
    await inZone(browserZone, () =>
      inBrowserLocale(async () => {
        await act(async () => {
          root = hydrateRoot(container, element(), {
            onRecoverableError: (recovered) => {
              const cause = (recovered as Error & { cause?: unknown }).cause
              problems.push(firstLines(`${(recovered as Error).message}${cause ? `\n${String((cause as Error).message ?? cause)}` : ""}`))
            },
          })
        })
        await act(settle)
      }),
    )
  } finally {
    console.error = error
    act(() => root?.unmount())
    container.remove()
  }
  for (const text of logged) problems.push(firstLines(text))
  if (problems.length) {
    throw new Error(`checkServer found ${problems.length} problem${problems.length === 1 ? "" : "s"}:\n- ${problems.join("\n- ")}`)
  }
  return html
}

export { checkServer }
