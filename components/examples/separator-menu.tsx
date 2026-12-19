import { Fragment } from "react"

import { Separator } from "@/components/ui/separator"

const items = [
  { title: "Settings", text: "Manage preferences" },
  { title: "Account", text: "Profile and security" },
  { title: "Help", text: "Support and docs" },
]

/** Between blocks of two lines the separator is as tall as the tallest block. */
export default function SeparatorMenu() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 font-sans text-label">
      {items.map((item, index) => (
        <Fragment key={item.title}>
          {index > 0 && <Separator orientation="vertical" className="max-sm:hidden" />}
          <div className="flex flex-col gap-0.5">
            <span className="font-medium text-foreground">{item.title}</span>
            <span className="text-caption text-muted-foreground">{item.text}</span>
          </div>
        </Fragment>
      ))}
    </div>
  )
}
