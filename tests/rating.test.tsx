import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Field, FieldLabel } from "@/components/ui/field"
import { Rating } from "@/components/ui/rating"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"

const group = () => screen.getByRole("radiogroup")
const radio = (name: string) => screen.getByRole("radio", { name })
const stars = (container: Element) => [...container.querySelectorAll<HTMLElement>("[data-slot=rating-item]")]
const fills = (container: Element) => stars(container).map((star) => Number(star.style.getPropertyValue("--rating-fill")))

afterEach(() => vi.restoreAllMocks())

describe("Rating", () => {
  describe("structure", () => {
    it("is a named radio group with one radio per star, named by its score", () => {
      const { container } = render(<Rating aria-label="Your rating" />)
      expect(group()).toHaveAccessibleName("Your rating")
      expect(group()).toHaveAttribute("data-slot", "rating")
      expect(screen.getAllByRole("radio").map((node) => node.getAttribute("aria-label"))).toEqual(["1 star", "2 stars", "3 stars", "4 stars", "5 stars"])
      expect(stars(container)).toHaveLength(5)
    })

    it("draws as many stars as max", () => {
      const { container } = render(<Rating aria-label="Your rating" max={10} />)
      expect(stars(container)).toHaveLength(10)
      expect(radio("10 stars")).toBeInTheDocument()
    })

    it("has three sizes, 16, 20 and 24px, each with the stroke that keeps the line", () => {
      const { rerender } = render(<Rating aria-label="Your rating" size="sm" />)
      expect(group()).toHaveClass("[--rating-size:--spacing(4)]", "[--rating-stroke:2.25]")
      rerender(<Rating aria-label="Your rating" />)
      expect(group()).toHaveClass("[--rating-size:--spacing(5)]", "[--rating-stroke:1.8]")
      rerender(<Rating aria-label="Your rating" size="lg" />)
      expect(group()).toHaveClass("[--rating-size:--spacing(6)]", "[--rating-stroke:2]")
    })

    it("merges a className and passes other props to the group", () => {
      render(<Rating aria-label="Your rating" className="gap-2" id="score" />)
      expect(group()).toHaveClass("gap-2", "flex")
      expect(group()).not.toHaveClass("gap-0.5")
      expect(group()).toHaveAttribute("id", "score")
    })

    it("draws your icon in place of the star, empty and filled", () => {
      const { container } = render(<Rating aria-label="Your rating" defaultValue={1} icon={<svg data-testid="heart" />} />)
      expect(stars(container)[0].querySelectorAll("[data-testid=heart]")).toHaveLength(2)
    })
  })

  describe("the score", () => {
    it("fills every star up to the score and marks them", () => {
      const { container } = render(<Rating aria-label="Your rating" defaultValue={3} />)
      expect(fills(container)).toEqual([1, 1, 1, 0, 0])
      expect(stars(container).map((star) => star.hasAttribute("data-filled"))).toEqual([true, true, true, false, false])
      expect(radio("3 stars")).toBeChecked()
    })

    it("starts with nothing checked when there is no score", () => {
      const { container } = render(<Rating aria-label="Your rating" />)
      expect(fills(container)).toEqual([0, 0, 0, 0, 0])
      expect(screen.getAllByRole("radio").some((node) => node.getAttribute("aria-checked") === "true")).toBe(false)
    })

    it("picks a score on a press and tells you", () => {
      const onValueChange = vi.fn()
      const { container } = render(<Rating aria-label="Your rating" onValueChange={onValueChange} />)
      fireEvent.click(radio("4 stars"))
      expect(onValueChange).toHaveBeenCalledWith(4)
      expect(fills(container)).toEqual([1, 1, 1, 1, 0])
    })

    it("follows a value you hold", () => {
      const onValueChange = vi.fn()
      const { container, rerender } = render(<Rating aria-label="Your rating" value={2} onValueChange={onValueChange} />)
      fireEvent.click(radio("5 stars"))
      expect(onValueChange).toHaveBeenCalledWith(5)
      expect(fills(container)).toEqual([1, 1, 0, 0, 0])
      rerender(<Rating aria-label="Your rating" value={5} onValueChange={onValueChange} />)
      expect(fills(container)).toEqual([1, 1, 1, 1, 1])
      rerender(<Rating aria-label="Your rating" value={null} onValueChange={onValueChange} />)
      expect(fills(container)).toEqual([0, 0, 0, 0, 0])
    })
  })

  describe("keyboard", () => {
    it("is one Tab stop, on the checked star", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Rating aria-label="Your rating" defaultValue={3} />
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      expect(radio("3 stars")).toHaveFocus()
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("raises and lowers the score with the arrow keys", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<Rating aria-label="Your rating" defaultValue={3} onValueChange={onValueChange} />)
      await user.tab()
      await user.keyboard("{ArrowRight}")
      expect(radio("4 stars")).toBeChecked()
      await user.keyboard("{ArrowLeft}{ArrowLeft}")
      expect(radio("2 stars")).toBeChecked()
      await user.keyboard("{ArrowUp}")
      expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([4, 3, 2, 1])
    })
  })

  describe("keyboard, with no score yet", () => {
    it("enters on the first star when there is no score, and Shift+Tab comes back to the star left", async () => {
      const user = userEvent.setup()
      render(
        <>
          <button type="button">Before</button>
          <Rating aria-label="Your rating" />
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      await user.tab()
      expect(radio("1 star")).toHaveFocus()
      expect(screen.getAllByRole("radio").every((star) => star.getAttribute("aria-checked") === "false")).toBe(true)
      await user.keyboard("{ArrowRight}")
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
      await user.tab({ shift: true })
      expect(radio("2 stars")).toHaveFocus()
    })

    it("checks the focused star with Space when there is no score", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<Rating aria-label="Your rating" onValueChange={onValueChange} />)
      await user.tab()
      await user.keyboard(" ")
      expect(radio("1 star")).toBeChecked()
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(1)
    })

    it("goes round at the ends: past the last star to the first, and back from the first to the last", async () => {
      const user = userEvent.setup()
      render(<Rating aria-label="Your rating" defaultValue={5} />)
      await user.tab()
      await user.keyboard("{ArrowRight}")
      expect(radio("1 star")).toHaveFocus()
      expect(radio("1 star")).toBeChecked()
      expect(radio("5 stars")).not.toBeChecked()
      await user.keyboard("{ArrowDown}")
      expect(radio("2 stars")).toBeChecked()
      await user.keyboard("{ArrowUp}{ArrowLeft}")
      expect(radio("5 stars")).toHaveFocus()
      expect(radio("5 stars")).toBeChecked()
    })
  })

  describe("half stars", () => {
    it("splits each star into two radios, named by their scores", () => {
      render(<Rating aria-label="Your rating" step={0.5} max={2} />)
      expect(screen.getAllByRole("radio").map((node) => node.getAttribute("aria-label"))).toEqual(["0.5 stars", "1 star", "1.5 stars", "2 stars"])
      expect(radio("0.5 stars")).toHaveClass("start-0", "w-1/2")
      expect(radio("1 star")).toHaveClass("end-0", "w-1/2")
    })

    it("fills half of the star a half score ends on", () => {
      const { container } = render(<Rating aria-label="Your rating" step={0.5} defaultValue={2.5} />)
      expect(fills(container)).toEqual([1, 1, 0.5, 0, 0])
      expect(stars(container)[2]).toHaveAttribute("data-partial")
      fireEvent.click(radio("3.5 stars"))
      expect(fills(container)).toEqual([1, 1, 1, 0.5, 0])
    })
  })

  describe("preview", () => {
    it("shows the score under a mouse and the real one again when it leaves", () => {
      const { container } = render(<Rating aria-label="Your rating" defaultValue={2} />)
      fireEvent.pointerMove(radio("4 stars"), { pointerType: "mouse" })
      expect(fills(container)).toEqual([1, 1, 1, 1, 0])
      expect(radio("2 stars")).toBeChecked()
      fireEvent.pointerLeave(group())
      expect(fills(container)).toEqual([1, 1, 0, 0, 0])
    })

    it("stops previewing after a clear, until the pointer leaves, so the cleared star does not look chosen", () => {
      const { container } = render(<Rating aria-label="Your rating" deselectable defaultValue={3} />)
      fireEvent.pointerMove(radio("3 stars"), { pointerType: "mouse" })
      fireEvent.click(radio("3 stars"))
      fireEvent.pointerMove(radio("3 stars"), { pointerType: "mouse" })
      expect(fills(container)).toEqual([0, 0, 0, 0, 0])
      fireEvent.pointerLeave(group())
      fireEvent.pointerMove(radio("2 stars"), { pointerType: "mouse" })
      expect(fills(container)).toEqual([1, 1, 0, 0, 0])
    })

    it("shows nothing under a finger, which picks at once", () => {
      const { container } = render(<Rating aria-label="Your rating" defaultValue={2} />)
      fireEvent.pointerMove(radio("4 stars"), { pointerType: "touch" })
      expect(fills(container)).toEqual([1, 1, 0, 0, 0])
    })
  })

  describe("deselectable", () => {
    it("clears the score on a press of the chosen star, and on Space", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(<Rating aria-label="Your rating" deselectable defaultValue={4} onValueChange={onValueChange} />)
      fireEvent.click(radio("4 stars"))
      expect(onValueChange).toHaveBeenLastCalledWith(null)
      expect(fills(container)).toEqual([0, 0, 0, 0, 0])
      await user.click(radio("2 stars"))
      expect(radio("2 stars")).toHaveFocus()
      expect(onValueChange).toHaveBeenLastCalledWith(2)
      await user.keyboard(" ")
      expect(onValueChange).toHaveBeenLastCalledWith(null)
      expect(fills(container)).toEqual([0, 0, 0, 0, 0])
    })

    it("keeps the score on a press of the chosen star without it", () => {
      const onValueChange = vi.fn()
      render(<Rating aria-label="Your rating" defaultValue={4} onValueChange={onValueChange} />)
      fireEvent.click(radio("4 stars"))
      expect(onValueChange).not.toHaveBeenCalled()
      expect(radio("4 stars")).toBeChecked()
    })
  })

  describe("read-only", () => {
    it("is one image named by its score, with no radios", () => {
      render(<Rating readOnly value={4.2} />)
      expect(screen.getByRole("img", { name: "Rated 4.2 out of 5" })).toHaveAttribute("data-readonly")
      expect(screen.queryByRole("radio")).toBeNull()
      expect(screen.queryByRole("radiogroup")).toBeNull()
    })

    it("fills part of a star for any score", () => {
      const { container } = render(<Rating readOnly value={4.2} />)
      const [, , , fourth, fifth] = fills(container)
      expect(fourth).toBe(1)
      expect(fifth).toBeCloseTo(0.2, 5)
    })

    it("takes its words from getValueLabel", () => {
      render(<Rating readOnly value={3} max={10} getValueLabel={(value, max) => `${value} von ${max}`} />)
      expect(screen.getByRole("img", { name: "3 von 10" })).toBeInTheDocument()
    })
  })

  describe("disabled", () => {
    it("says so, fades once, stays focusable and does not change", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<Rating aria-label="Your rating" disabled defaultValue={3} onValueChange={onValueChange} />)
      expect(group()).toHaveAttribute("aria-disabled", "true")
      expect(group()).toHaveClass("data-disabled:opacity-60", "data-disabled:cursor-not-allowed")
      for (const node of screen.getAllByRole("radio")) expect(node).toHaveAttribute("aria-disabled", "true")
      await user.tab()
      expect(radio("3 stars")).toHaveFocus()
      fireEvent.click(radio("5 stars"))
      await user.keyboard("{ArrowRight}")
      expect(onValueChange).not.toHaveBeenCalled()
      expect(radio("3 stars")).toBeChecked()
    })

    it("sends nothing with its form", () => {
      const { container } = render(
        <form>
          <Rating aria-label="Your rating" name="stay" disabled defaultValue={3} />
        </form>,
      )
      expect(new FormData(container.querySelector("form")!).get("stay")).toBeNull()
    })
  })

  describe("forms and Field", () => {
    it("sends the score under its name", () => {
      const { container } = render(
        <form>
          <Rating aria-label="Your rating" name="stay" defaultValue={4} />
        </form>,
      )
      expect(new FormData(container.querySelector("form")!).get("stay")).toBe("4")
      fireEvent.click(radio("2 stars"))
      expect(new FormData(container.querySelector("form")!).get("stay")).toBe("2")
    })

    it("sends nothing when there is no score", () => {
      const { container } = render(
        <form>
          <Rating aria-label="Your rating" name="stay" />
        </form>,
      )
      expect(new FormData(container.querySelector("form")!).get("stay")).toBeNull()
    })

    it("takes its name from a FieldLabel", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <Field name="stay">
          <FieldLabel>How was your stay?</FieldLabel>
          <Rating name="stay" />
        </Field>,
      )
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(group()).toHaveAccessibleName("How was your stay?")
      expect(warn).not.toHaveBeenCalled()
    })
  })

  describe("development warnings", () => {
    it("warns when nothing names it, and never for a read-only rating, which names itself", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<Rating readOnly value={3} />)
      render(<Rating aria-label="Your rating" />)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(warn).not.toHaveBeenCalled()
      render(<Rating />)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("Rating: give it a name"))
    })
  })

  describe("examples", () => {
    const own = Object.entries(examples).filter(([name]) => name.startsWith("rating-"))

    it("has an example for every case on its docs page", () => {
      expect(own.map(([name]) => name).sort()).toEqual(["demo", "deselectable", "disabled", "form", "half", "icon", "max", "read-only", "rtl", "sizes"].map((name) => `rating-${name}`))
    })

    it.each(own)("%s has no axe violations and no warning", async (_name, Example) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { container } = render(<Example />)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(warn).not.toHaveBeenCalled()
      await expectNoA11yViolations(container)
    })

    it("says the score in words beside the demo", () => {
      const Example = examples["rating-demo"]
      render(<Example />)
      expect(screen.getByText("4 out of 5")).toBeInTheDocument()
      fireEvent.click(radio("2 stars"))
      expect(screen.getByText("2 out of 5")).toBeInTheDocument()
    })
  })
})
