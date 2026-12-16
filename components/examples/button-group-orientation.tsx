import { Minus, Plus, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"

export default function ButtonGroupOrientation() {
  return (
    <div className="flex flex-wrap items-start gap-8">
      <ButtonGroup orientation="vertical" aria-label="Zoom">
        <Button variant="outline" size="icon" aria-label="Zoom in">
          <Plus />
        </Button>
        <Button variant="outline" size="icon" aria-label="Zoom out">
          <Minus />
        </Button>
        <Button variant="outline" size="icon" aria-label="Reset zoom">
          <RotateCcw />
        </Button>
      </ButtonGroup>
      <div className="space-y-3">
        {(["sm", "default", "lg"] as const).map((size) => (
          <ButtonGroup key={size} aria-label={`File, ${size}`}>
            <Button variant="outline" size={size}>Archive</Button>
            <Button variant="outline" size={size}>Report</Button>
          </ButtonGroup>
        ))}
      </div>
    </div>
  )
}
