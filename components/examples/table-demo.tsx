import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const invoices = [
  { id: "INV-001", status: "Paid", tone: "success", method: "Card", amount: "$250.00" },
  { id: "INV-002", status: "Pending", tone: "warning", method: "Bank transfer", amount: "$150.00" },
  { id: "INV-003", status: "Unpaid", tone: "destructive", method: "Card", amount: "$350.00" },
  { id: "INV-004", status: "Paid", tone: "success", method: "PayPal", amount: "$450.00" },
] as const

export default function TableDemo() {
  return (
    <Table>
      <TableCaption>Your invoices from this year.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Method</TableHead>
          <TableHead className="text-end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell className="font-medium">{invoice.id}</TableCell>
            <TableCell>
              <Badge tone={invoice.tone}>{invoice.status}</Badge>
            </TableCell>
            <TableCell>{invoice.method}</TableCell>
            <TableCell className="text-end tabular-nums">{invoice.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
