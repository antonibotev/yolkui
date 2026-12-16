// Checks a widget's horizontal arrows follow the reading direction: right to left,
// ArrowLeft does what ArrowRight does left to right, and the other way around.
// Adapted from Vercel UI SDK's checkDirection (`LICENSE` here): theirs mounts a
// primitive from markup with only `dir` on the page; ours renders a React example
// inside Base UI's DirectionProvider and `dir`, as an RTL app sets both.
import * as React from "react"
import { act, render } from "@testing-library/react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import { accessibleName, roleOf } from "./accessible-name"
import { keys, settle } from "./input"

type Dir = "ltr" | "rtl"

// Attributes that say what a widget holds; ids and positions are left out.
const stateAttributes = ["aria-checked", "aria-selected", "aria-pressed", "aria-valuenow", "aria-expanded", "aria-current"]

// What focus is on and what every stateful element in the page says, in the page's
// order. Portaled popups are in <body> too, so the whole body is read.
function outcome() {
  const focused = document.activeElement
  const focus = focused && focused !== document.body ? `${roleOf(focused) ?? focused.tagName.toLowerCase()} "${accessibleName(focused)}"` : "nothing"
  const selector = stateAttributes.map((name) => `[${name}]`).join(", ")
  const state = [...document.body.querySelectorAll(selector)]
    .map((el) => `${roleOf(el) ?? el.tagName.toLowerCase()} "${accessibleName(el)}" ${stateAttributes.map((name) => el.getAttribute(name) ?? "").join("|")}`)
    .join("\n")
  return { focus, state }
}

async function press(Example: React.ComponentType, find: (container: HTMLElement) => Element | undefined, dir: Dir, key: string) {
  const html = document.documentElement
  const before = html.getAttribute("dir")
  html.setAttribute("dir", dir)
  const view = render(
    <DirectionProvider direction={dir}>
      <div dir={dir}>
        <Example />
      </div>
    </DirectionProvider>,
  )
  try {
    await act(settle)
    const root = find(view.container)
    if (!root) throw new Error(`checkDirection found no widget ${dir === "ltr" ? "left to right" : "right to left"}`)
    await act(() => keys(document, ["Tab"], root))
    const start = outcome()
    await act(() => keys(document, [key]))
    return { start, end: outcome() }
  } finally {
    view.unmount()
    if (before === null) html.removeAttribute("dir")
    else html.setAttribute("dir", before)
  }
}

/**
 * Renders an example left to right and right to left, Tabs into the widget `find`
 * returns, and presses each horizontal arrow, checking ArrowLeft right to left does
 * what ArrowRight does left to right (focus and every aria state in the page), and
 * the other way around. Fails too when ArrowRight does nothing, since there is
 * nothing to check. Throws one error that lists every problem.
 */
async function checkDirection(Example: React.ComponentType, find: (container: HTMLElement) => Element | undefined) {
  const problems: string[] = []
  for (const [forward, mirrored] of [
    ["ArrowRight", "ArrowLeft"],
    ["ArrowLeft", "ArrowRight"],
  ]) {
    const ltr = await press(Example, find, "ltr", forward)
    const rtl = await press(Example, find, "rtl", mirrored)
    const moved = ltr.end.focus !== ltr.start.focus || ltr.end.state !== ltr.start.state
    if (forward === "ArrowRight" && !moved) {
      problems.push("ArrowRight changes nothing left to right, so there's no direction to check")
      break
    }
    if (rtl.start.focus !== ltr.start.focus) {
      problems.push(`Tab right to left focuses ${rtl.start.focus}, where left to right it focuses ${ltr.start.focus}`)
      break
    }
    if (rtl.end.focus !== ltr.end.focus) {
      problems.push(`${mirrored} right to left focuses ${rtl.end.focus}, where ${forward} left to right focuses ${ltr.end.focus}`)
    }
    if (rtl.end.state !== ltr.end.state) {
      const differs = rtl.end.state.split("\n").filter((line) => !ltr.end.state.split("\n").includes(line))
      problems.push(`${mirrored} right to left leaves ${differs.join("; ") || "a different state"}, unlike ${forward} left to right`)
    }
  }
  if (problems.length) {
    throw new Error(`checkDirection found ${problems.length} problem${problems.length === 1 ? "" : "s"}:\n- ${problems.join("\n- ")}`)
  }
}

export { checkDirection }
