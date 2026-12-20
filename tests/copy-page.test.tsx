import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { CodeBlock } from "@/components/docs/code-block"
import { CopyPage } from "@/components/docs/copy-page"

const copyStatus = () => document.querySelector("[data-copy-status]")

function mockClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
}

afterEach(() => {
  vi.useRealTimers()
})

describe("Copy page", () => {
  it("keeps its label, turns the icon into a check and says it copied", async () => {
    const writeText = vi.fn(() => Promise.resolve())
    const user = userEvent.setup()
    render(<CopyPage markdown="# Button" />)
    mockClipboard(writeText)
    await user.click(screen.getByRole("button", { name: "Copy page" }))
    expect(writeText).toHaveBeenCalledWith("# Button")
    expect(screen.getByRole("button", { name: "Copy page" }).querySelector(".lucide-check")).not.toBeNull()
    expect(copyStatus()).toHaveTextContent("Page copied as Markdown")
  })

  it("says so when the clipboard refuses", async () => {
    const user = userEvent.setup()
    render(<CopyPage markdown="# Button" />)
    mockClipboard(() => Promise.reject(new Error("denied")))
    await user.click(screen.getByRole("button", { name: "Copy page" }))
    expect(copyStatus()).toHaveTextContent(/Could not copy/)
    expect(screen.getByRole("button", { name: "Copy page" }).querySelector(".lucide-copy")).not.toBeNull()
  })

  it("clears the message after two seconds", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
    render(<CopyPage markdown="# Button" />)
    mockClipboard(() => Promise.resolve())
    await act(async () => screen.getByRole("button", { name: "Copy page" }).click())
    expect(copyStatus()).toHaveTextContent("Page copied")
    await act(async () => vi.advanceTimersByTime(2000))
    expect(copyStatus()).toBeEmptyDOMElement()
  })
})

describe("Copy code", () => {
  it("keeps the name Copy code and says Copied", async () => {
    const user = userEvent.setup()
    render(<CodeBlock code="npx @yolkui/cli add button" />)
    mockClipboard(() => Promise.resolve())
    await user.click(screen.getByRole("button", { name: "Copy code" }))
    expect(screen.getByRole("button", { name: "Copy code" })).toBeInTheDocument()
    expect(document.querySelector("[data-slot=code-block-copy-status]")).toHaveTextContent("Copied")
  })
})
