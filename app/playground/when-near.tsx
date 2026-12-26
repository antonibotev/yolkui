"use client"

import * as React from "react"

/**
 * Draws its examples when they come near the screen. The charts are thousands of SVG
 * shapes, and loading them all at once kept the rest of the page from answering for
 * seconds where there is no graphics card.
 */
export function WhenNear({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [near, setNear] = React.useState(false)
  React.useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "400px" })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className={near ? "flex flex-col items-stretch gap-8" : "h-300"}>
      {near ? children : null}
    </div>
  )
}
