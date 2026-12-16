import { act } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import ToastDemo from "@/components/examples/toast-demo"
import ToastPromise from "@/components/examples/toast-promise"
import { Toaster, toast } from "@/components/ui/toast"
import { settle } from "./patterns/input"
import { listen } from "./screen-reader"

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
    await act(settle)
  }
}

afterEach(() => {
  act(() => toast.close())
})

function Urgent() {
  return (
    <button type="button" onClick={() => toast.add({ type: "error", priority: "high", title: "Payment failed", description: "Your card was declined." })}>
      Pay
    </button>
  )
}

describe("Toast, what a screen reader says", () => {
  it("announces a new toast politely while focus stays on the button, then F6 and Tab read it, its action and the ×", async () => {
    const said = await listen(
      <>
        <ToastDemo />
        <Toaster />
      </>,
      async (user) => {
        await press(user, "{Tab}", "{Enter}", "{F6}", "{Tab}", "{Tab}", "{Tab}")
      },
    )
    expect(said).toEqual([
      "button, Add to calendar, not disabled",
      "polite: Event created",
      "region, Notifications",
      "dialog, Event created, Sunday, December 3 at 9:00 AM, not modal",
      "button, Undo, not disabled",
      "button, Close, not disabled",
    ])
  })

  it("announces an urgent toast as an alert", async () => {
    const said = await listen(
      <>
        <Urgent />
        <Toaster />
      </>,
      async (user) => {
        await press(user, "{Tab}", "{Enter}")
      },
    )
    // The virtual reader says an assertive region again on later changes elsewhere in
    // the page; the alert itself is added once and never changes (tests/toast.test.tsx).
    // In jsdom the title and description run together: no layout, so no space.
    expect([...new Set(said)]).toEqual([
      "button, Pay",
      "polite: Payment failedYour card was declined.",
      "assertive: Payment failedYour card was declined.",
    ])
  })

  it("announces each step of a promise toast", async () => {
    const said = await listen(
      <>
        <ToastPromise />
        <Toaster />
      </>,
      async (user) => {
        await press(user, "{Tab}", "{Enter}")
        await act(() => new Promise((resolve) => setTimeout(resolve, 2300)))
      },
    )
    expect(said).toEqual([
      "button, Send invite, not disabled",
      "polite: Sending the invite\u2026",
      "polite: Invite sent",
      "polite: ada@example.com will get an email.",
    ])
  })
})
