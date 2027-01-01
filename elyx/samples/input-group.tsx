import { ChevronDown, Copy, Search, X } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"

const search = (props: Pick<ComponentProps<typeof InputGroup>, "size" | "shape">) => (
  <InputGroup {...props} className="w-70">
    <InputGroupAddon>
      <Search />
    </InputGroupAddon>
    <InputGroupInput placeholder="Search components" aria-label="Search components" />
  </InputGroup>
)

const samples: Record<string, ReactNode> = {
  search: (
    <InputGroup className="w-70">
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput defaultValue="Button group" aria-label="Search components" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-label="Clear search">
          <X />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
  prefix: (
    <InputGroup className="w-70">
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder="example.com" aria-label="Website" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-label="Copy">
          <Copy />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
  country: (
    <InputGroup className="w-70">
      <InputGroupAddon>
        {/* The value and chevron of the field's select: Elyx draws no native select. */}
        <span className="flex items-center gap-1.5 text-body-sm text-foreground">
          US
          <ChevronDown className="size-3.5 text-muted-foreground" strokeWidth={2.571} />
        </span>
      </InputGroupAddon>
      <InputGroupInput type="tel" placeholder="(555) 000-0000" aria-label="Phone" />
    </InputGroup>
  ),
  shortcut: (
    <InputGroup className="w-70">
      <InputGroupInput placeholder="Start typing…" aria-label="Command" />
      <InputGroupAddon align="inline-end">
        <InputGroupText>
          <Kbd>
            <span aria-hidden="true">⌘K</span>
            <span className="sr-only">Command K</span>
          </Kbd>
        </InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  ),
  xs: search({ size: "xs" }),
  sm: search({ size: "sm" }),
  default: search({}),
  lg: search({ size: "lg" }),
  pill: search({ shape: "pill" }),
}

export function InputGroupSample({ sample = "default" }: { sample?: string }) {
  return samples[sample]
}
