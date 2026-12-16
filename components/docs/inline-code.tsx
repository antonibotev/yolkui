import { cn } from "@/lib/utils"

/**
 * Code inside text: mono at 500, --foreground on the site's --inline-code inside a
 * --foreground/6 edge, so a prop or a path reads as code by more than its face.
 * 14px wherever it sits (the code blocks' size), with room around the glyphs (2 · 6).
 * The fill is about 21 tall, so it fits the 24 line every docs paragraph sets, with or
 * without code, and wrapped lines keep a gap between fills.
 */
export function InlineCode({ className, ...props }: React.ComponentProps<"code">) {
  return (
    <code
      className={cn(
        "rounded-sm bg-(--inline-code) inset-ring inset-ring-foreground/6 px-1.5 py-0.5 font-mono text-body-sm font-medium text-foreground box-decoration-clone",
        className,
      )}
      {...props}
    />
  )
}
