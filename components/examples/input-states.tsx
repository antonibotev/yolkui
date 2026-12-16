import { Input } from "@/components/ui/input"

/** Rest, filled, invalid, disabled and read-only. Hover and click the first one. */
export default function InputStates() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-3">
      <Input placeholder="you@example.com" aria-label="Rest" />
      <Input defaultValue="ada@yolkui.com" aria-label="Filled" />
      <Input defaultValue="ada@yolkui" aria-invalid aria-label="Invalid" />
      <Input placeholder="you@example.com" disabled aria-label="Disabled" />
      <Input defaultValue="ada@yolkui.com" readOnly aria-label="Read-only" />
    </div>
  )
}
