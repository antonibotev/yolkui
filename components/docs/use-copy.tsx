"use client"

import * as React from "react"

/**
 * Copies text and reports how it went: `copied` for two seconds (the icon turns
 * into a check) and `message` for a polite live region, so a screen reader hears
 * "Copied" or that it failed. A button's own label never changes, so its width
 * stays put and focus keeps the same name.
 */
export function useCopy(done = "Copied") {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle")

  React.useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState("idle"), 2000)
    return () => clearTimeout(timer)
  }, [state])

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setState("copied")
    } catch {
      setState("failed")
    }
  }

  const message = state === "copied" ? done : state === "failed" ? "Could not copy. Select the text and copy it instead." : ""
  return { copied: state === "copied", message, copy }
}

/** The live region that says what happened; visually hidden. */
export function CopyStatus({ message }: { message: string }) {
  return (
    <span role="status" data-copy-status="" className="sr-only">
      {message}
    </span>
  )
}
