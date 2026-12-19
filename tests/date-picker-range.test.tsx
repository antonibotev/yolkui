import * as React from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Form } from "@base-ui/react/form"

import { DateRangePicker, type DateRange } from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { expectNoA11yViolations } from "./a11y"

// DateRangePicker: two dates in one field and one calendar. Each line is a behaviour of
// the range; what a single date does is in tests/date-picker.test.tsx and tests/date-input.test.tsx.

const part = (name: string) => screen.getByRole("spinbutton", { name: new RegExp(`^${name}(,| |$)`) })
const trigger = () => screen.getByRole("button", { name: /^Choose dates/ })
const field = (container: Element) => container.querySelector<HTMLElement>("[data-slot=date-input]")!
const hiddens = (container: Element) => [...container.querySelectorAll<HTMLInputElement>("input[aria-hidden=true]")]
const text = (container: Element) =>
  [...field(container).querySelectorAll("[data-slot=date-input-segment], [data-slot=date-range-separator]")]
    .map((el) => (el instanceof HTMLInputElement ? el.value || el.placeholder : el.textContent))
    .join("")
const dialog = () => screen.findByRole("dialog", { name: "Choose dates" })
const day = (calendar: HTMLElement, name: RegExp) => within(calendar).getByRole("button", { name })
const typeDate = async (user: ReturnType<typeof userEvent.setup>, first: HTMLElement, digits: string) => {
  await user.click(first)
  await user.keyboard(digits)
}

function Stay(props: React.ComponentProps<typeof DateRangePicker>) {
  return <DateRangePicker aria-label="Stay" locale="en-US" startName="checkIn" endName="checkOut" {...props} />
}

