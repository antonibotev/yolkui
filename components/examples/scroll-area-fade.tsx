import { ScrollArea } from "@/components/ui/scroll-area"

const paragraphs = [
  "A design system is a set of decisions made once, so nobody makes them again on every screen.",
  "Tokens come first: color, type, space and radius, each with a name that says what it is for.",
  "Components come next. Each one settles how a control looks, how it moves and what a screen reader says.",
  "Then come the rules that hold between components: one focus outline, one disabled state, one set of sizes.",
  "The last part is the one people skip: writing down why, so the next person does not undo it by accident.",
  "None of it is finished. A system that stops changing stops matching the product it serves.",
]

/** fade dims the text toward each edge that hides more of it: none at the top until the text scrolls. */
export default function ScrollAreaFade() {
  return (
    <ScrollArea aria-label="About design systems" fade className="h-48 w-full max-w-sm">
      <div className="flex flex-col gap-3 pe-3 font-sans text-body-sm text-foreground">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </ScrollArea>
  )
}
