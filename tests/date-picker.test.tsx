import * as React from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { expectNoA11yViolations } from "./a11y"

const part = (name: string) => screen.getByRole("spinbutton", { name: new RegExp(`^${name}(,| |$)`) })
const trigger = () => screen.getByRole("button", { name: /^Choose a date/ })
const hidden = (container: Element) => container.querySelector<HTMLInputElement>("input[aria-hidden=true]")!
const text = (container: Element) =>
  [...container.querySelectorAll("[data-slot=date-input-segment]")]
    .map((el) => (el instanceof HTMLInputElement ? el.value || el.placeholder : el.textContent))
    .join("")
const dialog = () => screen.findByRole("dialog", { name: "Choose a date" })
const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

describe("DatePicker", () => {
  describe("with today outside min and max", () => {
    it.each([
      ["past the last day", { max: "2001-12-20" }, "December 2001"],
      ["before the first day", { min: "2999-03-10" }, "March 2999"],
    ])("opens on the nearest month with a day to pick when today is %s, and returns focus", async (_, limits, month) => {
      const user = userEvent.setup()
      render(<DatePicker aria-label="Start date" locale="en-US" {...limits} />)
      await user.click(trigger())
      const popup = await dialog()
      expect(within(popup).getByRole("grid", { name: month })).toBeInTheDocument()
      await waitFor(() => expect(document.activeElement).toHaveAttribute("data-day", expect.stringMatching(/^(2001-12|2999-03)/)))
      expect(document.activeElement).toBeEnabled()
      await user.keyboard("{Escape}")
      await waitFor(() => expect(trigger()).toHaveFocus())
    })

    it("keeps focus inside when no day in the month can be picked", async () => {
      const user = userEvent.setup()
      render(<DatePicker aria-label="Start date" locale="en-US" unavailable={() => true} />)
      await user.click(trigger())
      const popup = await dialog()
      await waitFor(() => expect(popup).toContainElement(document.activeElement as HTMLElement))
      await user.keyboard("{Escape}")
      await waitFor(() => expect(trigger()).toHaveFocus())
    })
  })

  describe("the field", () => {
    it("is a Date Input with a button that names what it opens and which date it is for", () => {
      const { container } = render(
        <>
          <DatePicker aria-label="Start date" locale="en-US" defaultValue="2026-11-02" />
          <Field>
            <FieldLabel>Birthday</FieldLabel>
            <DatePicker locale="en-US" />
          </Field>
        </>,
      )
      expect(text(container.querySelector("[data-slot=date-input]")!)).toBe("11/02/2026")
      expect(screen.getByRole("button", { name: "Choose a date, Start date" })).toHaveAttribute("aria-haspopup", "dialog")
      expect(screen.getByRole("button", { name: "Choose a date Birthday" })).toHaveAttribute("aria-expanded", "false")
    })

    it("types a date as a Date Input does, and reports it once", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<DatePicker aria-label="Start date" locale="en-US" onValueChange={onValueChange} />)
      await user.click(part("month"))
      await user.keyboard("11042026")
      expect(hidden(container)).toHaveValue("2026-11-04")
      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueChange.mock.calls[0][1].reason).toBe("input-change")
    })

    it("keeps a press on its button from moving focus to a part", async () => {
      const user = userEvent.setup()
      render(<DatePicker aria-label="Start date" locale="en-US" />)
      await user.click(trigger())
      expect(await dialog()).toBeInTheDocument()
    })
  })

  describe("the calendar", () => {
    it("opens as a dialog with focus on the selected day, and Escape closes it back to the button", async () => {
      const user = userEvent.setup()
      render(<DatePicker aria-label="Start date" locale="en-US" defaultValue="2026-11-02" />)
      await user.click(trigger())
      const calendar = await dialog()
      expect(trigger()).toHaveAttribute("aria-expanded", "true")
      await waitFor(() => expect(within(calendar).getByRole("button", { name: /November 2, 2026, selected/ })).toHaveFocus())
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(trigger()).toHaveFocus()
    })

    it("puts focus on today when nothing is selected", async () => {
      const user = userEvent.setup()
      render(<DatePicker aria-label="Start date" locale="en-US" />)
      await user.click(trigger())
      const calendar = await dialog()
      await waitFor(() => expect(within(calendar).getByRole("button", { name: /^Today/ })).toHaveFocus())
    })

    it("fills the field with the picked day, closes and returns focus to the button", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<DatePicker aria-label="Start date" locale="en-US" defaultValue="2026-11-02" onValueChange={onValueChange} />)
      await user.click(trigger())
      await user.click(within(await dialog()).getByRole("button", { name: /November 17, 2026/ }))
      expect(text(container)).toBe("11/17/2026")
      expect(hidden(container)).toHaveValue("2026-11-17")
      expect(onValueChange).toHaveBeenLastCalledWith("2026-11-17", expect.objectContaining({ reason: "item-press" }))
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(trigger()).toHaveFocus()
    })

    it("picks a day with the arrow keys and Enter", async () => {
      const user = userEvent.setup()
      const { container } = render(<DatePicker aria-label="Start date" locale="en-US" defaultValue="2026-11-02" />)
      await user.click(trigger())
      const calendar = await dialog()
      await waitFor(() => expect(within(calendar).getByRole("button", { name: /November 2, 2026/ })).toHaveFocus())
      await user.keyboard("{ArrowRight}{ArrowDown}{Enter}")
      expect(hidden(container)).toHaveValue("2026-11-10")
    })

    it("stays open after a pick with closeOnSelect off", async () => {
      const user = userEvent.setup()
      const { container } = render(<DatePicker aria-label="Start date" locale="en-US" defaultValue="2026-11-02" closeOnSelect={false} />)
      await user.click(trigger())
      await user.click(within(await dialog()).getByRole("button", { name: /November 17, 2026/ }))
      expect(hidden(container)).toHaveValue("2026-11-17")
      expect(screen.getByRole("dialog")).toBeInTheDocument()
    })

    it("keeps the picked day when it is picked again", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const { container } = render(<DatePicker aria-label="Start date" locale="en-US" defaultValue="2026-11-02" closeOnSelect={false} />)
      await user.click(trigger())
      const failed = vi.fn()
      window.addEventListener("error", failed)
      const calendar = await dialog()
      await user.click(within(calendar).getByRole("button", { name: /November 2, 2026/ }))
      window.removeEventListener("error", failed)
      expect(failed).not.toHaveBeenCalled()
      expect(hidden(container)).toHaveValue("2026-11-02")
      expect(within(calendar).getByRole("button", { name: /November 2, 2026, selected/ })).toBeInTheDocument()
    })

    it("opens from a part with Alt+ArrowDown", async () => {
      const user = userEvent.setup()
      render(<DatePicker aria-label="Start date" locale="en-US" defaultValue="2026-11-02" />)
      await user.click(part("day"))
      await user.keyboard("{Alt>}{ArrowDown}{/Alt}")
      expect(await dialog()).toBeInTheDocument()
    })

    it("opens on the month of a typed date", async () => {
      const user = userEvent.setup()
      render(<DatePicker aria-label="Start date" locale="en-US" />)
      await user.click(part("month"))
      await user.keyboard("03152031")
      await user.click(trigger())
      const calendar = await dialog()
      expect(within(calendar).getByText("March 2031")).toBeInTheDocument()
      await waitFor(() => expect(within(calendar).getByRole("button", { name: /March 15, 2031, selected/ })).toHaveFocus())
    })

    it("closes on a press outside", async () => {
      const user = userEvent.setup()
      render(
        <>
          <DatePicker aria-label="Start date" locale="en-US" />
          <button>Elsewhere</button>
        </>,
      )
      await user.click(trigger())
      await dialog()
      await user.click(screen.getByRole("button", { name: "Elsewhere" }))
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    })

    it("refuses the days before min, after max and the unavailable ones", async () => {
      const user = userEvent.setup()
      const weekend = (date: string) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay())
      const { container } = render(<DatePicker aria-label="Delivery" locale="en-US" defaultValue="2026-11-10" min="2026-11-05" max="2026-11-20" unavailable={weekend} />)
      await user.click(trigger())
      const calendar = await dialog()
      for (const day of ["November 4, 2026", "November 21, 2026", "November 14, 2026", "November 15, 2026"]) {
        expect(within(calendar).getByRole("button", { name: new RegExp(day) }), day).toBeDisabled()
      }
      expect(within(calendar).getByRole("button", { name: /November 12, 2026/ })).toBeEnabled()
      await user.click(within(calendar).getByRole("button", { name: /November 14, 2026/ }))
      expect(hidden(container)).toHaveValue("2026-11-10")
    })

    it("takes the Calendar's own props: lists for the month and year", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<DatePicker aria-label="Birthday" locale="en-US" defaultValue="1990-05-12" calendar={{ captionLayout: "dropdown", startMonth: new Date(1930, 0), endMonth: new Date(2026, 11) }} />)
      await user.click(trigger())
      const calendar = await dialog()
      expect(within(calendar).getAllByRole("combobox").length).toBeGreaterThanOrEqual(2)
    })
  })

  describe("time", () => {
    it("keeps the time when the day changes", async () => {
      const user = userEvent.setup()
      const { container } = render(<DatePicker aria-label="Departure" locale="en-US" granularity="minute" defaultValue="2026-11-02T14:30" />)
      await user.click(trigger())
      await user.click(within(await dialog()).getByRole("button", { name: /November 17, 2026/ }))
      expect(hidden(container)).toHaveValue("2026-11-17T14:30")
    })

    it("starts the day at midnight when no time was typed", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const { container } = render(<DatePicker aria-label="Departure" locale="en-GB" granularity="minute" />)
      await user.click(trigger())
      const today = new Date()
      await user.click(within(await dialog()).getByRole("button", { name: /^Today/ }))
      expect(hidden(container)).toHaveValue(`${iso(today)}T00:00`)
    })
  })

  describe("value and open", () => {
    it("follows a controlled value, and a canceled pick keeps the date and the calendar", async () => {
      const user = userEvent.setup()
      function Controlled() {
        const [value, setValue] = React.useState<string | null>("2026-11-02")
        return (
          <>
            <button onClick={() => setValue("2026-12-25")}>Christmas</button>
            <DatePicker aria-label="Due date" locale="en-US" value={value} onValueChange={(next, details) => (next === "2026-12-24" ? details.cancel() : setValue(next))} />
          </>
        )
      }
      const { container } = render(<Controlled />)
      await user.click(screen.getByRole("button", { name: "Christmas" }))
      expect(text(container)).toBe("12/25/2026")
      await user.click(trigger())
      await user.click(within(await dialog()).getByRole("button", { name: /December 24, 2026/ }))
      expect(hidden(container)).toHaveValue("2026-12-25")
      expect(screen.getByRole("dialog")).toBeInTheDocument()
    })

    it("opens and closes from outside, and reports each change", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      function Controlled() {
        const [open, setOpen] = React.useState(true)
        return (
          <DatePicker
            aria-label="Start date"
            locale="en-US"
            open={open}
            onOpenChange={(next) => {
              onOpenChange(next)
              setOpen(next)
            }}
          />
        )
      }
      render(<Controlled />)
      await dialog()
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(onOpenChange).toHaveBeenLastCalledWith(false)
    })
  })

  describe("in a form and a Field", () => {
    it("submits the ISO date, stops when required and empty, and resets to its default", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        return Object.fromEntries(new FormData(event.currentTarget))
      })
      const { container } = render(
        <form onSubmit={onSubmit}>
          <DatePicker aria-label="Check-in" locale="en-US" name="checkIn" defaultValue="2026-11-02" required />
          <DatePicker aria-label="Check-out" locale="en-US" name="checkOut" required />
          <button type="submit">Book</button>
          <button type="reset">Reset</button>
        </form>,
      )
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit).not.toHaveBeenCalled()
      await user.click(screen.getByRole("button", { name: "Choose a date, Check-out" }))
      await user.click(within(await dialog()).getByRole("button", { name: /^Today/ }))
      await user.click(screen.getByRole("button", { name: "Book" }))
      expect(onSubmit.mock.results[0].value).toEqual({ checkIn: "2026-11-02", checkOut: iso(new Date()) })
      await user.click(screen.getByRole("button", { name: "Reset" }))
      expect(container.querySelectorAll<HTMLInputElement>("input[aria-hidden=true]")[1]).toHaveValue("")
    })

    it("takes its name and description from the Field, and its label focuses the first part", async () => {
      const user = userEvent.setup()
      render(
        <Field>
          <FieldLabel>Birthday</FieldLabel>
          <DatePicker locale="en-US" />
          <FieldDescription>We send a card on the day.</FieldDescription>
        </Field>,
      )
      expect(screen.getByRole("group", { name: "Birthday" })).toHaveAccessibleDescription("We send a card on the day.")
      await user.click(screen.getByText("Birthday"))
      expect(part("month")).toHaveFocus()
    })
  })

  describe("states", () => {
    it("leaves the Tab order whole when disabled: no part and no button", async () => {
      const user = userEvent.setup()
      render(
        <>
          <DatePicker aria-label="Start date" locale="en-US" defaultValue="2026-11-02" disabled />
          <button>After</button>
        </>,
      )
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
      expect(trigger()).toHaveAttribute("aria-disabled", "true")
    })

    it("opens no calendar when read-only, from the button or from the keyboard", async () => {
      const user = userEvent.setup()
      render(<DatePicker aria-label="Signed on" locale="en-US" defaultValue="2026-11-02" readOnly />)
      await user.click(trigger())
      await user.click(part("day"))
      await user.keyboard("{Alt>}{ArrowDown}{/Alt}")
      expect(screen.queryByRole("dialog")).toBeNull()
    })
  })

  describe("our parts", () => {
    it("takes the button's and the dialog's name from messages", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<DatePicker aria-label="Fecha" locale="es-ES" messages={{ open: "Elegir fecha" }} />)
      await user.click(screen.getByRole("button", { name: "Elegir fecha, Fecha" }))
      expect(await screen.findByRole("dialog", { name: "Elegir fecha" })).toBeInTheDocument()
    })

    it("sits its button inside the field's end, 4 from the edge", { tags: ["@enhancement"] }, () => {
      const { container } = render(<DatePicker aria-label="Start date" locale="en-US" size="lg" shape="pill" />)
      const surface = container.querySelector("[data-slot=date-input]")!
      expect(surface).toHaveClass("bg-soft", "h-10", "rounded-full", "w-fit")
      expect(surface.querySelector("[data-slot=input-group-addon]")).toHaveAttribute("data-align", "inline-end")
      expect(surface.querySelector("[data-slot=input-group-button]")).toBe(trigger())
    })
  })

  describe("clearing and presets", () => {
    const presets = [
      { label: "Start of month", value: "2026-11-01" },
      { label: "End of month", value: "2026-11-30" },
    ]

    it("empties the field with its clear button, reports it and puts focus on the first part", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<DatePicker aria-label="Due" locale="en-US" clearable defaultValue="2026-11-02" onValueChange={onValueChange} />)
      await user.click(screen.getByRole("button", { name: "Clear, Due" }))
      expect(text(container)).toBe("mm/dd/yyyy")
      expect(onValueChange).toHaveBeenLastCalledWith(null, expect.objectContaining({ reason: "clear-press" }))
      expect(part("month")).toHaveFocus()
      // Nothing left to clear: the button keeps its room and hides.
      expect(container.querySelector("[data-date-picker-clear]")).toHaveClass("invisible")
    })

    it("has no clear button unless asked, nor when read-only", () => {
      const { container, rerender } = render(<DatePicker aria-label="Due" locale="en-US" defaultValue="2026-11-02" />)
      expect(container.querySelector("[data-date-picker-clear]")).toBeNull()
      rerender(<DatePicker aria-label="Due" locale="en-US" clearable readOnly defaultValue="2026-11-02" />)
      expect(container.querySelector("[data-date-picker-clear]")).toBeNull()
    })

    it("writes a preset's date, marks the one in use and turns off one past max", async () => {
      const user = userEvent.setup()
      const { container } = render(<DatePicker aria-label="Due" locale="en-US" presets={presets} max="2026-11-20" defaultValue="2026-11-02" />)
      await user.click(trigger())
      const group = within(await dialog()).getByRole("group", { name: "Presets" })
      expect(within(group).getByRole("button", { name: "End of month" })).toHaveAttribute("aria-disabled", "true")
      await user.click(within(group).getByRole("button", { name: "Start of month" }))
      expect(hidden(container)).toHaveValue("2026-11-01")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      await user.click(trigger())
      expect(within(await dialog()).getByRole("button", { name: "Start of month" })).toHaveAttribute("aria-pressed", "true")
    })

    it("keeps the time typed when a preset changes the day", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const { container } = render(<DatePicker aria-label="Due" locale="en-US" granularity="minute" hourCycle={24} presets={presets} defaultValue="2026-11-02T14:30" />)
      await user.click(trigger())
      await user.click(within(await dialog()).getByRole("button", { name: "End of month" }))
      expect(hidden(container)).toHaveValue("2026-11-30T14:30")
    })
  })

  describe("axe", () => {
    it("has no violations closed, open, invalid, read-only and disabled", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <main>
          <Field>
            <FieldLabel>Birthday</FieldLabel>
            <DatePicker locale="en-US" />
            <FieldDescription>We send a card on the day.</FieldDescription>
          </Field>
          <DatePicker aria-label="Start date" locale="en-US" defaultValue="2026-11-02" />
          <DatePicker aria-label="Check-in" locale="en-US" defaultValue="2026-11-02" aria-invalid />
          <DatePicker aria-label="Signed on" locale="en-US" defaultValue="2026-11-02" readOnly />
          <DatePicker aria-label="Closed" locale="en-US" defaultValue="2026-11-02" disabled />
        </main>,
      )
      await expectNoA11yViolations(container)
      await user.click(screen.getByRole("button", { name: "Choose a date, Start date" }))
      await dialog()
      await expectNoA11yViolations(document.body)
    })
  })
})
