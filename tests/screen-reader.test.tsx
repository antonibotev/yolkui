// Every docs example read top to bottom by a virtual screen reader (tests/screen-reader.ts).
// The snapshot is the transcript: a change in what a reader says shows up as a diff
// to read, and is accepted on purpose with `npx vitest run -u`. Names are axe's to
// check (each component's test): an unnamed control reads as its bare role, which
// a transcript cannot tell from text.
import * as React from "react"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { examples, type ExampleName } from "@/components/examples"
import { readThrough } from "./screen-reader"

// Calendar examples mark today, so the transcript is read on a fixed day.
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 10, 19, 12) })
})
afterAll(() => {
  vi.useRealTimers()
})

describe("what a screen reader says in every example", () => {
  it.each(Object.keys(examples) as ExampleName[])("%s", async (name) => {
    const Example = examples[name]
    expect(await readThrough(<Example />, { limit: 1000 })).toMatchSnapshot()
  })
})
