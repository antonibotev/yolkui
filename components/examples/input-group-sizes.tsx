import { Search } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"

/** Four sizes, as Button: 28 · 32 · 36 · 40, and a pill. */
export default function InputGroupSizes() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {(["xs", "sm", "default", "lg"] as const).map((size) => (
        <InputGroup key={size} size={size}>
          <InputGroupInput placeholder={`Search · ${size}`} aria-label={`Search, ${size}`} />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
      ))}
      <InputGroup shape="pill">
        <InputGroupInput placeholder="Search · pill" aria-label="Search, pill" />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
