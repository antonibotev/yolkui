import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, Ellipsis, Minus, Plus, RotateCcw, Search } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/components/ui/button-group"
import { Input } from "@/components/ui/input"

/** Two buttons of one variant; outline buttons share a border and need no separator. */
export function ButtonGroupVariant({ variant = "default" }: Pick<ComponentProps<typeof Button>, "variant">) {
  return (
    <ButtonGroup aria-label="Variant">
      <Button variant={variant}>Button</Button>
      {variant === "outline" ? null : <ButtonGroupSeparator />}
      <Button variant={variant}>Button</Button>
    </ButtonGroup>
  )
}

// Elyx's focus state lands on the first control, so the focused one further along wears
// the same outline by class.
const FOCUS = "text-foreground outline-2 outline-offset-2 outline-ring outline-solid"

const samples: Record<string, ReactNode> = {
  nested: (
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
  ),
  split: (
    <ButtonGroup aria-label="Publish">
      <Button>Publish</Button>
      <ButtonGroupSeparator />
      <Button size="icon" aria-label="Publish options">
        <ChevronDown />
      </Button>
    </ButtonGroup>
  ),
  text: (
    <ButtonGroup aria-label="Pagination">
      <ButtonGroupText>1–10 of 240</ButtonGroupText>
      <Button variant="outline" size="icon" aria-label="Previous page">
        <ChevronLeft />
      </Button>
      <Button variant="outline" size="icon" aria-label="Next page">
        <ChevronRight />
      </Button>
    </ButtonGroup>
  ),
  vertical: (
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
  ),
  sizes: (
    <div className="flex flex-col items-start gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <ButtonGroup key={size} aria-label={`File, ${size}`}>
          <Button variant="outline" size={size}>Archive</Button>
          <Button variant="outline" size={size}>Report</Button>
        </ButtonGroup>
      ))}
    </div>
  ),
  focus: (
    <ButtonGroup aria-label="Message">
      <Button variant="outline">Archive</Button>
      <Button variant="outline">Report</Button>
      <Button variant="outline" className={FOCUS}>Snooze</Button>
    </ButtonGroup>
  ),
  "field-soft": (
    <ButtonGroup aria-label="Search" className="w-80">
      <Input type="search" aria-label="Search" placeholder="Search components…" leading={<Search />} />
      <ButtonGroupSeparator />
      <Button variant="soft">Search</Button>
    </ButtonGroup>
  ),
  "field-default": (
    <ButtonGroup aria-label="Newsletter" className="w-80">
      <Input type="email" aria-label="Email" placeholder="you@example.com" />
      <Button>Subscribe</Button>
    </ButtonGroup>
  ),
  "field-accent": (
    <ButtonGroup aria-label="Add tag" className="w-80">
      <Input aria-label="Tag" placeholder="design-system" />
      <Button variant="accent-soft">Add tag</Button>
    </ButtonGroup>
  ),
  "field-between": (
    <ButtonGroup aria-label="Quantity" className="w-40">
      <Button variant="outline" size="icon" aria-label="Decrease">
        <Minus />
      </Button>
      <Input aria-label="Quantity" defaultValue="1" />
      <Button variant="outline" size="icon" aria-label="Increase">
        <Plus />
      </Button>
    </ButtonGroup>
  ),
  pill: (
    <div className="flex flex-col items-start gap-3">
      <ButtonGroup aria-label="Pill search" className="w-80">
        <Input shape="pill" type="search" aria-label="Search" placeholder="Search components…" leading={<Search />} />
        <ButtonGroupSeparator />
        <Button variant="soft" shape="pill">Search</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Pill clipboard">
        <Button variant="soft" shape="pill">Copy</Button>
        <ButtonGroupSeparator />
        <Button variant="soft" shape="pill">Paste</Button>
      </ButtonGroup>
    </div>
  ),
}

export function ButtonGroupSample({ sample = "nested" }: { sample?: string }) {
  return samples[sample]
}
