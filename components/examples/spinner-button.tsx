"use client"

import * as React from "react"
import { RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"

/**
 * A Button draws this spinner itself: `loading` keeps the button's width, blocks
 * a second press and tells a screen reader that work has started.
 */
export default function SpinnerButton() {
  const [saving, setSaving] = React.useState(false)

  function save() {
    setSaving(true)
    window.setTimeout(() => setSaving(false), 2000)
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading={saving} loadingText="Saving" onClick={save}>
        Save changes
      </Button>
      <Button variant="outline" size="icon" loading aria-label="Refresh">
        <RefreshCw />
      </Button>
    </div>
  )
}
