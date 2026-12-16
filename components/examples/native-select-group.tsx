import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

/** In a ButtonGroup a select joins its neighbors: one shape, one line at each seam. */
export default function NativeSelectGroup() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <ButtonGroup aria-label="Amount" className="w-full">
        <NativeSelect aria-label="Currency" defaultValue="EUR">
          <NativeSelectOption value="EUR">EUR</NativeSelectOption>
          <NativeSelectOption value="USD">USD</NativeSelectOption>
          <NativeSelectOption value="GBP">GBP</NativeSelectOption>
        </NativeSelect>
        <Input type="text" inputMode="decimal" aria-label="Amount" placeholder="0.00" />
      </ButtonGroup>

      <ButtonGroup aria-label="Export">
        <NativeSelect variant="outline" aria-label="Format" defaultValue="csv">
          <NativeSelectOption value="csv">CSV</NativeSelectOption>
          <NativeSelectOption value="xlsx">Excel</NativeSelectOption>
          <NativeSelectOption value="json">JSON</NativeSelectOption>
        </NativeSelect>
        <Button variant="outline">Export</Button>
      </ButtonGroup>
    </div>
  )
}
