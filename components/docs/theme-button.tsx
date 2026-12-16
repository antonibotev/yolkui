"use client"

import * as React from "react"
import { Monitor, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Theme } from "@/lib/theme"
import { useTheme } from "@/components/theme-toggle"
import { iconProps } from "@/components/docs/icons"
import styles from "./theme-switch.module.css"

/**
 * One icon button that flips between light and dark. Both icons are rendered and CSS
 * shows the one for the current theme, so the server HTML is right before hydration.
 * The name says what a press does, not what is showing.
 */
export function ThemeButton({ size = "icon-sm", className }: { size?: "icon-sm" | "icon-lg"; className?: string }) {
  // The shared setter, so a theme switch elsewhere on the page (the home page's
  // board) moves with it.
  const [, setTheme] = useTheme()
  function toggle() {
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")
  }

  return (
    <Button variant="ghost" size={size} shape="pill" aria-label="Toggle dark theme" onClick={toggle} className={className}>
      <Sun {...iconProps} className="dark:hidden" />
      <Moon {...iconProps} className="hidden dark:block" />
    </Button>
  )
}

/**
 * Light, dark or the system's, as three icons in a small pill Segmented Control;
 * the same setting as the switch on the home page's board.
 */
/**
 * Classes for a theme Segmented Control whose items carry `data-choice`: the saved
 * choice is drawn from the first frame (theme-switch.module.css), and until it has
 * settled the selection moves without sliding (the server's HTML marks System and
 * the browser then moves it to the saved one).
 */
export function useThemeSwitchClass() {
  const [settled, setSettled] = React.useState(false)
  React.useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setSettled(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return cn(styles.switch, !settled && styles.settling)
}

export function ThemeSwitch() {
  const [theme, setTheme] = useTheme()
  const switchClass = useThemeSwitchClass()
  return (
    <SegmentedControl
      size="sm"
      shape="pill"
      aria-label="Theme"
      className={switchClass}
      value={theme}
      onValueChange={(value) => setTheme(value as Theme)}
    >
      <SegmentedControlItem value="light" aria-label="Light" data-choice="light">
        <Sun />
      </SegmentedControlItem>
      <SegmentedControlItem value="dark" aria-label="Dark" data-choice="dark">
        <Moon />
      </SegmentedControlItem>
      <SegmentedControlItem value="system" aria-label="System" data-choice="system">
        <Monitor />
      </SegmentedControlItem>
    </SegmentedControl>
  )
}
