import { ChevronRight, File, Folder } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

type Node = { name: string; children?: Node[] }

const tree: Node[] = [
  {
    name: "components",
    children: [
      { name: "ui", children: [{ name: "button.tsx" }, { name: "card.tsx" }, { name: "dialog.tsx" }] },
      { name: "login-form.tsx" },
    ],
  },
  { name: "lib", children: [{ name: "utils.ts" }] },
  { name: "package.json" },
]

function Row({ node }: { node: Node }) {
  if (!node.children) {
    return (
      <li>
        <Button variant="ghost" size="sm" className="w-full justify-start">
          <File />
          {node.name}
        </Button>
      </li>
    )
  }
  return (
    <li>
      <Collapsible defaultOpen={node.name === "components"}>
        <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="w-full justify-start aria-expanded:bg-transparent aria-expanded:not-aria-disabled:hover:bg-accent" />}>
          <ChevronRight className="transition-transform duration-150 ease-out in-aria-expanded:rotate-90 motion-reduce:transition-none rtl:-scale-x-100 rtl:in-aria-expanded:-rotate-90" />
          <Folder />
          {node.name}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="ms-4 border-s ps-2">
            {node.children.map((child) => (
              <Row key={child.name} node={child} />
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}

/**
 * Collapsibles inside collapsibles: each folder is a button that shows its files.
 * Every row is a Tab stop. A tree with arrow keys between rows is a different widget.
 */
export default function CollapsibleFileTree() {
  return (
    <ul aria-label="Project files" className="w-full max-w-64">
      {tree.map((node) => (
        <Row key={node.name} node={node} />
      ))}
    </ul>
  )
}
