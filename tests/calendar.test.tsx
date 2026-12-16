import * as React from "react"
import { renderToString } from "react-dom/server"
import { hydrateRoot } from "react-dom/client"
import { act, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import CalendarCard from "@/components/examples/calendar-card"
import CalendarDemo from "@/components/examples/calendar-demo"
import CalendarDisabled from "@/components/examples/calendar-disabled"
import CalendarDropdown from "@/components/examples/calendar-dropdown"
import CalendarOutsideDays from "@/components/examples/calendar-outside-days"
import CalendarRange from "@/components/examples/calendar-range"
import CalendarRtl from "@/components/examples/calendar-rtl"
import CalendarWeekNumbers from "@/components/examples/calendar-week-numbers"
import { Calendar, CalendarDayButton } from "@/components/ui/calendar"
import { expectNoA11yViolations } from "./a11y"

// The board's month: Thursday 19 November 2026 is today. Only Date is faked, so
// user-event's timers still run.
beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 10, 19, 12), toFake: ["Date"] })
})

afterEach(() => {
  vi.useRealTimers()
})

const day = (container: HTMLElement, iso: string) => container.querySelector<HTMLButtonElement>(`[data-slot=calendar-day][data-day="${iso}"]`)!

describe("Calendar", () => {
  it("names each day with the digit it shows, so voice control finds it (WCAG 2.5.3), in English and in other locales", async () => {
    const { de, enUS } = await import("react-day-picker/locale")
    for (const locale of [enUS, de]) {
      const { unmount } = render(<Calendar mode="single" locale={locale} />)
      for (const day of screen.getAllByRole("button").filter((b) => b.closest("td"))) {
        const digit = day.textContent!.trim()
        expect(day.getAttribute("aria-label")!.split(/[\s,.]+/), `${locale.code} ${digit}`).toContain(digit)
      }
      unmount()
    }
    render(<Calendar mode="single" locale={de} />)
    expect(screen.getByRole("button", { name: /^Heute, Donnerstag, 19\. November 2026/ })).toBeInTheDocument()
  })

  it("keeps a page's own day names as they are", () => {
    render(<Calendar mode="single" labels={{ labelDayButton: (date) => `Day ${date.getDate()}th` }} />)
    expect(screen.getByRole("button", { name: "Day 19th" })).toBeInTheDocument()
  })

  describe("keyboard, as the WAI-ARIA date picker", () => {
    const focused = () => document.activeElement?.getAttribute("aria-label")
    async function onToday() {
      const user = userEvent.setup()
      render(
        <>
          <Calendar mode="single" />
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      await user.tab()
      await user.tab()
      return user
    }

    it("Tab enters the month once, on today, and the next Tab leaves it", async () => {
      const user = await onToday()
      expect(focused()).toBe("Today, Thursday, November 19, 2026")
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("Tab enters on the picked day when there is one", async () => {
      const user = userEvent.setup()
      render(<Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} selected={new Date(2026, 10, 24)} />)
      await user.tab()
      await user.tab()
      await user.tab()
      expect(focused()).toBe("Tuesday, November 24, 2026, selected")
    })

    it("Right and Left move a day, and past the month's edge into the next month", async () => {
      const user = await onToday()
      await user.keyboard("{ArrowRight}")
      expect(focused()).toBe("Friday, November 20, 2026")
      await user.keyboard("{ArrowLeft}{ArrowLeft}")
      expect(focused()).toBe("Wednesday, November 18, 2026")
      for (let i = 0; i < 13; i++) await user.keyboard("{ArrowRight}")
      expect(focused()).toBe("Tuesday, December 1, 2026")
      expect(screen.getByRole("grid", { name: "December 2026" })).toBeInTheDocument()
    })

    it("Down and Up move a week", async () => {
      const user = await onToday()
      await user.keyboard("{ArrowDown}")
      expect(focused()).toBe("Thursday, November 26, 2026")
      await user.keyboard("{ArrowUp}{ArrowUp}")
      expect(focused()).toBe("Thursday, November 12, 2026")
    })

    it("Home and End go to the first and last day of the week", async () => {
      const user = await onToday()
      await user.keyboard("{Home}")
      expect(focused()).toBe("Sunday, November 15, 2026")
      await user.keyboard("{End}")
      expect(focused()).toBe("Saturday, November 21, 2026")
    })

    it("Page Down and Page Up move a month, and with Shift a year", async () => {
      const user = await onToday()
      await user.keyboard("{PageDown}")
      expect(focused()).toBe("Saturday, December 19, 2026")
      await user.keyboard("{Shift>}{PageDown}{/Shift}")
      expect(focused()).toBe("Sunday, December 19, 2027")
      await user.keyboard("{PageUp}{Shift>}{PageUp}{/Shift}")
      expect(focused()).toBe("Today, Thursday, November 19, 2026")
    })

    it("Space and Enter pick the focused day, and the cell says it is selected", async () => {
      const user = await onToday()
      await user.keyboard(" ")
      expect(document.activeElement!.closest("td")).toHaveAttribute("aria-selected", "true")
      await user.keyboard("{ArrowRight}{Enter}")
      expect(focused()).toBe("Friday, November 20, 2026, selected")
      expect(screen.getByRole("button", { name: /November 19, 2026$/ }).closest("td")).not.toHaveAttribute("aria-selected", "true")
    })
  })

  it("is a table of rows and gridcells, the month's grid, every day in a cell", () => {
    render(<Calendar mode="single" />)
    const grid = screen.getByRole("grid", { name: "November 2026" })
    expect(grid.tagName).toBe("TABLE")
    const rows = within(grid).getAllByRole("row")
    expect(rows.length).toBe(5)
    expect(within(grid).getAllByRole("gridcell").length).toBeGreaterThanOrEqual(30)
    for (const day of within(grid).getAllByRole("button")) expect(day.closest("[role=gridcell], td")).not.toBeNull()
  })

  it("is a grid named by its month, each day a button named by its date", () => {
    render(<CalendarDemo />)
    const grid = screen.getByRole("grid", { name: "November 2026" })
    // The weekday row is for the eye: each day's name already says its weekday.
    expect(grid.querySelector("thead")).toHaveAttribute("aria-hidden", "true")
    expect(grid.querySelectorAll("thead th")).toHaveLength(7)
    expect(within(grid).getByRole("button", { name: /^Today, Thursday, November 19, 2026, selected$/ })).toBeInTheDocument()
    expect(document.querySelector("[data-slot=calendar]")).not.toBeNull()
  })

  it("draws 32px rounded days, today on --accent and the picked day on --primary", async () => {
    const user = userEvent.setup()
    const { container } = render(<CalendarDemo />)
    const today = day(container, "2026-11-19")
    expect(today).toHaveClass("size-(--cell-size)", "rounded-lg", "text-body-sm", "font-sans")
    expect(container.querySelector("[data-slot=calendar]")).toHaveClass("[--cell-size:--spacing(8)]", "p-3")
    expect(today).toHaveAttribute("data-today")
    expect(today).toHaveAttribute("data-selected-single", "true")
    expect(today.className).toContain("data-selected-single:bg-primary")
    expect(today.className).toContain("data-today:not-data-selected:bg-accent")

    await user.click(day(container, "2026-11-24"))
    expect(day(container, "2026-11-24")).toHaveAttribute("data-selected-single", "true")
    expect(day(container, "2026-11-24")).toHaveAttribute("aria-label", expect.stringContaining("selected"))
    expect(today).not.toHaveAttribute("data-selected")
    expect(today).toHaveAttribute("data-today")
  })

  it("hides the days of the months around by default and shows them muted when asked", () => {
    const { container, unmount } = render(<CalendarDemo />)
    expect(container.querySelectorAll("[data-slot=calendar-day][data-outside]")).toHaveLength(0)
    expect(container.querySelectorAll("td[data-hidden]").length).toBeGreaterThan(0)
    unmount()

    const outside = render(<CalendarOutsideDays />).container
    const december = day(outside, "2026-12-01")
    expect(december).toHaveAttribute("data-outside")
    expect(december.className).toContain("data-outside:text-muted-foreground")
    // fixedWeeks: six rows.
    expect(outside.querySelectorAll("[role=grid] tbody tr")).toHaveLength(6)
  })

  it("moves with the arrow keys and picks with Enter", async () => {
    const user = userEvent.setup()
    const { container } = render(<CalendarDemo />)
    day(container, "2026-11-19").focus()
    await user.keyboard("{ArrowRight}")
    expect(day(container, "2026-11-20")).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    expect(day(container, "2026-11-27")).toHaveFocus()
    await user.keyboard("{Enter}")
    expect(day(container, "2026-11-27")).toHaveAttribute("data-selected-single", "true")
    await user.keyboard("{PageDown}")
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeInTheDocument()
  })

  it("changes month with the arrows, which are ghost icon buttons of the sm size", async () => {
    const user = userEvent.setup()
    render(<CalendarDemo />)
    const next = screen.getByRole("button", { name: /next month/i })
    expect(next).toHaveClass("size-8")
    expect(next.querySelector("svg")).toHaveAttribute("viewBox", "0 0 24 24")
    await user.click(next)
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /previous month/i }))
    expect(screen.getByRole("grid", { name: "November 2026" })).toBeInTheDocument()
  })

  it("keeps an arrow with no month left in the Tab order, aria-disabled", () => {
    render(<CalendarDisabled />)
    const previous = screen.getByRole("button", { name: /previous month/i })
    expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(previous).not.toHaveAttribute("tabindex", "-1")
    expect(previous.className).toContain("aria-disabled:not-aria-busy:opacity-60")
  })

  it("does not pick a disabled day", async () => {
    const user = userEvent.setup()
    const { container } = render(<CalendarDisabled />)
    const saturday = day(container, "2026-11-21")
    const past = day(container, "2026-11-18")
    expect(saturday).toBeDisabled()
    expect(past).toBeDisabled()
    expect(saturday).toHaveClass("disabled:opacity-60", "disabled:cursor-not-allowed")
    await user.click(saturday)
    expect(saturday).not.toHaveAttribute("data-selected")
  })

  it("draws a range: primary ends on a half band, the days between on --accent, cut at the week's end", () => {
    const { container } = render(<CalendarRange />)
    // 19 → 27 November, today and the eight days after; the 21st ends a row and the 22nd starts the next.
    const start = day(container, "2026-11-19")
    const end = day(container, "2026-11-27")
    expect(start).toHaveAttribute("data-range-start", "true")
    expect(end).toHaveAttribute("data-range-end", "true")
    const middle = day(container, "2026-11-20")
    expect(middle).toHaveAttribute("data-range-middle", "true")
    expect(middle.className).toContain("data-range-middle:rounded-none")

    const cell = (iso: string) => day(container, iso).closest("td")!
    expect(cell("2026-11-19")).toHaveAttribute("data-range-start")
    expect(cell("2026-11-27")).toHaveAttribute("data-range-end")
    expect(cell("2026-11-21")).toHaveAttribute("data-range-middle")
    expect(cell("2026-11-22")).toHaveAttribute("data-range-middle")
    expect(cell("2026-11-21").className).toContain("data-range-middle:bg-accent")
    expect(cell("2026-11-19").className).toContain("data-range-start:last:bg-none")
    // Two months side by side, the grid says it holds several.
    expect(screen.getAllByRole("grid")).toHaveLength(2)
    expect(screen.getAllByRole("grid")[0]).toHaveAttribute("aria-multiselectable", "true")
  })

  it("a range of one day draws no band", async () => {
    const user = userEvent.setup()
    function OneDay() {
      const [range, setRange] = React.useState<{ from: Date | undefined; to?: Date }>()
      return <Calendar mode="range" selected={range} onSelect={setRange} />
    }
    const { container } = render(<OneDay />)
    await user.click(day(container, "2026-11-10"))
    const cell = day(container, "2026-11-10").closest("td")!
    expect(cell).not.toHaveAttribute("data-range-start")
    expect(cell).not.toHaveAttribute("data-range-end")
    expect(day(container, "2026-11-10")).toHaveAttribute("data-range-start", "true")
  })

  it("follows Base UI's DirectionProvider: dir=rtl, ArrowLeft goes to the next day", async () => {
    const user = userEvent.setup()
    const { container } = render(<CalendarRtl />)
    expect(container.querySelector("[data-slot=calendar]")).toHaveAttribute("dir", "rtl")
    // The nav bar always asks for "left" then "right", so its arrows are mirrored in CSS.
    for (const svg of container.querySelectorAll("nav svg")) expect(svg).toHaveClass("[nav_&]:rtl:-scale-x-100")
    day(container, "2026-11-19").focus()
    await user.keyboard("{ArrowLeft}")
    expect(day(container, "2026-11-20")).toHaveFocus()
  })

  it("leaves dir alone without a provider, and a dir prop wins", () => {
    const { container, unmount } = render(<Calendar mode="single" />)
    expect(container.querySelector("[data-slot=calendar]")).not.toHaveAttribute("dir")
    unmount()
    const ltr = render(
      <DirectionProvider direction="rtl">
        <Calendar mode="single" dir="ltr" />
      </DirectionProvider>,
    ).container
    expect(ltr.querySelector("[data-slot=calendar]")).toHaveAttribute("dir", "ltr")
  })

  it("marks today in a calendar without a mode, where days are text", () => {
    const { container } = render(<Calendar />)
    const today = container.querySelector("td[data-today]")!
    expect(today.querySelector("button")).toBeNull()
    expect(today.className).toContain("data-today:not-has-[button]:bg-accent")
  })

  it("keeps a consumer's classNames and components", () => {
    const { container } = render(<Calendar mode="single" classNames={{ week: "my-week" }} className="my-calendar" />)
    expect(container.querySelector("[data-slot=calendar]")).toHaveClass("my-calendar", "p-3")
    expect(container.querySelector("tbody tr")).toHaveClass("my-week")
  })

  it("draws forced-colors states", () => {
    const { container } = render(<CalendarDemo />)
    const today = day(container, "2026-11-19")
    expect(today.className).toContain("forced-colors:data-selected:bg-[Highlight]")
    expect(today.className).toContain("forced-colors:data-today:not-data-selected:border-[CanvasText]")
    expect(today.className).toContain("forced-colors:disabled:text-[GrayText]")
  })

  it("hovers in Windows High Contrast never paint over the system highlight", () => {
    const { container } = render(<CalendarDemo />)
    const classes = day(container, "2026-11-19").className.split(" ")
    for (const hover of classes.filter((c) => /:(hover|active):bg-/.test(c))) expect(hover).toMatch(/^not-forced-colors:/)
    expect(day(container, "2026-11-19").closest("td")).toHaveClass("forced-colors:bg-none")
  })

  it("darkens today under the pointer, so hover still shows on it", () => {
    const { container } = render(<CalendarDemo />)
    expect(day(container, "2026-11-19").className).toContain(
      "not-forced-colors:data-today:not-data-selected:not-disabled:not-aria-disabled:hover:bg-accent-active",
    )
  })

  it("writes the dropdown's months with date-fns, the same on the server and in any browser", () => {
    render(<Calendar mode="single" captionLayout="dropdown" defaultMonth={new Date(2026, 8, 1)} />)
    const months = screen.getByRole("combobox", { name: /month/i })
    expect(within(months).getByRole("option", { name: "Sep" })).toBeInTheDocument()
    expect(screen.getByRole("combobox", { name: /year/i })).toHaveValue("2026")
  })

  it("centres week numbers in the row at regular weight", () => {
    const { container } = render(<Calendar mode="single" showWeekNumber />)
    const week = container.querySelector("th[data-week-number]")!
    expect(week).toHaveClass("flex", "size-(--cell-size)", "items-center", "justify-center", "font-normal")
  })

  it("accepts shadcn's locale prop on CalendarDayButton without passing it to the DOM", () => {
    const { container } = render(
      <Calendar mode="single" components={{ DayButton: (props) => <CalendarDayButton {...props} locale={{ code: "en-US" }} /> }} />,
    )
    expect(container.querySelector("[data-slot=calendar-day]")).not.toHaveAttribute("locale")
  })

  it("hydrates the server's day, then marks today in the visitor's time zone", async () => {
    // 12:00 UTC: the 19th on a UTC server, already the 20th in UTC+14.
    vi.setSystemTime(new Date("2026-11-19T12:00:00Z"))
    const zone = process.env.TZ
    const errors = vi.spyOn(console, "error")
    const recovered: unknown[] = []
    process.env.TZ = "UTC"
    const html = renderToString(<Calendar mode="single" />)
    const container = document.createElement("div")
    container.innerHTML = html
    document.body.append(container)
    expect(container.querySelector("[data-today]")).toHaveAttribute("data-day", "2026-11-19")
    process.env.TZ = "Pacific/Kiritimati"
    let root: ReturnType<typeof hydrateRoot> | undefined
    try {
      await act(async () => {
        root = hydrateRoot(container, <Calendar mode="single" />, { onRecoverableError: (error) => recovered.push(error) })
      })
      expect(recovered).toEqual([])
      expect(errors.mock.calls.filter((call) => /hydrat/i.test(String(call[0])))).toEqual([])
      expect(container.querySelector("[data-today]")).toHaveAttribute("data-day", "2026-11-20")
    } finally {
      act(() => root?.unmount())
      container.remove()
      errors.mockRestore()
      if (zone === undefined) delete process.env.TZ
      else process.env.TZ = zone
    }
  })

  /**
   * Renders on the server at one moment and hydrates in the browser at another, both in
   * UTC: a page built ahead (the docs are prerendered) and opened later. Returns the
   * container after hydration, what React recovered from, and its hydration errors.
   */
  async function builtThenOpened(element: React.ReactElement, built: string, opened: string, zones = { server: "UTC", browser: "UTC" }) {
    const zone = process.env.TZ
    process.env.TZ = zones.server
    vi.setSystemTime(new Date(built))
    const html = renderToString(element)
    const container = document.createElement("div")
    container.innerHTML = html
    document.body.append(container)
    process.env.TZ = zones.browser
    vi.setSystemTime(new Date(opened))
    const errors = vi.spyOn(console, "error").mockImplementation(() => {})
    const recovered: unknown[] = []
    const root = { current: undefined as ReturnType<typeof hydrateRoot> | undefined }
    try {
      await act(async () => {
        root.current = hydrateRoot(container, element, { onRecoverableError: (error) => recovered.push(error) })
      })
      return { container, recovered, errors: errors.mock.calls.map((call) => String(call[0])).filter((m) => /hydrat|did not match/i.test(m)) }
    } finally {
      errors.mockRestore()
      if (zone === undefined) delete process.env.TZ
      else process.env.TZ = zone
      cleanups.push(() => {
        act(() => root.current?.unmount())
        container.remove()
      })
    }
  }
  const cleanups: (() => void)[] = []
  afterEach(() => {
    for (const cleanup of cleanups.splice(0)) cleanup()
  })

  it("a page built on one day and opened on another hydrates without a mismatch, then shows the visitor's month and today", async () => {
    // Built on the last evening of November, opened the next morning in December.
    const { container, recovered, errors } = await builtThenOpened(<Calendar mode="single" />, "2026-11-30T22:00:00Z", "2026-12-01T09:00:00Z")
    expect(recovered).toEqual([])
    expect(errors).toEqual([])
    expect(container.querySelector("[role=grid]")).toHaveAttribute("aria-label", "December 2026")
    expect(container.querySelector("[data-today]")).toHaveAttribute("data-day", "2026-12-01")
  })

  it("with a page's own timeZone too, it shows the visitor's month after hydrating", async () => {
    const { container, recovered } = await builtThenOpened(<Calendar mode="single" timeZone="UTC" />, "2026-11-30T22:00:00Z", "2026-12-01T09:00:00Z")
    expect(recovered).toEqual([])
    expect(container.querySelector("[role=grid]")).toHaveAttribute("aria-label", "December 2026")
  })

  it("a page's own local dates mean the same month on a server in UTC and in a browser east of it", async () => {
    // The dropdown example ends at new Date(2026, 11): 1 December at midnight in each
    // machine's own zone. Counted in UTC, the browser's was 30 November.
    const { recovered, errors } = await builtThenOpened(<CalendarDropdown />, "2026-11-19T12:00:00Z", "2026-11-19T12:00:00Z", { server: "UTC", browser: "Europe/Sofia" })
    expect(recovered).toEqual([])
    expect(errors).toEqual([])
  })

  it("every example that starts on today hydrates without a mismatch days after it was built, then picks the visitor's today", async () => {
    for (const [name, Example] of [
      ["demo", CalendarDemo],
      ["range", CalendarRange],
      ["disabled", CalendarDisabled],
      ["week numbers", CalendarWeekNumbers],
      ["rtl", CalendarRtl],
    ] as const) {
      const { container, recovered, errors } = await builtThenOpened(<Example />, "2026-11-30T22:00:00Z", "2026-12-05T09:00:00Z")
      expect(recovered, name).toEqual([])
      expect(errors, name).toEqual([])
      expect(container.querySelector("[data-today]"), name).toHaveAttribute("data-day", "2026-12-05")
      if (name === "range") expect(container.querySelector("[data-range-start]"), name).toHaveAttribute("data-day", "2026-12-05")
      if (name === "demo" || name === "week numbers" || name === "rtl") {
        expect(container.querySelector("[data-selected-single]"), name).toHaveAttribute("data-day", "2026-12-05")
      }
    }
  })

  it("the demo's today can be unpicked, and stays unpicked", async () => {
    vi.setSystemTime(new Date(2026, 10, 19, 12))
    const user = userEvent.setup()
    const { container } = render(<CalendarDemo />)
    expect(day(container, "2026-11-19")).toHaveAttribute("data-selected-single", "true")
    await user.click(day(container, "2026-11-19"))
    expect(container.querySelector("[data-selected]")).toBeNull()
  })

  it("has no axe violations in any example", async () => {
    for (const Example of [CalendarDemo, CalendarRange, CalendarDisabled, CalendarOutsideDays, CalendarRtl, CalendarCard]) {
      const { container, unmount } = render(<Example />)
      await expectNoA11yViolations(container)
      unmount()
    }
  })
})
