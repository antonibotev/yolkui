import type { ReactNode } from "react"
import "./app.css"

/**
 * Elyx wraps every component it draws in this root: the built stylesheet, the
 * page's text color and font, and the dark theme when a board asks for it.
 */
export function RenderRoot({ children, colorScheme }: { children: ReactNode; colorScheme: "light" | "dark" }) {
  return (
    <div data-theme={colorScheme} className="font-sans text-foreground">
      {children}
    </div>
  )
}
