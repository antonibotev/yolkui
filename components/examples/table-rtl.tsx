import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

// "Team plan", "Extra storage", "Priority support"
const lines = [
  { item: "خطة الفريق", amount: "٢٤٠ دولارًا" },
  { item: "مساحة تخزين إضافية", amount: "٢٠ دولارًا" },
  { item: "دعم ذو أولوية", amount: "٥٠ دولارًا" },
]

/** Under dir="rtl" the first column sits on the right, and text-end puts the amounts on the left. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function TableRtl() {
  return (
    <div dir="rtl" lang="ar" className="w-full">
      <Table>
        {/* "This month's invoice." */}
        <TableCaption>فاتورة هذا الشهر.</TableCaption>
        <TableHeader>
          <TableRow>
            {/* "Item" · "Amount" */}
            <TableHead>البند</TableHead>
            <TableHead className="text-end">المبلغ</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map((line) => (
            <TableRow key={line.item}>
              <TableCell>{line.item}</TableCell>
              <TableCell className="text-end">{line.amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
