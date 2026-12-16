import { Bold, Italic, Link, Underline } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const tools = [
  { label: "Bold", keys: "⌘B", shortcut: "Meta+B", icon: Bold },
  { label: "Italic", keys: "⌘I", shortcut: "Meta+I", icon: Italic },
  { label: "Underline", keys: "⌘U", shortcut: "Meta+U", icon: Underline },
  { label: "Link", keys: "⌘K", shortcut: "Meta+K", icon: Link },
]

/**
 * A toolbar of icon buttons. type="label" makes each tooltip the button's name, so it
 * needs no aria-label and a reader hears it once. The shortcut is shown after the
 * label, kept out of the name, and given to assistive technology as aria-keyshortcuts.
 * The provider shows one tooltip at a time and switches at once along the toolbar.
 */
export default function TooltipDemo() {
  return (
    <TooltipProvider>
      <ButtonGroup aria-label="Text formatting">
        {tools.map(({ label, keys, shortcut, icon: Icon }) => (
          <Tooltip key={label} type="label">
            <TooltipTrigger render={<Button variant="outline" size="icon" aria-keyshortcuts={shortcut} />}>
              <Icon />
            </TooltipTrigger>
            <TooltipContent shortcut={keys}>{label}</TooltipContent>
          </Tooltip>
        ))}
      </ButtonGroup>
    </TooltipProvider>
  )
}
