import type { ReactNode } from "react"
import "./app.css"
import { measureFrom } from "./measure"

/**
 * Elyx wraps every component it draws in this root: the built stylesheet, the
 * page's text color and font, and dark mode when a board asks for it.
 */
export function RenderRoot({ children, colorScheme }: { children: ReactNode; colorScheme: "light" | "dark" }) {
  return (
    <div data-mode={colorScheme} className="font-sans text-foreground">
      <span hidden ref={measureFrom} />
      {children}
    </div>
  )
}
