import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

const lines = Array.from(
  { length: 24 },
  (_, index) => `${String(index + 1).padStart(2, "0")}  export const token${index + 1} = "var(--color-gray-${((index % 9) + 1) * 100})" // used by ${index + 3} components`,
)

/** Both ways at once: code that is long and wide. scrollbars="always" keeps both bars in view. */
export default function ScrollAreaBoth() {
  return (
    <ScrollArea aria-label="tokens.ts" scrollbars="always" className="h-56 w-full max-w-md rounded-lg border bg-muted">
      <pre className="w-max p-4 font-mono text-code text-foreground">{lines.join("\n")}</pre>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}
