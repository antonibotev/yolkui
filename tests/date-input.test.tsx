import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DateInput } from "@/components/ui/date-input"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { expectNoA11yViolations } from "./a11y"

const part = (name: string) => screen.getByRole("spinbutton", { name: new RegExp(`^${name.replace("/", "\\/")}(,| |$)`) })
const parts = () => screen.getAllByRole("spinbutton").map((el) => el.getAttribute("aria-label")!.split(",")[0])
const shown = (container: Element) => [...container.querySelectorAll("[data-slot=date-input-segment]")].map((el) => (el as HTMLInputElement).value ?? el.textContent).join("")
const text = (container: Element) =>
  [...container.querySelectorAll("[data-slot=date-input-segment]")]
    .map((el) => (el instanceof HTMLInputElement ? el.value || el.placeholder : el.textContent))
    .join("")
const hidden = (container: Element) => container.querySelector<HTMLInputElement>("input[aria-hidden=true]")!

afterEach(() => {
  document.documentElement.lang = ""
})

describe("DateInput", () => {
  describe("parts", () => {
    it("shows each unit as a spinbutton in the locale's order", () => {
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-11-02" />)
      expect(screen.getByRole("group", { name: "Start date" })).toBeInTheDocument()
      expect(parts()).toEqual(["month", "day", "year"])
      expect(text(container)).toBe("11/02/2026")
    })

    it("orders the parts another locale's way", () => {
      const { container } = render(<DateInput aria-label="Datum" locale="de-DE" defaultValue="2026-11-02" />)
      expect(parts()).toEqual(["Tag", "Monat", "Jahr"])
      expect(text(container)).toBe("02.11.2026")
    })

    it("names each part and gives its value, range and text", () => {
      render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-02-02" />)
      const day = part("day")
      expect(day).toHaveAttribute("aria-valuenow", "2")
      expect(day).toHaveAttribute("aria-valuemin", "1")
      expect(day).toHaveAttribute("aria-valuemax", "28")
      expect(day).toHaveAttribute("aria-valuetext", "02")
    })

    it("reads a month by its name too", { tags: ["@enhancement"] }, () => {
      render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-11-02" />)
      expect(part("month")).toHaveAttribute("aria-valuetext", "11, November")
    })

    it("says an empty part is empty and shows the locale's letters for it", { tags: ["@enhancement"] }, () => {
      const { container, unmount } = render(<DateInput aria-label="Start date" locale="en-US" />)
      expect(part("month")).toHaveAttribute("aria-valuetext", "Empty")
      expect(part("month")).not.toHaveAttribute("aria-valuenow")
      expect(text(container)).toBe("mm/dd/yyyy")
      unmount()
      const german = render(<DateInput aria-label="Datum" locale="de-DE" />)
      expect(text(german.container)).toBe("TT.MM.JJJJ")
      german.unmount()
      const french = render(<DateInput aria-label="Date" locale="fr-FR" />)
      expect(text(french.container)).toBe("jj/mm/aaaa")
    })

    it("names each part by its unit and the field, and gives the description to the first one", { tags: ["@enhancement"] }, () => {
      render(
        <>
          <DateInput aria-label="Start date" locale="en-US" />
          <Field>
            <FieldLabel>Birthday</FieldLabel>
            <DateInput locale="en-US" />
            <FieldDescription>We send a card on the day.</FieldDescription>
          </Field>
        </>,
      )
      expect(screen.getByRole("spinbutton", { name: "month, Start date" })).toBeInTheDocument()
      expect(screen.getByRole("spinbutton", { name: "month Birthday" })).toHaveAccessibleDescription("We send a card on the day.")
      expect(screen.getByRole("spinbutton", { name: "day Birthday" })).not.toHaveAccessibleDescription()
    })

    it("gives AM and PM no number range", { tags: ["@enhancement"] }, () => {
      render(<DateInput aria-label="Departure" locale="en-US" granularity="minute" defaultValue="2026-11-02T14:30" />)
      const period = part("AM/PM")
      expect(period).toHaveAttribute("aria-valuetext", "PM")
      expect(period).not.toHaveAttribute("aria-valuemin")
      expect(period).not.toHaveAttribute("aria-valuemax")
    })

    it("hides the text between the parts from a screen reader", () => {
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" />)
      const literals = container.querySelectorAll("[data-type=literal]")
      expect(literals).toHaveLength(2)
      literals.forEach((literal) => expect(literal).toHaveAttribute("aria-hidden", "true"))
    })
  })

  describe("typing", () => {
    it("fills each part, moves on and reports the date once", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" onValueChange={onValueChange} />)
      await user.click(part("month"))
      await user.keyboard("11042026")
      expect(text(container)).toBe("11/04/2026")
      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueChange.mock.calls[0][0]).toBe("2026-11-04")
      expect(onValueChange.mock.calls[0][1].reason).toBe("input-change")
      expect(part("year")).toHaveFocus()
    })

    it("moves on at once after a digit that cannot start a longer number", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" />)
      await user.click(part("month"))
      await user.keyboard("4")
      expect(part("day")).toHaveFocus()
      expect(text(container)).toBe("04/dd/yyyy")
    })

    it("shows a part as typed until it is done", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" />)
      await user.click(part("month"))
      await user.keyboard("1")
      expect(part("month")).toHaveFocus()
      expect(text(container)).toBe("1/dd/yyyy")
      await user.tab()
      expect(text(container)).toBe("01/dd/yyyy")
    })

    it("moves to the next part on a separator", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" />)
      await user.click(part("month"))
      await user.keyboard("1/")
      expect(part("day")).toHaveFocus()
      expect(text(container)).toBe("01/dd/yyyy")
    })

    it("keeps every part when a date is typed with its separators over a filled one", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2020-01-01" />)
      await user.click(part("month"))
      await user.keyboard("11/04/2026")
      expect(text(container)).toBe("11/04/2026")
      expect(hidden(container)).toHaveValue("2026-11-04")
    })

    it("moves a day past the end of a new month back to its last day", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-01-31" />)
      await user.click(part("month"))
      await user.keyboard("2")
      expect(text(container)).toBe("02/28/2026")
      expect(hidden(container)).toHaveValue("2026-02-28")
    })

    it("fills every part from a pasted date, written as ISO or the locale's way", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" onValueChange={onValueChange} />)
      await user.click(part("day"))
      await user.paste("2026-11-02")
      expect(text(container)).toBe("11/02/2026")
      expect(onValueChange.mock.calls[0][1].reason).toBe("input-paste")
      await user.paste("12/25/2027")
      expect(hidden(container)).toHaveValue("2027-12-25")
    })

    it("fills a part from digits an input method commits", () => {
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" />)
      fireEvent.change(part("month"), { target: { value: "１１" } })
      expect(text(container)).toBe("11/dd/yyyy")
    })

    it("removes the last digit, then empties the part, then moves back on Backspace", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-11-04" onValueChange={onValueChange} />)
      await user.click(part("year"))
      await user.keyboard("{Backspace}")
      expect(text(container)).toBe("11/04/yyyy")
      expect(onValueChange).toHaveBeenLastCalledWith(null, expect.objectContaining({ reason: "input-change" }))
      await user.keyboard("{Backspace}")
      expect(part("day")).toHaveFocus()
      await user.keyboard("{Delete}")
      expect(text(container)).toBe("11/dd/yyyy")
      expect(part("day")).toHaveFocus()
    })
  })

  describe("keyboard", () => {
    it("steps a part with ArrowUp and ArrowDown and wraps around", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-12-31" onValueChange={onValueChange} />)
      await user.click(part("month"))
      await user.keyboard("{ArrowUp}")
      expect(text(container)).toBe("01/31/2026")
      expect(onValueChange).toHaveBeenLastCalledWith("2026-01-31", expect.objectContaining({ reason: "keyboard" }))
      await user.keyboard("{ArrowDown}")
      expect(text(container)).toBe("12/31/2026")
    })

    it("starts an empty part at today on an arrow key", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<DateInput aria-label="Start date" locale="en-US" />)
      await user.click(part("year"))
      await user.keyboard("{ArrowUp}")
      expect(part("year")).toHaveValue(String(new Date().getFullYear()))
    })

    it("takes bigger steps with PageUp and PageDown", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-06-10" />)
      await user.click(part("year"))
      await user.keyboard("{PageUp}")
      expect(text(container)).toBe("06/10/2031")
      await user.click(part("month"))
      await user.keyboard("{PageDown}")
      expect(text(container)).toBe("03/10/2031")
      await user.click(part("day"))
      await user.keyboard("{PageUp}")
      expect(text(container)).toBe("03/17/2031")
    })

    it("goes to a part's first and last values with Home and End", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-02-10" />)
      await user.click(part("day"))
      await user.keyboard("{End}")
      expect(text(container)).toBe("02/28/2026")
      await user.keyboard("{Home}")
      expect(text(container)).toBe("02/01/2026")
    })

    it("moves between parts with ArrowLeft and ArrowRight", async () => {
      const user = userEvent.setup()
      render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-02-10" />)
      await user.click(part("month"))
      await user.keyboard("{ArrowRight}")
      expect(part("day")).toHaveFocus()
      await user.keyboard("{ArrowRight}{ArrowRight}")
      expect(part("year")).toHaveFocus()
      await user.keyboard("{ArrowLeft}")
      expect(part("day")).toHaveFocus()
    })

    it("follows the order on screen for a locale written right to left", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="التاريخ" locale="ar-EG" defaultValue="2026-02-10" />)
      expect(container.querySelector("[dir=rtl]")).not.toBeNull()
      const all = screen.getAllByRole("spinbutton")
      await user.click(all[0])
      await user.keyboard("{ArrowLeft}")
      expect(all[1]).toHaveFocus()
      await user.keyboard("{ArrowRight}")
      expect(all[0]).toHaveFocus()
    })

    it("moves through the parts with Tab, then out", async () => {
      const user = userEvent.setup()
      render(
        <>
          <DateInput aria-label="Start date" locale="en-US" />
          <button>After</button>
        </>,
      )
      await user.tab()
      expect(part("month")).toHaveFocus()
      await user.tab()
      expect(part("day")).toHaveFocus()
      await user.tab()
      expect(part("year")).toHaveFocus()
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("leaves the keys alone while an input method composes", { tags: ["@enhancement"] }, () => {
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-02-10" />)
      fireEvent.keyDown(part("day"), { key: "ArrowUp", isComposing: true })
      expect(text(container)).toBe("02/10/2026")
    })
  })

  describe("the pointer", () => {
    it("sends a press on the box to the nearest part", () => {
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" />)
      const boxes: Record<string, [number, number]> = { month: [10, 30], day: [40, 60], year: [70, 110] }
      for (const [name, [left, right]] of Object.entries(boxes)) {
        part(name).getBoundingClientRect = () => ({ left, right, top: 0, bottom: 20, width: right - left, height: 20, x: left, y: 0, toJSON: () => ({}) })
      }
      fireEvent.mouseDown(container.querySelector("[data-slot=date-input]")!, { clientX: 200 })
      expect(part("year")).toHaveFocus()
      fireEvent.mouseDown(container.querySelector("[data-type=literal]")!, { clientX: 33 })
      expect(part("month")).toHaveFocus()
    })
  })

  describe("time", () => {
    it("takes hours, minutes and AM or PM", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Departure" locale="en-US" granularity="minute" defaultValue="2026-11-02T09:05" />)
      expect(parts()).toEqual(["month", "day", "year", "hour", "minute", "AM/PM"])
      expect(text(container)).toBe("11/02/2026, 09:05 AM")
      await user.click(part("AM/PM"))
      await user.keyboard("p")
      expect(hidden(container)).toHaveValue("2026-11-02T21:05")
      await user.click(part("hour"))
      await user.keyboard("{ArrowUp}")
      expect(hidden(container)).toHaveValue("2026-11-02T22:05")
    })

    it("has no AM or PM on a 24-hour clock", () => {
      const { container } = render(<DateInput aria-label="Abfahrt" locale="de-DE" granularity="minute" defaultValue="2026-11-02T21:05" />)
      expect(parts()).toEqual(["Tag", "Monat", "Jahr", "Stunde", "Minute"])
      expect(text(container)).toBe("02.11.2026, 21:05")
    })

    it("shows seconds when asked, and the hour alone when asked", () => {
      const seconds = render(<DateInput aria-label="At" locale="en-GB" granularity="second" defaultValue="2026-11-02T21:05:09" />)
      expect(text(seconds.container)).toBe("02/11/2026, 21:05:09")
      expect(hidden(seconds.container)).toHaveValue("2026-11-02T21:05:09")
      seconds.unmount()
      const hours = render(<DateInput aria-label="At" locale="en-GB" granularity="hour" hourCycle={12} defaultValue="2026-11-02T21:00" />)
      expect(parts().slice(0, 4)).toEqual(["day", "month", "year", "hour"])
      expect(parts()).toHaveLength(5)
      expect(hidden(hours.container)).toHaveValue("2026-11-02T21:00")
    })
  })

  describe("value", () => {
    it("follows a controlled value, and null empties it", () => {
      function Controlled() {
        const [value, setValue] = React.useState<string | null>("2026-11-02")
        return (
          <>
            <button onClick={() => setValue("2026-12-25")}>Christmas</button>
            <button onClick={() => setValue(null)}>Clear</button>
            <DateInput aria-label="Due date" locale="en-US" value={value} onValueChange={setValue} />
          </>
        )
      }
      const { container } = render(<Controlled />)
      fireEvent.click(screen.getByRole("button", { name: "Christmas" }))
      expect(text(container)).toBe("12/25/2026")
      fireEvent.click(screen.getByRole("button", { name: "Clear" }))
      expect(text(container)).toBe("mm/dd/yyyy")
    })

    it("keeps the date when a change is canceled", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-11-02" onValueChange={(_, details) => details.cancel()} />)
      await user.click(part("month"))
      await user.keyboard("{ArrowUp}")
      expect(text(container)).toBe("11/02/2026")
      expect(hidden(container)).toHaveValue("2026-11-02")
    })

    it("ignores a value that is not a date", { tags: ["@enhancement"] }, () => {
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" defaultValue="2026-02-31" />)
      expect(text(container)).toBe("mm/dd/yyyy")
    })
  })

  describe("in a form", () => {
    const submitted = (form: HTMLFormElement) => Object.fromEntries(new FormData(form))

    it("submits the ISO date under its name", () => {
      const { container } = render(
        <form>
          <DateInput aria-label="Start date" locale="en-US" name="start" defaultValue="2026-11-02" />
          <DateInput aria-label="Departure" locale="en-US" name="departure" granularity="minute" defaultValue="2026-11-02T14:30" />
        </form>,
      )
      expect(submitted(container.querySelector("form")!)).toEqual({ start: "2026-11-02", departure: "2026-11-02T14:30" })
    })

    it("submits the form on Enter with what was typed, with or without a submit button", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        return submitted(event.currentTarget)
      })
      render(
        <form onSubmit={onSubmit}>
          <DateInput aria-label="Start date" locale="en-US" name="start" defaultValue="2026-11-02" />
        </form>,
      )
      await user.click(part("day"))
      await user.keyboard("1{Enter}")
      expect(onSubmit).toHaveBeenCalledTimes(1)
      expect(onSubmit.mock.results[0].value).toEqual({ start: "2026-11-01" })
    })

    it("brings back the default date when the form resets", () => {
      const onValueChange = vi.fn()
      const { container } = render(
        <form>
          <DateInput aria-label="Start date" locale="en-US" name="start" defaultValue="2026-11-02" onValueChange={onValueChange} />
          <button type="reset">Reset</button>
        </form>,
      )
      fireEvent.keyDown(part("day"), { key: "ArrowUp" })
      expect(text(container)).toBe("11/03/2026")
      fireEvent.click(screen.getByRole("button", { name: "Reset" }))
      expect(text(container)).toBe("11/02/2026")
      expect(onValueChange).toHaveBeenLastCalledWith("2026-11-02", expect.objectContaining({ reason: "none" }))
    })

    it("stops a form with a date typed halfway", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
      const { container } = render(
        <form onSubmit={onSubmit}>
          <DateInput aria-label="Start date" locale="en-US" name="start" />
          <button type="submit">Book</button>
        </form>,
      )
      await user.click(part("month"))
      await user.keyboard("11")
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).not.toHaveBeenCalled()
      expect(hidden(container).validationMessage).toBe("Enter a valid date.")
      await user.click(part("day"))
      await user.keyboard("042026")
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it("sends focus to the first empty part when the browser points at the field", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" />)
      await user.click(part("month"))
      await user.keyboard("11")
      act(() => hidden(container).focus())
      expect(part("day")).toHaveFocus()
    })

    it("takes focus back when the browser left it on the hidden input without a focus event, as WebKit does", { tags: ["@enhancement"] }, async () => {
      vi.useFakeTimers()
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" required />)
      const input = hidden(container)
      // Focus lands there with no focus event, then the form reports the field.
      Object.defineProperty(document, "activeElement", { configurable: true, get: () => input })
      fireEvent.invalid(input)
      // Only the lookup after the browser's own focus is under test: hand activeElement back first.
      const focus = vi.spyOn(part("month"), "focus")
      act(() => vi.runAllTimers())
      delete (document as unknown as { activeElement?: Element }).activeElement
      vi.useRealTimers()
      expect(focus).toHaveBeenCalled()
    })

    it("tells the browser its message can go once the date is right or focus leaves the field", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const { container } = render(
        <>
          <DateInput aria-label="Start date" locale="en-US" required />
          <button type="button">Next</button>
        </>,
      )
      const blurred = vi.fn()
      hidden(container).addEventListener("blur", blurred)
      // A form stopped on the empty date, and focus went on to a part.
      fireEvent.invalid(hidden(container))
      await user.click(part("month"))
      await user.keyboard("11")
      expect(blurred).not.toHaveBeenCalled()
      await user.keyboard("042026")
      expect(blurred).toHaveBeenCalledTimes(1)
      // A date still wrong when focus leaves: the message goes then.
      await user.click(part("year"))
      await user.keyboard("{Backspace}")
      fireEvent.invalid(hidden(container))
      expect(blurred).toHaveBeenCalledTimes(1)
      await user.click(screen.getByRole("button", { name: "Next" }))
      expect(blurred).toHaveBeenCalledTimes(2)
    })

    it("stops a form with a required date left empty", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
      const { container } = render(
        <form onSubmit={onSubmit}>
          <DateInput aria-label="Start date" locale="en-US" name="start" required />
          <button type="submit">Book</button>
        </form>,
      )
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).not.toHaveBeenCalled()
      expect(hidden(container).validity.valueMissing).toBe(true)
    })

    it("holds a date before min or after max to be out of range", () => {
      const { container } = render(<DateInput aria-label="Check-in" locale="en-US" min="2026-01-01" max="2026-12-31" defaultValue="2026-06-15" />)
      expect(hidden(container).validity.valid).toBe(true)
      fireEvent.keyDown(part("year"), { key: "ArrowUp" })
      expect(hidden(container).validity.rangeOverflow).toBe(true)
      fireEvent.keyDown(part("year"), { key: "ArrowDown" })
      fireEvent.keyDown(part("year"), { key: "ArrowDown" })
      expect(hidden(container).validity.rangeUnderflow).toBe(true)
    })

    it("takes any time on the day max names", { tags: ["@enhancement"] }, () => {
      const { container } = render(<DateInput aria-label="Until" locale="en-GB" granularity="minute" max="2026-12-31" defaultValue="2026-12-31T23:30" />)
      expect(hidden(container).validity.valid).toBe(true)
    })

    it("holds an unavailable date to be invalid, with its message", () => {
      const weekend = (date: string) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay())
      const { container } = render(<DateInput aria-label="Delivery date" locale="en-US" unavailable={weekend} defaultValue="2026-11-02" />)
      expect(hidden(container).validity.valid).toBe(true)
      fireEvent.keyDown(part("day"), { key: "ArrowDown" })
      expect(hidden(container).validationMessage).toBe("This date isn't available.")
    })

    it("takes its words from messages", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Fecha" locale="es-ES" messages={{ incomplete: "Escribe una fecha completa.", empty: "Vacío" }} />)
      expect(part("mes")).toHaveAttribute("aria-valuetext", "Vacío")
      await user.click(part("día"))
      await user.keyboard("4")
      expect(hidden(container).validationMessage).toBe("Escribe una fecha completa.")
    })
  })

  describe("in a Field", () => {
    it("takes its name from the label, which focuses the first part", async () => {
      const user = userEvent.setup()
      render(
        <Field>
          <FieldLabel>Birthday</FieldLabel>
          <DateInput locale="en-US" />
          <FieldDescription>We send a card on the day.</FieldDescription>
        </Field>,
      )
      const group = screen.getByRole("group", { name: "Birthday" })
      expect(group).toHaveAccessibleDescription("We send a card on the day.")
      await user.click(screen.getByText("Birthday"))
      expect(part("month")).toHaveFocus()
    })

    it("turns invalid with the Field and shows its error", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Field validationMode="onBlur">
            <FieldLabel>Start date</FieldLabel>
            <DateInput locale="en-US" />
            <FieldError />
          </Field>
          <button>After</button>
        </>,
      )
      const group = screen.getByRole("group", { name: "Start date" })
      await user.click(part("month"))
      await user.keyboard("11")
      expect(group).not.toHaveAttribute("data-invalid")
      await user.click(screen.getByRole("button", { name: "After" }))
      expect(group).toHaveAttribute("data-invalid")
      expect(part("month")).toHaveAttribute("aria-invalid", "true")
      expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid date.")
      await user.click(part("day"))
      await user.keyboard("042026")
      expect(group).not.toHaveAttribute("data-invalid")
      expect(screen.queryByRole("alert")).toBeNull()
    })

    it("is disabled by its Field", () => {
      render(
        <Field disabled>
          <FieldLabel>Start date</FieldLabel>
          <DateInput locale="en-US" defaultValue="2026-11-02" />
        </Field>,
      )
      expect(part("month")).toBeDisabled()
    })
  })

  describe("states", () => {
    it("takes focus but does not change when read-only", async () => {
      const user = userEvent.setup()
      const { container } = render(<DateInput aria-label="Signed on" locale="en-US" defaultValue="2026-11-02" readOnly />)
      await user.click(part("day"))
      expect(part("day")).toHaveFocus()
      await user.keyboard("{ArrowUp}5{Backspace}")
      expect(text(container)).toBe("11/02/2026")
      expect(container.querySelector("[data-slot=date-input]")).toHaveAttribute("data-readonly")
    })

    it("never stops its form when read-only, even required and empty", { tags: ["@enhancement"] }, () => {
      const { container } = render(
        <form>
          <DateInput aria-label="Signed on" locale="en-US" name="signed" required readOnly unavailable={() => true} />
        </form>,
      )
      expect(container.querySelector("form")!.checkValidity()).toBe(true)
    })

    it("cannot be focused or submitted when disabled", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <form>
          <DateInput aria-label="Start date" locale="en-US" name="start" defaultValue="2026-11-02" disabled />
          <button>After</button>
        </form>,
      )
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
      expect(new FormData(container.querySelector("form")!).has("start")).toBe(false)
      expect(container.querySelector("[data-slot=date-input]")).toHaveAttribute("data-disabled")
    })
  })

  describe("our parts", () => {
    it("wears Input's surface, as wide as its date, at Button's sizes", { tags: ["@enhancement"] }, () => {
      const { container } = render(<DateInput aria-label="Start date" locale="en-US" size="lg" shape="pill" className="mt-2" />)
      const surface = container.querySelector("[data-slot=date-input]")
      expect(surface).toHaveClass("bg-soft", "shadow-soft", "w-fit", "h-10", "rounded-full", "mt-2")
      expect(surface).toHaveAttribute("data-size", "lg")
      expect(surface).toHaveAttribute("data-shape", "pill")
    })

    it("keeps each part as wide as its widest text, so nothing moves while a date is typed", { tags: ["@enhancement"] }, () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {})
      render(<DateInput aria-label="Departure" locale="en-US" granularity="minute" />)
      const widest = (name: string) => [...part(name).parentElement!.querySelectorAll("span[aria-hidden=true]")].map((el) => el.textContent)
      // The two-digit parts share their letters, so they are all equally wide.
      expect(widest("month")).toEqual(["mm", "dd", "hh", "00"])
      expect(widest("day")).toEqual(widest("month"))
      expect(widest("hour")).toEqual(widest("month"))
      // The year keeps the same spare room as they do, so the gaps match once the date holds digits.
      expect(widest("year")).toEqual(["yyyy", "00mm", "00dd", "00hh", "0000"])
      expect(widest("AM/PM")).toEqual(["AM", "PM"])
      expect(error).not.toHaveBeenCalled()
      error.mockRestore()
    })

    it("paints English first and the page's language once it has hydrated", { tags: ["@enhancement"] }, () => {
      document.documentElement.lang = "de"
      const { container } = render(<DateInput aria-label="Datum" defaultValue="2026-11-02" />)
      expect(text(container)).toBe("02.11.2026")
    })

    it("falls back to English for a language tag Intl refuses", { tags: ["@enhancement"] }, () => {
      const { container } = render(<DateInput aria-label="Start date" locale="not a locale" defaultValue="2026-11-02" />)
      expect(text(container)).toBe("11/02/2026")
    })

    it("warns in development when nothing names it", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<DateInput locale="en-US" />)
      await act(() => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))))
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI DateInput: it has no name"), expect.anything())
      warn.mockRestore()
    })
  })

  describe("axe", () => {
    it("has no violations empty, filled, with a time, invalid, read-only and disabled", async () => {
      const { container } = render(
        <form>
          <Field>
            <FieldLabel>Birthday</FieldLabel>
            <DateInput locale="en-US" />
            <FieldDescription>We send a card on the day.</FieldDescription>
          </Field>
          <DateInput aria-label="Start date" locale="en-US" defaultValue="2026-11-02" />
          <DateInput aria-label="Departure" locale="en-US" granularity="minute" defaultValue="2026-11-02T14:30" />
          <DateInput aria-label="Check-in" locale="en-US" defaultValue="2026-11-02" aria-invalid />
          <DateInput aria-label="Signed on" locale="en-US" defaultValue="2026-11-02" readOnly />
          <DateInput aria-label="Closed" locale="en-US" defaultValue="2026-11-02" disabled />
        </form>,
      )
      await expectNoA11yViolations(container)
      expect(shown(container)).toContain("11/02/2026")
    })
  })
})
