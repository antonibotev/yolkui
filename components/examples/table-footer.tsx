import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const lines = [
  { item: "Team plan", seats: 12, amount: "$240.00" },
  { item: "Extra storage", seats: 1, amount: "$20.00" },
  { item: "Priority support", seats: 1, amount: "$50.00" },
]

/** TableFooter holds the total: a faint fill under the rows. colSpan lets its label span the columns before the amount. */
export default function TableFooterExample() {
  return (
    <Table aria-label="Invoice lines">
      <TableHeader>
        <TableRow>
          <TableHead>Item</TableHead>
          <TableHead className="text-end">Quantity</TableHead>
          <TableHead className="text-end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {lines.map((line) => (
          <TableRow key={line.item}>
            <TableCell>{line.item}</TableCell>
            <TableCell className="text-end tabular-nums">{line.seats}</TableCell>
            <TableCell className="text-end tabular-nums">{line.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell className="text-end tabular-nums">$310.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