describe("DateRangePicker", () => {
  describe("the field", () => {
    it("shows the start, a dash and the end in one field, with one button", () => {
      const { container } = render(<Stay defaultValue={["2026-11-02", "2026-11-09"]} />)
      expect(text(container)).toBe("11/02/2026–11/09/2026")
      expect(container.querySelectorAll("[role=group]")).toHaveLength(1)
      expect(screen.getAllByRole("button")).toHaveLength(1)
      expect(trigger()).toHaveAccessibleName("Choose dates, Stay")
    })

    it("names each part with its unit, its date and the field", () => {
      render(
        <>
          <Stay />
          <Field>
            <FieldLabel>Trip</FieldLabel>
            <DateRangePicker locale="en-US" />
          </Field>
        </>,
      )
      const names = screen.getAllByRole("spinbutton").map((el) => el.getAttribute("aria-label"))
      expect(names.slice(0, 6)).toEqual(["month, Start date, Stay", "day, Start date, Stay", "year, Start date, Stay", "month, End date, Stay", "day, End date, Stay", "year, End date, Stay"])
      expect(screen.getAllByRole("spinbutton", { name: "month, Start date Trip" })).toHaveLength(1)
      expect(screen.getAllByRole("spinbutton", { name: "year, End date Trip" })).toHaveLength(1)
    })

    it("types the start and the end, each into its own date, and reports the pair", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<Stay onValueChange={onValueChange} />)
      await typeDate(user, part("month, Start date"), "11022026")
      expect(onValueChange).toHaveBeenLastCalledWith(["2026-11-02", null], expect.objectContaining({ reason: "input-change" }))
      // The year fills itself and focus is still in the start: the end is its own Tab stop.
      await typeDate(user, part("month, End date"), "11092026")
      expect(onValueChange).toHaveBeenLastCalledWith(["2026-11-02", "2026-11-09"], expect.anything())
      expect(onValueChange).toHaveBeenCalledTimes(2)
      const [start, end] = hiddens(container)
      expect([start.name, start.value, end.name, end.value]).toEqual(["checkIn", "2026-11-02", "checkOut", "2026-11-09"])
      expect(text(container)).toBe("11/02/2026–11/09/2026")
    })

    it("walks every part with Tab, the start's three, the end's three, then the button", async () => {
      const user = userEvent.setup()
      render(<Stay />)
      const stops: (string | null)[] = []
      for (let i = 0; i < 7; i++) {
        await user.tab()
        stops.push(document.activeElement!.getAttribute("aria-label"))
      }
      expect(stops.map((name) => name!.split(",").slice(0, 2).join(","))).toEqual(["month, Start date", "day, Start date", "year, Start date", "month, End date", "day, End date", "year, End date", "Choose dates, Stay"])
    })
  })

  describe("the calendar", () => {
    it("opens on two months with the range marked and focus on its first day", async () => {
      const user = userEvent.setup()
      render(<Stay defaultValue={["2026-11-02", "2026-11-09"]} />)
      await user.click(trigger())
      const calendar = await dialog()
      expect(within(calendar).getAllByRole("grid")).toHaveLength(2)
      expect(within(calendar).getByText("November 2026")).toBeInTheDocument()
      expect(within(calendar).getByText("December 2026")).toBeInTheDocument()
      expect(calendar.querySelectorAll("[data-range-middle=true]")).toHaveLength(6)
      await waitFor(() => expect(day(calendar, /November 2, 2026/)).toHaveFocus())
    })

    it("keeps the dates through the first pick, previews the end under the pointer and the focus, and changes them on the second", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<Stay defaultValue={["2026-11-02", "2026-11-09"]} onValueChange={onValueChange} />)
      await user.click(trigger())
      const calendar = await dialog()
      await user.click(day(calendar, /November 12, 2026/))
      expect(onValueChange).not.toHaveBeenCalled()
      expect(text(container)).toBe("11/02/2026–11/09/2026")
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      expect(calendar.querySelectorAll("[data-range-middle=true]")).toHaveLength(0)
      await user.hover(day(calendar, /November 16, 2026/))
      expect(calendar.querySelectorAll("[data-range-middle=true]")).toHaveLength(3)
      await user.keyboard("{ArrowRight}")
      await waitFor(() => expect(calendar.querySelectorAll("[data-range-middle=true]")).toHaveLength(0))
      await user.click(day(calendar, /November 20, 2026/))
      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueChange).toHaveBeenLastCalledWith(["2026-11-12", "2026-11-20"], expect.objectContaining({ reason: "item-press" }))
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(trigger()).toHaveFocus()
      expect(text(container)).toBe("11/12/2026–11/20/2026")
    })

    it("puts the two picked days in order when the second is the earlier one", async () => {
      const user = userEvent.setup()
      const { container } = render(<Stay defaultValue={["2026-11-02", "2026-11-09"]} />)
      await user.click(trigger())
      const calendar = await dialog()
      await user.click(day(calendar, /November 20, 2026/))
      await user.click(day(calendar, /November 12, 2026/))
      expect(text(container)).toBe("11/12/2026–11/20/2026")
    })

    it("takes one day picked twice as a range of that day", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const { container } = render(<Stay />)
      await user.click(trigger())
      const calendar = await dialog()
      const today = within(calendar).getByRole("button", { name: /^Today/ })
      await user.click(today)
      await user.click(within(calendar).getByRole("button", { name: /^Today/ }))
      const [start, end] = hiddens(container)
      expect(start.value).not.toBe("")
      expect(end.value).toBe(start.value)
    })

    it("drops a half-picked range on Escape and keeps the dates; the next Escape closes", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<Stay defaultValue={["2026-11-02", "2026-11-09"]} onValueChange={onValueChange} />)
      await user.click(trigger())
      const calendar = await dialog()
      await user.click(day(calendar, /November 12, 2026/))
      await user.keyboard("{Escape}")
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      expect(calendar.querySelectorAll("[data-range-middle=true]")).toHaveLength(6)
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(onValueChange).not.toHaveBeenCalled()
      expect(text(container)).toBe("11/02/2026–11/09/2026")
    })

    it("forgets a half-picked range when a press outside closes it", async () => {
      const user = userEvent.setup()
      const { container } = render(<Stay defaultValue={["2026-11-02", "2026-11-09"]} />)
      await user.click(trigger())
      await user.click(day(await dialog(), /November 12, 2026/))
      await user.click(document.body)
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      await user.click(trigger())
      await user.click(day(await dialog(), /November 20, 2026/))
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      expect(text(container)).toBe("11/02/2026–11/09/2026")
    })

    it("starts over from a day whose range would hold an unavailable one", async () => {
      const user = userEvent.setup()
      const { container } = render(<Stay unavailable={(date) => date === "2026-11-11"} defaultValue={["2026-11-02", "2026-11-03"]} />)
      await user.click(trigger())
      const calendar = await dialog()
      await user.click(day(calendar, /November 9, 2026/))
      await user.click(day(calendar, /November 13, 2026/))
      expect(text(container)).toBe("11/02/2026–11/03/2026")
      await user.click(day(calendar, /November 16, 2026/))
      expect(text(container)).toBe("11/13/2026–11/16/2026")
    })

    it("stays open after the second pick with closeOnSelect off", async () => {
      const user = userEvent.setup()
      render(<Stay closeOnSelect={false} />)
      await user.click(trigger())
      const calendar = await dialog()
      await user.click(within(calendar).getByRole("button", { name: /^Today/ }))
      await user.click(within(calendar).getByRole("button", { name: /^Today/ }))
      expect(screen.getByRole("dialog")).toBeInTheDocument()
    })

    it("opens from either date with Alt+ArrowDown, and shows a typed range", async () => {
      const user = userEvent.setup()
      render(<Stay />)
      await typeDate(user, part("month, Start date"), "11022026")
      await typeDate(user, part("month, End date"), "11092026")
      await user.keyboard("{Alt>}{ArrowDown}{/Alt}")
      const calendar = await dialog()
      expect(calendar.querySelectorAll("[data-range-middle=true]")).toHaveLength(6)
    })

    it("marks the start alone when the typed end is before it", async () => {
      const user = userEvent.setup()
      render(<Stay defaultValue={["2027-11-03", "2026-11-10"]} />)
      await user.click(trigger())
      const calendar = await dialog()
      expect(within(calendar).getByText("November 2027")).toBeInTheDocument()
      expect(calendar.querySelectorAll("[data-range-middle=true]")).toHaveLength(0)
      expect(day(calendar, /November 3, 2027/)).toHaveAttribute("data-selected")
    })

    it("greys out the days that cannot end the range once the first is picked, on both sides of it", async () => {
      const user = userEvent.setup()
      const { container } = render(<Stay defaultValue={["2026-11-02", "2026-11-09"]} minDays={3} maxDays={5} />)
      await user.click(trigger())
      const calendar = await dialog()
      // Before a pick every day can start a range.
      expect(calendar.querySelectorAll("tbody button:disabled")).toHaveLength(0)
      await user.click(day(calendar, /November 12, 2026/))
      for (const name of [/November 11, 2026/, /November 13, 2026/, /November 17, 2026/, /November 7, 2026/]) expect(day(calendar, name)).toBeDisabled()
      for (const name of [/November 14, 2026/, /November 16, 2026/, /November 10, 2026/, /November 8, 2026/]) expect(day(calendar, name)).toBeEnabled()
      expect(day(calendar, /November 12, 2026/)).not.toHaveAttribute("aria-disabled", "true")
      await user.click(day(calendar, /November 16, 2026/))
      expect(text(container)).toBe("11/12/2026–11/16/2026")
    })

    it("refuses the days before min, after max and the unavailable ones", async () => {
      const user = userEvent.setup()
      render(<Stay defaultValue={["2026-11-10", "2026-11-12"]} min="2026-11-05" max="2026-11-25" unavailable={(date) => date === "2026-11-11"} />)
      await user.click(trigger())
      const calendar = await dialog()
      for (const name of [/November 4, 2026/, /November 26, 2026/, /November 11, 2026/]) expect(day(calendar, name)).toBeDisabled()
      expect(day(calendar, /November 5, 2026/)).toBeEnabled()
    })

    it("shows one month when the calendar is given one", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Stay calendar={{ numberOfMonths: 1 }} />)
      await user.click(trigger())
      expect(within(await dialog()).getAllByRole("grid")).toHaveLength(1)
    })
  })

  describe("value and open", () => {
    it("follows a controlled pair, and a canceled change keeps the dates and the calendar", async () => {
      const user = userEvent.setup()
      function Controlled() {
        const [value, setValue] = React.useState<DateRange>(["2026-11-02", "2026-11-09"])
        return (
          <>
            <Stay value={value} onValueChange={(next, details) => (next[0] === "2026-11-13" ? details.cancel() : setValue(next))} />
            <button onClick={() => setValue(["2026-12-24", "2026-12-26"])}>Holidays</button>
            <button onClick={() => setValue([null, null])}>Clear</button>
          </>
        )
      }
      const { container } = render(<Controlled />)
      await user.click(screen.getByRole("button", { name: "Holidays" }))
      expect(text(container)).toBe("12/24/2026–12/26/2026")
      await user.click(screen.getByRole("button", { name: "Clear" }))
      expect(text(container)).toBe("mm/dd/yyyy–mm/dd/yyyy")
      await user.click(screen.getByRole("button", { name: "Holidays" }))
      await user.click(trigger())
      const calendar = await dialog()
      await user.click(within(calendar).getByRole("button", { name: /Go to the Previous Month/i }))
      await user.click(day(calendar, /November 13, 2026/))
      await user.click(day(calendar, /November 16, 2026/))
      expect(text(container)).toBe("12/24/2026–12/26/2026")
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      // The refused range left nothing half picked: the next two picks are a range of their own.
      await user.click(day(calendar, /November 16, 2026/))
      await user.click(day(calendar, /November 18, 2026/))
      expect(text(container)).toBe("11/16/2026–11/18/2026")
    })

    it("opens and closes from outside, and reports each change", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      const { rerender } = render(<Stay open={false} onOpenChange={onOpenChange} />)
      await user.click(trigger())
      expect(onOpenChange).toHaveBeenLastCalledWith(true)
      expect(screen.queryByRole("dialog")).toBeNull()
      rerender(<Stay open onOpenChange={onOpenChange} />)
      expect(await dialog()).toBeInTheDocument()
      rerender(<Stay defaultOpen />)
    })

    it("shows its calendar at first with defaultOpen", async () => {
      render(<Stay defaultOpen />)
      expect(await dialog()).toBeInTheDocument()
    })
  })

  describe("in a form and a Field", () => {
    const BookingForm = ({ onSubmit, ...props }: { onSubmit: (data: string) => void } & React.ComponentProps<typeof DateRangePicker>) => (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit(new URLSearchParams(new FormData(event.currentTarget) as unknown as Record<string, string>).toString())
        }}
      >
        <Field validationMode="onBlur">
          <FieldLabel>Stay</FieldLabel>
          <DateRangePicker locale="en-US" startName="checkIn" endName="checkOut" {...props} />
          <FieldDescription>Check-in, then check-out.</FieldDescription>
          <FieldError />
        </Field>
        <button type="submit">Book</button>
        <button type="reset">Reset</button>
      </form>
    )

    it("submits each date under its own name, stops when required and empty, and resets to its default", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      const { container, rerender } = render(<BookingForm onSubmit={onSubmit} defaultValue={["2026-11-02", "2026-11-09"]} />)
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).toHaveBeenLastCalledWith("checkIn=2026-11-02&checkOut=2026-11-09")
      await typeDate(user, part("month, End date"), "11202026")
      expect(text(container)).toBe("11/02/2026–11/20/2026")
      await user.click(screen.getByRole("button", { name: "Reset" }))
      expect(text(container)).toBe("11/02/2026–11/09/2026")
      rerender(<BookingForm key="empty" onSubmit={onSubmit} required />)
      onSubmit.mockClear()
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it("is invalid, with the reason as its error, when the end is before the start", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      const { container } = render(<BookingForm onSubmit={onSubmit} defaultValue={["2026-11-09", null]} />)
      await typeDate(user, part("month, End date"), "11022026")
      await user.tab()
      await user.tab()
      await waitFor(() => expect(field(container)).toHaveAttribute("data-invalid"))
      expect(screen.getByText("The end date is before the start date.")).toBeInTheDocument()
      for (const spin of screen.getAllByRole("spinbutton")) expect(spin).toHaveAttribute("aria-invalid", "true")
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).not.toHaveBeenCalled()
      // Fixed: the error leaves with the problem.
      await typeDate(user, part("month, End date"), "11122026")
      await waitFor(() => expect(field(container)).not.toHaveAttribute("data-invalid"))
      expect(screen.queryByText("The end date is before the start date.")).toBeNull()
    })

    it("is invalid when a day between the two typed dates is unavailable", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      const { container } = render(<BookingForm onSubmit={onSubmit} defaultValue={["2026-11-09", "2026-11-10"]} unavailable={(date) => date === "2026-11-11"} />)
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).toHaveBeenCalledTimes(1)
      await typeDate(user, part("day, End date"), "13")
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).toHaveBeenCalledTimes(1)
      await waitFor(() => expect(field(container)).toHaveAttribute("data-invalid"))
      expect(screen.getByText("This date isn't available.")).toBeInTheDocument()
    })

    it("is invalid when the range is shorter than minDays or longer than maxDays, both ends counted", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      const { container } = render(<BookingForm onSubmit={onSubmit} defaultValue={["2026-11-02", "2026-11-03"]} minDays={3} maxDays={5} />)
      // The Field checks when focus leaves it.
      await user.click(part("month, Start date"))
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).not.toHaveBeenCalled()
      await waitFor(() => expect(screen.getByText("Choose at least 3 days.")).toBeInTheDocument())
      await typeDate(user, part("day, End date"), "04")
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).toHaveBeenCalledTimes(1)
      await typeDate(user, part("day, End date"), "06")
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).toHaveBeenCalledTimes(2)
      await typeDate(user, part("day, End date"), "07")
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).toHaveBeenCalledTimes(2)
      expect(screen.getByText("Choose at most 5 days.")).toBeInTheDocument()
      expect(field(container)).toHaveAttribute("data-invalid")
    })

    it("is invalid with one date and not the other", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      const { container } = render(<BookingForm onSubmit={onSubmit} />)
      await typeDate(user, part("month, Start date"), "11022026")
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).not.toHaveBeenCalled()
      await waitFor(() => expect(field(container)).toHaveAttribute("data-invalid"))
      expect(screen.getByText("Enter both dates.")).toBeInTheDocument()
    })

    it("is invalid when the end is typed halfway or falls after max, and focus goes to the end", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      const { container } = render(<BookingForm onSubmit={onSubmit} defaultValue={["2026-11-02", null]} max="2026-11-30" />)
      await typeDate(user, part("month, End date"), "1109")
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).not.toHaveBeenCalled()
      await waitFor(() => expect(screen.getByText("Enter a valid date.")).toBeInTheDocument())
      await typeDate(user, part("year, End date"), "2027")
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).not.toHaveBeenCalled()
      await waitFor(() => expect(field(container)).toHaveAttribute("data-invalid"))
      // The browser points at the start's hidden input, which holds the pair's error: the end takes the focus.
      hiddens(container)[0].focus()
      expect(part("month, End date")).toHaveFocus()
    })

    it("gives a Base UI Form the start date as the Field's value: the end never registers in its place", async () => {
      const user = userEvent.setup()
      const onFormSubmit = vi.fn()
      render(
        <Form onFormSubmit={onFormSubmit}>
          <Field name="stay">
            <FieldLabel>Stay</FieldLabel>
            <DateRangePicker locale="en-US" endName="until" defaultValue={["2026-11-02", "2026-11-09"]} />
          </Field>
          <button type="submit">Book</button>
        </Form>,
      )
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onFormSubmit).toHaveBeenCalledTimes(1)
      expect(onFormSubmit.mock.calls[0][0]).toEqual({ stay: "2026-11-02" })
    })

    it("takes its name and description from the Field, and its label focuses the start's first part", async () => {
      const user = userEvent.setup()
      const { container } = render(<BookingForm onSubmit={() => {}} />)
      expect(field(container)).toHaveAccessibleName("Stay")
      expect(field(container)).toHaveAccessibleDescription("Check-in, then check-out.")
      await user.click(screen.getByText("Stay"))
      expect(part("month, Start date")).toHaveFocus()
      expect(new Set(screen.getAllByRole("spinbutton").map((el) => el.id)).size).toBe(6)
    })
  })

  describe("states", () => {
    it("leaves the Tab order whole when disabled: no part of either date and no button", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <>
          <Stay disabled defaultValue={["2026-11-02", "2026-11-09"]} />
          <button>After</button>
        </>,
      )
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
      for (const hidden of hiddens(container)) expect(hidden).toBeDisabled()
    })

    it("keeps its dates and opens no calendar when read-only", async () => {
      const user = userEvent.setup()
      const { container } = render(<Stay readOnly defaultValue={["2026-11-02", "2026-11-09"]} />)
      await typeDate(user, part("month, End date"), "12")
      await user.keyboard("{Alt>}{ArrowDown}{/Alt}")
      expect(text(container)).toBe("11/02/2026–11/09/2026")
      await user.click(trigger())
      expect(screen.queryByRole("dialog")).toBeNull()
    })
  })

  describe("our parts", () => {
    it("takes every word from messages", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <Field validationMode="onBlur">
          <FieldLabel>Aufenthalt</FieldLabel>
          <DateRangePicker locale="en-US" defaultValue={["2026-11-09", "2026-11-02"]} messages={{ open: "Zeitraum wählen", start: "Anreise", end: "Abreise", order: "Die Abreise liegt vor der Anreise." }} />
          <FieldError />
        </Field>,
      )
      expect(screen.getByRole("spinbutton", { name: "month, Anreise Aufenthalt" })).toBeInTheDocument()
      expect(screen.getByRole("spinbutton", { name: "month, Abreise Aufenthalt" })).toBeInTheDocument()
      await user.click(screen.getByRole("spinbutton", { name: "month, Abreise Aufenthalt" }))
      await user.click(document.body)
      expect(await screen.findByText("Die Abreise liegt vor der Anreise.")).toBeInTheDocument()
      await user.click(screen.getByRole("button", { name: "Zeitraum wählen Aufenthalt" }))
      expect(await screen.findByRole("dialog", { name: "Zeitraum wählen" })).toBeInTheDocument()
    })

    it("takes an error from outside as its own", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <Field validationMode="onBlur">
          <FieldLabel>Stay</FieldLabel>
          <DateRangePicker locale="en-US" defaultValue={["2026-11-02", "2026-11-09"]} error="These nights are taken." />
          <FieldError />
        </Field>,
      )
      await user.click(part("month, Start date"))
      await user.click(document.body)
      expect(await screen.findByText("These nights are taken.")).toBeInTheDocument()
    })
  })

  describe("clearing and presets", () => {
    const weeks = [
      { label: "First week", value: ["2026-11-02", "2026-11-08"] as DateRange },
      { label: "Second week", value: ["2026-11-09", "2026-11-15"] as DateRange },
      { label: "December", value: ["2026-12-01", "2026-12-31"] as DateRange },
    ]
    const clear = () => screen.getByRole("button", { name: /^Clear/ })

    it("shows no clear button unless asked, and hides it while there is nothing to clear", async () => {
      const { container, rerender } = render(<Stay defaultValue={["2026-11-02", "2026-11-09"]} />)
      expect(container.querySelector("[data-date-picker-clear]")).toBeNull()
      rerender(<Stay key="empty" clearable />)
      expect(container.querySelector("[data-date-picker-clear]")).toHaveClass("invisible")
      rerender(<Stay key="filled" clearable defaultValue={["2026-11-02", null]} />)
      expect(container.querySelector("[data-date-picker-clear]")).not.toHaveClass("invisible")
      expect(clear()).toHaveAccessibleName("Clear, Stay")
    })

    it("empties both dates, digits typed halfway included, reports it and puts focus on the first part", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<Stay clearable defaultValue={["2026-11-02", null]} onValueChange={onValueChange} />)
      await typeDate(user, part("month, End date"), "1109")
      expect(text(container)).toBe("11/02/2026–11/09/yyyy")
      await user.click(clear())
      expect(text(container)).toBe("mm/dd/yyyy–mm/dd/yyyy")
      expect(onValueChange).toHaveBeenLastCalledWith([null, null], expect.objectContaining({ reason: "clear-press" }))
      expect(part("month, Start date")).toHaveFocus()
      for (const hidden of hiddens(container)) expect(hidden).toHaveValue("")
    })

    it("keeps the dates when the clear is canceled, and has no clear button when read-only or disabled", async () => {
      const user = userEvent.setup()
      const { container, rerender } = render(<Stay clearable defaultValue={["2026-11-02", "2026-11-09"]} onValueChange={(_value, details) => details.cancel()} />)
      await user.click(clear())
      expect(text(container)).toBe("11/02/2026–11/09/2026")
      rerender(<Stay key="read-only" clearable readOnly defaultValue={["2026-11-02", "2026-11-09"]} />)
      expect(container.querySelector("[data-date-picker-clear]")).toBeNull()
      rerender(<Stay key="disabled" clearable disabled defaultValue={["2026-11-02", "2026-11-09"]} />)
      expect(container.querySelector("[data-date-picker-clear]")).toBeNull()
    })

    it("lists the presets in a named group before the months, with the one in use pressed", async () => {
      const user = userEvent.setup()
      render(<Stay presets={weeks} defaultValue={["2026-11-09", "2026-11-15"]} />)
      await user.click(trigger())
      const calendar = await dialog()
      const group = within(calendar).getByRole("group", { name: "Presets" })
      expect(within(group).getAllByRole("button").map((button) => `${button.textContent}:${button.getAttribute("aria-pressed")}`)).toEqual(["First week:false", "Second week:true", "December:false"])
      expect(group.compareDocumentPosition(within(calendar).getAllByRole("grid")[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it("writes a preset's two dates, closes and returns focus to the button", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<Stay presets={weeks} onValueChange={onValueChange} />)
      await user.click(trigger())
      await user.click(within(await dialog()).getByRole("button", { name: "First week" }))
      expect(onValueChange).toHaveBeenLastCalledWith(["2026-11-02", "2026-11-08"], expect.objectContaining({ reason: "item-press" }))
      expect(text(container)).toBe("11/02/2026–11/08/2026")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(trigger()).toHaveFocus()
    })

    it("drops a half-picked range when a preset is picked, and stays open with closeOnSelect off", async () => {
      const user = userEvent.setup()
      const { container } = render(<Stay presets={weeks} closeOnSelect={false} defaultValue={["2026-11-02", "2026-11-03"]} />)
      await user.click(trigger())
      const calendar = await dialog()
      await user.click(day(calendar, /November 20, 2026/))
      await user.click(within(calendar).getByRole("button", { name: "Second week" }))
      expect(text(container)).toBe("11/09/2026–11/15/2026")
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      expect(calendar.querySelectorAll("[data-range-middle=true]")).toHaveLength(5)
      expect(within(calendar).getByRole("button", { name: "Second week" })).toHaveAttribute("aria-pressed", "true")
    })

    it("turns off a preset the field would refuse: past max, too long, or across an unavailable day", async () => {
      const user = userEvent.setup()
      const { rerender } = render(<Stay presets={weeks} max="2026-11-30" defaultOpen />)
      const off = async () => within(await dialog()).getAllByRole("button").filter((button) => button.closest("[data-slot=date-picker-presets]") && button.getAttribute("aria-disabled") === "true").map((button) => button.textContent)
      expect(await off()).toEqual(["December"])
      rerender(<Stay key="length" presets={weeks} maxDays={7} defaultOpen />)
      expect(await off()).toEqual(["December"])
      rerender(<Stay key="unavailable" presets={weeks} unavailable={(date) => date === "2026-11-11"} defaultOpen />)
      expect(await off()).toEqual(["Second week"])
      await user.click(within(await dialog()).getByRole("button", { name: "Second week" }))
      expect(screen.getByRole("dialog")).toBeInTheDocument()
    })

    it("takes the clear button's and the presets' names from messages", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Stay clearable presets={weeks} defaultValue={["2026-11-02", "2026-11-08"]} messages={{ clear: "Leeren", presets: "Zeitraum" }} />)
      expect(screen.getByRole("button", { name: "Leeren, Stay" })).toBeInTheDocument()
      await user.click(trigger())
      expect(within(await dialog()).getByRole("group", { name: "Zeitraum" })).toBeInTheDocument()
    })
  })

  describe("axe", () => {
    it("has no violations closed, open, invalid, read-only and disabled", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <main>
          <Field>
            <FieldLabel>Stay</FieldLabel>
            <DateRangePicker locale="en-US" defaultValue={["2026-11-02", "2026-11-09"]} />
          </Field>
          <Field invalid>
            <FieldLabel>Trip</FieldLabel>
            <DateRangePicker locale="en-US" />
            <FieldError match>Enter both dates.</FieldError>
          </Field>
          <DateRangePicker aria-label="Signed" locale="en-US" readOnly defaultValue={["2026-11-02", "2026-11-09"]} />
          <DateRangePicker aria-label="Closed" locale="en-US" disabled />
          <DateRangePicker aria-label="Period" locale="en-US" clearable presets={[{ label: "First week", value: ["2026-11-02", "2026-11-08"] }]} defaultValue={["2026-11-02", "2026-11-08"]} />
          <DateRangePicker aria-label="Period, empty" locale="en-US" clearable />
        </main>,
      )
      await expectNoA11yViolations(container)
      await user.click(screen.getByRole("button", { name: "Choose dates Stay" }))
      await dialog()
      await expectNoA11yViolations(document.body)
    })
  })
})
