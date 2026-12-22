"use client"

import * as React from "react"
import { Monitor, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Mode } from "@/lib/mode"
import { useMode } from "@/components/mode-toggle"
import { iconProps } from "@/components/docs/icons"
import styles from "./mode-switch.module.css"

/**
 * One icon button that flips between light and dark. Both icons are rendered and CSS
 * shows the one for the current mode, so the server HTML is right before hydration.
 * The name says what a press does, not what is showing.
 */
export function ModeButton({ size = "icon-sm", className }: { size?: "icon-sm" | "icon-lg"; className?: string }) {
  // The shared setter, so a mode switch elsewhere on the page (the home page's
  // board) moves with it.
  const [, setMode] = useMode()
  function toggle() {
    setMode(document.documentElement.dataset.mode === "dark" ? "light" : "dark")
  }

  return (
    <Button variant="ghost" size={size} shape="pill" aria-label="Toggle dark mode" onClick={toggle} className={className}>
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
 * Classes for a mode Segmented Control whose items carry `data-choice`: the saved
 * choice is drawn from the first frame (mode-switch.module.css), and until it has
 * settled the selection moves without sliding (the server's HTML marks System and
 * the browser then moves it to the saved one).
 */
export function useModeSwitchClass() {
  const [settled, setSettled] = React.useState(false)
  React.useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setSettled(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return cn(styles.switch, !settled && styles.settling)
}

export function ModeSwitch() {
  const [mode, setMode] = useMode()
  const switchClass = useModeSwitchClass()
  return (
    <SegmentedControl
      size="sm"
      shape="pill"
      aria-label="Mode"
      className={switchClass}
      value={mode}
      onValueChange={(value) => setMode(value as Mode)}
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
