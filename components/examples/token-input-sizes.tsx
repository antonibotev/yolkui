import { TokenInput } from "@/components/ui/token-input"

/** The four heights of Input: 28, 32, 36 and 40px with one row of tokens. The field grows when the tokens wrap. */
export default function TokenInputSizes() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TokenInput size="xs" aria-label="Tags, extra small" defaultValue={["design"]} />
      <TokenInput size="sm" aria-label="Tags, small" defaultValue={["design"]} />
      <TokenInput aria-label="Tags, default" defaultValue={["design"]} />
      <TokenInput size="lg" aria-label="Tags, large" defaultValue={["design"]} />
    </div>
  )
}
