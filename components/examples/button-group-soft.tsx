import {
  ArrowLeft,
  ArrowRight,
  ChevronsUpDown,
  Circle,
  CloudDownload,
  Ellipsis,
  Eye,
  Image as ImageIcon,
  Pencil,
  Type,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"

/** Soft buttons share one ring, edge and lift; a separator draws each seam. */
export default function ButtonGroupSoft() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ButtonGroup aria-label="Drawing tools">
        <Button variant="soft" size="icon" aria-label="Pen">
          <Pencil />
        </Button>
        <ButtonGroupSeparator />
        <Button variant="soft" size="icon" aria-label="Ellipse">
          <Circle />
        </Button>
        <ButtonGroupSeparator />
        <Button variant="soft" size="icon" aria-label="Text">
          <Type />
        </Button>
        <ButtonGroupSeparator />
        <Button variant="soft" size="icon" aria-label="Image">
          <ImageIcon />
        </Button>
        <ButtonGroupSeparator />
        <Button variant="soft" size="icon" aria-label="More tools">
          <Ellipsis />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Preview">
        <Button variant="soft">Preview</Button>
        <ButtonGroupSeparator />
        <Button variant="soft" size="icon" aria-label="Open preview">
          <Eye />
        </Button>
      </ButtonGroup>

      <div className="flex items-center gap-4">
        {(["icon", "icon-sm"] as const).map((size) => (
          <ButtonGroup key={size} aria-label={`Zoom, ${size}`}>
            <Button variant="soft" size={size} aria-label="Zoom in">
              <ZoomIn />
            </Button>
            <ButtonGroupSeparator />
            <Button variant="soft" size={size} aria-label="Zoom out">
              <ZoomOut />
            </Button>
          </ButtonGroup>
        ))}
      </div>

      <ButtonGroup aria-label="Download">
        <Button variant="soft">
          <CloudDownload />
          Download
        </Button>
        <ButtonGroupSeparator />
        <Button variant="soft" className="font-mono" aria-label="12.4K downloads">
          12.4K
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Save">
        <Button variant="soft">Save</Button>
        <ButtonGroupSeparator />
        <Button variant="soft" size="icon" aria-label="Save options">
          <ChevronsUpDown />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Range">
        <Button variant="soft">Days</Button>
        <ButtonGroupSeparator />
        <Button variant="soft">Months</Button>
        <ButtonGroupSeparator />
        <Button variant="soft">Years</Button>
      </ButtonGroup>

      <div className="flex items-center gap-4">
        {(["icon", "icon-sm"] as const).map((size) => (
          <ButtonGroup key={size} aria-label={`Pagination, ${size}`}>
            <Button variant="soft" size={size} aria-label="Previous">
              <ArrowLeft />
            </Button>
            <ButtonGroupSeparator />
            <Button variant="soft" size={size} aria-label="Next">
              <ArrowRight />
            </Button>
          </ButtonGroup>
        ))}
      </div>
    </div>
  )
}
