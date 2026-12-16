import { ArrowLeft, Ellipsis } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"

export default function ButtonGroupDemo() {
  return (
    <ButtonGroup aria-label="Message actions">
      <ButtonGroup aria-label="Navigation">
        <Button variant="outline" size="icon" aria-label="Go back">
          <ArrowLeft />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="File">
        <Button variant="outline">Archive</Button>
        <Button variant="outline">Report</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Later">
        <Button variant="outline">Snooze</Button>
        <Button variant="outline" size="icon" aria-label="More options">
          <Ellipsis />
        </Button>
      </ButtonGroup>
    </ButtonGroup>
  )
}
