import type * as React from "react"
import { render } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { virtual } from "@guidepup/virtual-screen-reader"

// What a screen reader says, through Guidepup's virtual screen reader
// (ACCNAME, CORE-AAM and HTML-AAM over jsdom). It complements VoiceOver and
// NVDA, never replaces them: real readers differ in wording and verbosity.

type User = ReturnType<typeof userEvent.setup>

// The reader looks up aria-labelledby on a node's root after a mutation. A
// node React has just removed is its own root, and an Element has no
// getElementById, so the lookup throws. While a session runs, a detached root
// answers as a DocumentFragment would.
function patchDetachedRoots() {
  const proto = Element.prototype as Element & { getElementById?: (id: string) => Element | null }
  if (proto.getElementById) return () => {}
  proto.getElementById = function (id: string) {
    return this.querySelector(`#${CSS.escape(id)}`)
  }
  return () => {
    delete proto.getElementById
  }
}

const EDGES = new Set(["document", "end of document"])

async function said() {
  return (await virtual.spokenPhraseLog()).filter((phrase) => !EDGES.has(phrase))
}

async function session<T>(ui: React.ReactElement, run: () => Promise<T>) {
  const { unmount } = render(ui)
  const unpatch = patchDetachedRoots()
  await virtual.start({ container: document.body })
  try {
    return await run()
  } finally {
    await virtual.stop()
    unmount()
    unpatch()
  }
}

/** Renders `ui` and reads it from top to bottom, as the reader's next item key would. */
export async function readThrough(ui: React.ReactElement, { limit = 200 } = {}) {
  return session(ui, async () => {
    let step = 0
    while ((await virtual.lastSpokenPhrase()) !== "end of document") {
      if (step++ === limit) throw new Error(`readThrough: no end of document after ${limit} items`)
      await virtual.next()
    }
    return said()
  })
}

/**
 * Renders `ui`, runs `act` (Tab, Enter, clicks), and returns what was said
 * meanwhile: each focus move and each live region message.
 */
export async function listen(ui: React.ReactElement, act: (user: User) => Promise<void>) {
  const user = userEvent.setup()
  return session(ui, async () => {
    await act(user)
    return said()
  })
}
