// Input OTP's behaviour, one test per line of its list. Sources: Base UI's OTP Field
// (1.8), shadcn's Input OTP (the names and props we keep) and our own parts. There
// is no WAI-ARIA pattern for a one-time code: each box is a native text input.
import * as React from "react"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import InputOTPAlphanumeric from "@/components/examples/input-otp-alphanumeric"
import InputOTPControlled from "@/components/examples/input-otp-controlled"
import InputOTPDemo from "@/components/examples/input-otp-demo"
import InputOTPForm from "@/components/examples/input-otp-form"
import InputOTPFourDigits from "@/components/examples/input-otp-four-digits"
import InputOTPRtl from "@/components/examples/input-otp-rtl"
import InputOTPSizes from "@/components/examples/input-otp-sizes"
import InputOTPStates from "@/components/examples/input-otp-states"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  REGEXP_ONLY_CHARS,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
} from "@/components/ui/input-otp"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

function Code({ count = 4, ...props }: React.ComponentProps<typeof InputOTP> & { count?: number }) {
  return (
    <Field>
      <FieldLabel>Code</FieldLabel>
      <InputOTP maxLength={count} {...props}>
        <InputOTPGroup>
          {Array.from({ length: count }, (_, index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </Field>
  )
}

const boxes = () => [...document.querySelectorAll<HTMLInputElement>("input[data-slot=input-otp-slot]")]
const code = () => boxes().map((box) => box.value).join("")

describe("InputOTP", () => {
  describe("typing", () => {
    it("fills a box with each digit and moves to the next", async () => {
      const user = userEvent.setup()
      render(<Code />)
      await user.click(boxes()[0])
      await user.keyboard("4")
      expect(boxes()[0]).toHaveValue("4")
      expect(boxes()[1]).toHaveFocus()
      await user.keyboard("82")
      expect(code()).toBe("482")
      expect(boxes()[3]).toHaveFocus()
    })

    it("clears with Backspace and moves back from an empty box", async () => {
      const user = userEvent.setup()
      render(<Code defaultValue="48" />)
      await user.click(boxes()[1])
      await user.keyboard("{Backspace}")
      expect(code()).toBe("4")
      // From an empty box, Backspace goes back and clears the one before.
      await user.keyboard("{Backspace}")
      expect(code()).toBe("")
      expect(boxes()[0]).toHaveFocus()
    })

    it("moves between the boxes with the arrow keys", async () => {
      const user = userEvent.setup()
      render(<Code defaultValue="4821" />)
      await user.click(boxes()[1])
      await user.keyboard("{ArrowRight}")
      expect(boxes()[2]).toHaveFocus()
      await user.keyboard("{ArrowLeft}{ArrowLeft}")
      expect(boxes()[0]).toHaveFocus()
    })

    it("fills every box from a paste", async () => {
      const user = userEvent.setup()
      render(<Code count={6} />)
      await user.click(boxes()[0])
      await user.paste("482 190")
      expect(code()).toBe("482190")
    })

    it("takes digits only by default and drops the rest", async () => {
      const user = userEvent.setup()
      render(<Code />)
      await user.click(boxes()[0])
      await user.keyboard("a4b8")
      expect(code()).toBe("48")
      expect(boxes()[0]).toHaveAttribute("inputmode", "numeric")
    })

    it("takes the characters pattern allows, typed or pasted", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Code pattern={REGEXP_ONLY_DIGITS_AND_CHARS} />)
      await user.click(boxes()[0])
      await user.keyboard("k7-m")
      expect(code()).toBe("k7m")
      expect(boxes()[0]).toHaveAttribute("inputmode", "text")
      unmount()
      render(<Code pattern={REGEXP_ONLY_CHARS} />)
      await user.click(boxes()[0])
      await user.paste("a1b2")
      expect(code()).toBe("ab")
    })

    it("exports shadcn's three patterns", () => {
      expect(new RegExp(REGEXP_ONLY_DIGITS).test("7")).toBe(true)
      expect(new RegExp(REGEXP_ONLY_DIGITS).test("k")).toBe(false)
      expect(new RegExp(REGEXP_ONLY_CHARS).test("k")).toBe(true)
      expect(new RegExp(REGEXP_ONLY_DIGITS_AND_CHARS).test("-")).toBe(false)
    })

    it("takes Base UI's validationType and normalizeValue as they are", async () => {
      const user = userEvent.setup()
      render(<Code validationType="alphanumeric" normalizeValue={(value) => value.toUpperCase()} />)
      await user.click(boxes()[0])
      await user.keyboard("k7")
      expect(code()).toBe("K7")
    })
  })

  describe("value", () => {
    it("starts empty, or from defaultValue", () => {
      const { unmount } = render(<Code />)
      expect(code()).toBe("")
      unmount()
      render(<Code defaultValue="27" />)
      expect(code()).toBe("27")
    })

    it("follows value when controlled and reports each change as one string", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      function Controlled() {
        const [value, setValue] = React.useState("")
        return (
          <Code
            value={value}
            onValueChange={(next) => {
              onValueChange(next)
              setValue(next)
            }}
          />
        )
      }
      render(<Controlled />)
      await user.click(boxes()[0])
      await user.keyboard("48")
      expect(onValueChange).toHaveBeenLastCalledWith("48")
      expect(code()).toBe("48")
    })

    it("runs onValueComplete once when the last box fills", async () => {
      const user = userEvent.setup()
      const onValueComplete = vi.fn()
      render(<Code onValueComplete={(value) => onValueComplete(value)} />)
      await user.click(boxes()[0])
      await user.keyboard("482")
      expect(onValueComplete).not.toHaveBeenCalled()
      await user.keyboard("1")
      expect(onValueComplete).toHaveBeenCalledTimes(1)
      expect(onValueComplete).toHaveBeenCalledWith("4821")
    })

    it("submits the whole code under its name", () => {
      const { container } = render(
        <form>
          <Code name="code" defaultValue="4821" />
        </form>,
      )
      expect(new FormData(container.querySelector("form")!).get("code")).toBe("4821")
    })

    it("submits the form around it when the code completes, with autoSubmit", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
      render(
        <form onSubmit={onSubmit}>
          <Code name="code" autoSubmit />
        </form>,
      )
      await user.click(boxes()[0])
      await user.keyboard("4821")
      await act(settle)
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it("masks each character with mask", () => {
      render(<Code mask defaultValue="48" />)
      for (const box of boxes()) expect(box).toHaveAttribute("type", "password")
    })
  })

  describe("structure", () => {
    it("draws one real input a character, from maxLength or length", () => {
      const { unmount } = render(<Code count={6} />)
      expect(boxes()).toHaveLength(6)
      for (const box of boxes()) expect(box.tagName).toBe("INPUT")
      unmount()
      render(
        <>
          <label htmlFor="pin">PIN</label>
          <InputOTP id="pin" length={3}>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTP>
        </>,
      )
      expect(boxes()).toHaveLength(3)
      expect(boxes()[0]).toHaveAccessibleName("PIN")
    })

    it("names the first box by the field's label and the others by their place", () => {
      render(<Code />)
      expect(boxes()[0]).toHaveAccessibleName("Code")
      expect(boxes().slice(1).map((box) => box.getAttribute("aria-label"))).toEqual(["Character 2 of 4", "Character 3 of 4", "Character 4 of 4"])
    })

    it("translates the names of the boxes with slotLabel, and leaves a given aria-label alone", () => {
      render(
        <Field>
          <FieldLabel>Código</FieldLabel>
          <InputOTP maxLength={3} slotLabel={(position, length) => `Dígito ${position} de ${length}`}>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} aria-label="Último" />
          </InputOTP>
        </Field>,
      )
      expect(boxes()[0]).toHaveAccessibleName("Código")
      expect(boxes().slice(1).map((box) => box.getAttribute("aria-label"))).toEqual(["Dígito 2 de 3", "Último"])
    })

    it("names and describes the group of boxes by the field's label and hint", () => {
      render(<InputOTPDemo />)
      const group = screen.getByRole("group", { name: "Verification code" })
      expect(group).toHaveAttribute("data-slot", "input-otp")
      expect(group).toHaveAccessibleDescription("Enter the 6 digits we sent to your phone.")
    })

    it("asks the browser for a one-time code on the first box", () => {
      render(<Code />)
      expect(boxes()[0]).toHaveAttribute("autocomplete", "one-time-code")
    })

    it("keeps shadcn's data-slots and hides the separator from a screen reader", () => {
      const { container } = render(
        <Field>
          <FieldLabel>Code</FieldLabel>
          <InputOTP maxLength={2}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPSlot index={1} />
            </InputOTPGroup>
          </InputOTP>
        </Field>,
      )
      for (const slot of ["input-otp", "input-otp-group", "input-otp-slot", "input-otp-separator"]) expect(container.querySelector(`[data-slot=${slot}]`), slot).toBeInTheDocument()
      expect(container.querySelector("[data-slot=input-otp-separator]")).toHaveAttribute("aria-hidden", "true")
      expect(screen.queryByRole("separator")).toBeNull()
    })

    it("warns in development when nothing names the field", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { unmount } = render(
        <InputOTP maxLength={2}>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
        </InputOTP>,
      )
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /InputOTP: it has no name/.test(text))).toHaveLength(1)
      unmount()
      warn.mockClear()
      render(<Code />)
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /InputOTP/.test(text))).toHaveLength(0)
      warn.mockRestore()
    })
  })

  describe("look", () => {
    it("draws each box on Input's surface: 36 square, 8 apart, 16px centred text", () => {
      const { container } = render(<Code />)
      expect(boxes()[0]).toHaveClass("size-9", "rounded-lg", "bg-soft", "shadow-soft", "text-center", "text-body", "font-sans", "tabular-nums")
      expect(container.querySelector("[data-slot=input-otp]")).toHaveClass("flex", "w-fit", "max-w-full", "items-center", "gap-2")
      expect(container.querySelector("[data-slot=input-otp-group]")).toHaveClass("flex", "items-center", "gap-2")
    })

    it.each([
      ["sm", "size-8"],
      ["lg", "size-10"],
    ] as const)("size %s sizes every box", (size, box) => {
      const { container } = render(<Code size={size} />)
      expect(container.querySelector("[data-slot=input-otp]")).toHaveAttribute("data-size", size)
      for (const input of boxes()) expect(input).toHaveClass(box)
    })

    it("shows Input's focus outline, hover, invalid, disabled and read-only on the box", () => {
      render(<Code />)
      expect(boxes()[0]).toHaveClass(
        "outline-none",
        "focus-visible:outline-2",
        "focus-visible:outline-solid",
        "focus-visible:-outline-offset-1",
        "aria-invalid:shadow-soft-invalid",
        "aria-invalid:outline-destructive",
        "disabled:opacity-60",
        "disabled:cursor-not-allowed",
        "read-only:bg-muted",
        "forced-colors:border",
      )
    })

    it("merges a className on every part", () => {
      const { container } = render(
        <Field>
          <FieldLabel>Code</FieldLabel>
          <InputOTP maxLength={1} className="gap-4">
            <InputOTPGroup className="gap-1">
              <InputOTPSlot index={0} className="rounded-full" />
            </InputOTPGroup>
            <InputOTPSeparator className="text-foreground" />
          </InputOTP>
        </Field>,
      )
      expect(container.querySelector("[data-slot=input-otp]")).toHaveClass("gap-4", "flex")
      expect(container.querySelector("[data-slot=input-otp-group]")).toHaveClass("gap-1")
      expect(boxes()[0]).toHaveClass("rounded-full", "bg-soft")
      expect(boxes()[0]).not.toHaveClass("rounded-lg")
      expect(container.querySelector("[data-slot=input-otp-separator]")).toHaveClass("text-foreground", "flex")
    })
  })

  describe("states", () => {
    it("disabled takes no input in any box", async () => {
      const user = userEvent.setup()
      render(<Code disabled defaultValue="4" />)
      for (const box of boxes()) expect(box).toBeDisabled()
      await user.click(boxes()[1])
      await user.keyboard("8")
      expect(code()).toBe("4")
    })

    it("read-only keeps the code as it is", async () => {
      const user = userEvent.setup()
      render(<Code readOnly defaultValue="4821" />)
      for (const box of boxes()) expect(box).toHaveAttribute("readonly")
      await user.click(boxes()[0])
      await user.keyboard("9{Backspace}")
      expect(code()).toBe("4821")
    })

    it("marks every box invalid inside an invalid Field", () => {
      render(
        <Field invalid>
          <FieldLabel>Code</FieldLabel>
          <InputOTP maxLength={2} defaultValue="00">
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
          </InputOTP>
        </Field>,
      )
      for (const box of boxes()) expect(box).toHaveAttribute("aria-invalid", "true")
    })
  })

  describe("examples", () => {
    it("the demo splits six digits into two groups, described by its hint", () => {
      const { container } = render(<InputOTPDemo />)
      expect(boxes()).toHaveLength(6)
      expect(container.querySelectorAll("[data-slot=input-otp-group]")).toHaveLength(2)
      expect(boxes()[0]).toHaveAccessibleName("Verification code")
    })

    it("the four digits example masks a PIN", () => {
      render(<InputOTPFourDigits />)
      expect(boxes()).toHaveLength(4)
      expect(boxes()[0]).toHaveAttribute("type", "password")
      expect(boxes()[0]).toHaveAttribute("autocomplete", "off")
    })

    it("the alphanumeric example takes letters", async () => {
      const user = userEvent.setup()
      render(<InputOTPAlphanumeric />)
      await user.click(boxes()[0])
      await user.keyboard("K7M")
      expect(code()).toBe("K7M")
    })

    it("the controlled example says how far the code is, then that it is checking", async () => {
      const user = userEvent.setup()
      render(<InputOTPControlled />)
      const status = screen.getByRole("status")
      expect(status).toHaveTextContent("Enter your code.")
      await user.click(boxes()[0])
      await user.keyboard("48")
      expect(status).toHaveTextContent("2 of 6 digits entered.")
      await user.keyboard("2190")
      expect(status).toHaveTextContent("Checking 482190…")
    })

    it("the states example shows a disabled, a read-only and an invalid code with its message", () => {
      render(<InputOTPStates />)
      expect(boxes().filter((box) => box.disabled)).toHaveLength(4)
      expect(boxes().filter((box) => box.readOnly)).toHaveLength(4)
      expect(boxes().filter((box) => box.getAttribute("aria-invalid") === "true")).toHaveLength(4)
      expect(screen.getByText("That code is not right. Try again.")).toBeInTheDocument()
    })

    it("the sizes example names each of its three fields", () => {
      render(<InputOTPSizes />)
      for (const size of ["sm", "default", "lg"]) expect(screen.getByRole("textbox", { name: `Code, ${size}` })).toBeInTheDocument()
    })

    it("the form example submits itself when the sixth digit lands", async () => {
      const user = userEvent.setup()
      render(<InputOTPForm />)
      await user.click(boxes()[0])
      await user.keyboard("482190")
      await act(settle)
      // Button keeps a status line of its own, so the form's is found by its tag.
      expect(document.querySelector("p[role=status]")).toHaveTextContent("Submitted 482190.")
    })

    it("the right-to-left example keeps the boxes left to right and names them in Arabic", () => {
      const { container } = render(<InputOTPRtl />)
      expect(container.querySelector("[dir=rtl]")).toHaveAttribute("lang", "ar")
      expect(container.querySelector("[data-slot=input-otp]")).toHaveAttribute("dir", "ltr")
      expect(boxes()[0]).toHaveAccessibleName("رمز التحقق")
      expect(boxes()[1]).toHaveAttribute("aria-label", "الرقم 2 من 4")
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example", async () => {
      for (const Example of [InputOTPDemo, InputOTPFourDigits, InputOTPAlphanumeric, InputOTPControlled, InputOTPStates, InputOTPSizes, InputOTPForm, InputOTPRtl]) {
        const { container, unmount } = render(<Example />)
        await expectNoA11yViolations(container)
        unmount()
      }
    })
  })
})
