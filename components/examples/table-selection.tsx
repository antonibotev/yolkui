"use client"

import * as React from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const files = [
  { name: "brand-guidelines.pdf", size: "2.4 MB", changed: "March 3" },
  { name: "homepage.fig", size: "18 MB", changed: "March 9" },
  { name: "launch-plan.docx", size: "86 KB", changed: "March 12" },
]

/**
 * A checkbox in each row picks it, and the one in the heading picks them all:
 * mixed while only some rows are picked. Each checkbox names its row, and a picked
 * row carries aria-selected and stays lit.
 */
export default function TableSelection() {
  const [picked, setPicked] = React.useState<string[]>(["homepage.fig"])
  const all = picked.length === files.length

  return (
    <div className="flex w-full flex-col gap-3">
      <Table aria-label="Files">
        <TableHeader>
          <TableRow>
            <TableHead>
              <Checkbox
                aria-label="Select every file"
                checked={all}
                indeterminate={picked.length > 0 && !all}
                onCheckedChange={(checked) => setPicked(checked ? files.map((file) => file.name) : [])}
              />
            </TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Changed</TableHead>
            <TableHead className="text-end">Size</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {files.map((file) => {
            const selected = picked.includes(file.name)
            return (
              <TableRow key={file.name} aria-selected={selected}>
                <TableCell>
                  <Checkbox
                    aria-label={`Select ${file.name}`}
                    checked={selected}
                    onCheckedChange={(checked) => setPicked(checked ? [...picked, file.name] : picked.filter((name) => name !== file.name))}
                  />
                </TableCell>
                <TableCell className="font-medium">{file.name}</TableCell>
                <TableCell>{file.changed}</TableCell>
                <TableCell className="text-end tabular-nums">{file.size}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <p role="status" className="font-sans text-body-sm text-muted-foreground">
        {picked.length} of {files.length} files selected.
      </p>
    </div>
  )
}
