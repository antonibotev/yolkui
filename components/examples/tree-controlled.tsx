"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@/components/ui/tree"

const sections = [
  { value: "account", label: "Account", pages: ["Profile", "Password", "Sessions"] },
  { value: "billing", label: "Billing", pages: ["Plan", "Invoices"] },
]

/** You hold the selection and the open branches: the buttons open and close every branch, and the line under the tree shows what is selected. */
export default function TreeControlled() {
  const [value, setValue] = React.useState<string | null>("Profile")
  const [expanded, setExpanded] = React.useState<string[]>(["account"])
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setExpanded(sections.map((section) => section.value))}>
          Expand all
        </Button>
        <Button variant="outline" size="sm" onClick={() => setExpanded([])}>
          Collapse all
        </Button>
      </div>
      <Tree aria-label="Settings" value={value} onValueChange={setValue} expanded={expanded} onExpandedChange={setExpanded} expandOnPress={false}>
        {sections.map((section) => (
          <TreeItem key={section.value} value={section.value}>
            <TreeItemLabel>
              <TreeItemIndicator />
              <span>{section.label}</span>
            </TreeItemLabel>
            <TreeGroup>
              {section.pages.map((page) => (
                <TreeItem key={page} value={page}>
                  <TreeItemLabel>
                    <span>{page}</span>
                  </TreeItemLabel>
                </TreeItem>
              ))}
            </TreeGroup>
          </TreeItem>
        ))}
      </Tree>
      <p aria-live="polite" className="text-body-sm text-muted-foreground">
        Selected: {value ?? "nothing"}
      </p>
    </div>
  )
}
