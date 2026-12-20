import { TokenInput } from "@/components/ui/token-input"

/** Tags for an article. Type one and press Enter or a comma. Backspace in the empty field steps onto the last tag, and Backspace again removes it. */
export default function TokenInputDemo() {
  return <TokenInput aria-label="Tags" defaultValue={["design", "react"]} placeholder="Add a tag" containerClassName="max-w-sm" />
}
