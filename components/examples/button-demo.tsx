import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="outline">Cancel</Button>
      <Button>
        <Check />
        Save changes
      </Button>
    </div>
  )
}
