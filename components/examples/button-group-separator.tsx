import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/components/ui/button-group"

export default function ButtonGroupSeparatorExample() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <ButtonGroup aria-label="Range">
        <Button variant="secondary">Day</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary">Week</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary">Month</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Publish">
        <Button>Publish</Button>
        <ButtonGroupSeparator />
        <Button size="icon" aria-label="Publish options">
          <ChevronDown />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Pagination">
        <ButtonGroupText>1–10 of 240</ButtonGroupText>
        <Button variant="outline" size="icon" aria-label="Previous page">
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon" aria-label="Next page">
          <ChevronRight />
        </Button>
      </ButtonGroup>
    </div>
  )
}
