import * as React from "react"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

const versions = Array.from({ length: 40 }, (_, index) => `v1.2.0-beta.${40 - index}`)

export default function ScrollAreaDemo() {
  return (
    <ScrollArea aria-label="Versions" className="h-72 w-48 rounded-lg border">
      <div className="p-4 font-sans">
        <h3 className="mb-4 text-label text-foreground">Versions</h3>
        {versions.map((version, index) => (
          <React.Fragment key={version}>
            {index > 0 && <Separator aria-hidden="true" className="my-2" />}
            <div className="font-mono text-code text-foreground">{version}</div>
          </React.Fragment>
        ))}
      </div>
    </ScrollArea>
  )
}
