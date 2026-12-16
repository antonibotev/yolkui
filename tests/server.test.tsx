// Every docs example rendered on a server and taken over by a browser in another
// language and time zone (checkServer, tests/patterns/). The docs pages are server
// rendered, so a mismatch here is a re-render, and a jump, on yolkui.com.
import { afterAll, beforeAll, describe, it, vi } from "vitest"

import { checkServer } from "./patterns/check-server"
import { examples, type ExampleName } from "@/components/examples"

// A fixed moment, 12:00 UTC: on the server it is 19 November, in UTC+14 already the 20th.
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-19T12:00:00Z") })
})
afterAll(() => {
  vi.useRealTimers()
})

// Settled per example, with the reason.
const knownIn: Partial<Record<ExampleName, RegExp[]>> = {}

describe("server HTML hydrates without a mismatch", () => {
  it.each(Object.keys(examples) as ExampleName[])("%s", async (name) => {
    const Example = examples[name]
    try {
      await checkServer(() => <Example />)
    } catch (error) {
      const lines = String((error as Error).message).split("\n- ").slice(1)
      if (!lines.length) throw error
      const open = lines.filter((line) => !(knownIn[name] ?? []).some((rule) => rule.test(line)))
      if (open.length) throw new Error(open.join("\n- "))
    }
  })
})
