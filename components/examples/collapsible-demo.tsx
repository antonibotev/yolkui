import { ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

const row = "rounded-lg border px-4 py-2 font-mono text-code text-foreground"

/** One row always shows; the button beside the heading shows the other two. */
export default function CollapsibleDemo() {
  return (
    <Collapsible className="flex w-full max-w-xs flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-sans text-label text-foreground">Installed packages</h3>
        <CollapsibleTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Show all packages" />}>
          <ChevronsUpDown />
        </CollapsibleTrigger>
      </div>
      <div className={row}>@base-ui/react</div>
      <CollapsibleContent>
        <div className="flex flex-col gap-2">
          <div className={row}>tailwindcss</div>
          <div className={row}>class-variance-authority</div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
