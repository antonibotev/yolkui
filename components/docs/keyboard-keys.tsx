import * as React from "react"

import { Kbd, KbdGroup } from "@/components/ui/kbd"

// Rows that describe a kind of key instead of naming one.
const WORDS = new Set(["A letter", "A digit or a letter", "Paste"])

/** "Shift + Tab" → one group with a plus; "⌘B" → one cap; "0 to 9" → two caps around the word. */
function Combination({ text }: { text: string }) {
  if (WORDS.has(text)) return text
  const range = text.match(/^(\S) to (\S)$/)
  if (range) {
    return (
      <>
        <Kbd>{range[1]}</Kbd> to <Kbd>{range[2]}</Kbd>
      </>
    )
  }
  // "/ . - : Space": separator characters, each its own key.
  if (/^[^\w\s] (?!\+)/.test(text)) {
    return (
      <span className="inline-flex gap-1">
        {text.split(" ").map((key) => (
          <Kbd key={key}>{key}</Kbd>
        ))}
      </span>
    )
  }
  const [, keys, note] = text.match(/^(.*?)(?: (\(.+\)))?$/)!
  const parts = keys.split(/\s*\+\s*/)
  return (
    <>
      {parts.length > 1 ? (
        <KbdGroup>
          {parts.map((key, i) => (
            <React.Fragment key={key}>
              {i > 0 ? "+" : null}
              <Kbd>{key}</Kbd>
            </React.Fragment>
          ))}
        </KbdGroup>
      ) : (
        <Kbd>{keys}</Kbd>
      )}
      {note ? ` ${note}` : null}
    </>
  )
}

/** The keys of one row in a page's Keyboard table, each drawn with Kbd: "Enter · Space". */
export function KeyboardKeys({ text }: { text: string }) {
  return text.split(" · ").map((combination, i) => (
    <React.Fragment key={combination}>
      {i > 0 ? " · " : null}
      <Combination text={combination} />
    </React.Fragment>
  ))
}
