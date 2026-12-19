"use client"

import * as React from "react"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const people = [
  { name: "Ada Lovelace", role: "Owner", projects: 12 },
  { name: "Grace Hopper", role: "Editor", projects: 7 },
  { name: "Alan Kay", role: "Viewer", projects: 3 },
  { name: "Margaret Hamilton", role: "Editor", projects: 9 },
]

type Column = "name" | "role" | "projects"
type Sort = { column: Column; direction: "ascending" | "descending" }

const columns: { key: Column; label: string; end?: boolean }[] = [
  { key: "name", label: "Name" },
  { key: "role", label: "Role" },
  { key: "projects", label: "Projects", end: true },
]

/**
 * A heading with a button in it sorts its column. aria-sort on the th says which
 * column is sorted and which way; the arrow shows the same.
 */
export default function TableSort() {
  const [sort, setSort] = React.useState<Sort>({ column: "name", direction: "ascending" })
  const rows = [...people].sort((a, b) => {
    const order = a[sort.column] < b[sort.column] ? -1 : a[sort.column] > b[sort.column] ? 1 : 0
    return sort.direction === "ascending" ? order : -order
  })

  return (
    <Table aria-label="Team members">
      <TableHeader>
        <TableRow>
          {columns.map((column) => {
            const active = sort.column === column.key
            const Icon = !active ? ChevronsUpDown : sort.direction === "ascending" ? ArrowUp : ArrowDown
            return (
              <TableHead key={column.key} aria-sort={active ? sort.direction : undefined} className={column.end ? "text-end" : undefined}>
                <Button
                  variant="ghost"
                  size="xs"
                  className={column.end ? "-me-2" : "-ms-2.5"}
                  onClick={() => setSort({ column: column.key, direction: active && sort.direction === "ascending" ? "descending" : "ascending" })}
                >
                  {column.label}
                  <Icon />
                </Button>
              </TableHead>
            )
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((person) => (
          <TableRow key={person.name}>
            <TableCell className="font-medium">{person.name}</TableCell>
            <TableCell>{person.role}</TableCell>
            <TableCell className="text-end tabular-nums">{person.projects}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
