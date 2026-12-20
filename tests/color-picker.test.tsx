import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ColorPicker, ColorPickerArea, ColorPickerAreaThumb, ColorPickerInput, ColorPickerSlider, ColorPickerSwatch, ColorPickerSwatches, ColorPickerSwatchItem } from "@/components/ui/color-picker"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const hexField = () => screen.getByRole("textbox", { name: "Hex color" })
const areaThumb = () => screen.getByRole("slider", { name: "Saturation and brightness" })
// Base UI hides a slider's thumb until it has measured the track, which jsdom never lets it do.
const channel = (name: string) => document.querySelector<HTMLInputElement>(`input[type=range][aria-label="${name}"]`)!

function Picker(props: Partial<React.ComponentProps<typeof ColorPicker>>) {
  return (
    <ColorPicker aria-label="Brand color" defaultValue="#0ea5e9" {...props}>
      <ColorPickerArea>
        <ColorPickerAreaThumb />
      </ColorPickerArea>
      <ColorPickerSlider channel="hue" />
      <ColorPickerSlider channel="alpha" />
      <ColorPickerSwatch />
      <ColorPickerInput />
      <ColorPickerSwatches>
        <ColorPickerSwatchItem value="#0ea5e9" aria-label="Sky" />
        <ColorPickerSwatchItem value="#f43f5e" aria-label="Rose" />
        <ColorPickerSwatchItem value="#000" />
      </ColorPickerSwatches>
    </ColorPicker>
  )
}

afterEach(() => vi.restoreAllMocks())

describe("Color Picker", () => {
  describe("structure", () => {
    it("is a named group whose parts each have a data-slot", () => {
      const { container } = render(<Picker />)
      expect(screen.getByRole("group", { name: "Brand color" })).toHaveAttribute("data-slot", "color-picker")
      for (const name of ["color-picker-area", "color-picker-area-thumb", "color-picker-slider", "color-picker-slider-thumb", "color-picker-swatch", "color-picker-input", "color-picker-swatches", "color-picker-swatch-item"]) {
        expect(slot(container, name), name).toBeInTheDocument()
      }
    })

    it("hands the color to its parts as CSS variables", () => {
      const { container } = render(<Picker defaultValue="#0ea5e980" />)
      const root = slot(container, "color-picker")
      expect(root.style.getPropertyValue("--color-picker-color")).toBe("#0ea5e980")
      expect(root.style.getPropertyValue("--color-picker-opaque")).toBe("#0ea5e9")
      expect(root.style.getPropertyValue("--color-picker-hue")).toMatch(/^hsl\(198\.\d+ 100% 50%\)$/)
    })

    it("starts at black without a color", () => {
      render(
        <ColorPicker aria-label="Color">
          <ColorPickerInput />
        </ColorPicker>,
      )
      expect(hexField()).toHaveValue("#000000")
    })

    it("merges a className on every part", () => {
      const { container } = render(
        <ColorPicker aria-label="Color" className="a">
          <ColorPickerArea className="b">
            <ColorPickerAreaThumb className="c" />
          </ColorPickerArea>
          <ColorPickerSlider channel="hue" className="d" />
          <ColorPickerSwatch className="e" />
          <ColorPickerInput className="f" />
          <ColorPickerSwatches className="g">
            <ColorPickerSwatchItem value="#fff" className="h" />
          </ColorPickerSwatches>
        </ColorPicker>,
      )
      const pairs = { "color-picker": "a", "color-picker-area": "b", "color-picker-area-thumb": "c", "color-picker-slider": "d", "color-picker-swatch": "e", "color-picker-swatches": "g", "color-picker-swatch-item": "h" }
      for (const [name, className] of Object.entries(pairs)) expect(slot(container, name), name).toHaveClass(className)
      // The field's class goes where Input puts one: on its surface.
      expect(slot(container, "color-picker-input").closest("[data-slot=input]")).toHaveClass("f")
    })

    it("keeps its colors in forced colors, where the system would repaint them", () => {
      const { container } = render(<Picker />)
      for (const name of ["color-picker-area", "color-picker-swatch", "color-picker-swatch-item"]) expect(slot(container, name), name).toHaveClass("forced-color-adjust-none")
    })
  })

  describe("the area", () => {
    const box = { x: 100, y: 50, left: 100, top: 50, width: 200, height: 100, right: 300, bottom: 150, toJSON: () => ({}) }

    it("reads the same on a page of either direction, and says both numbers", () => {
      const { container } = render(<Picker defaultValue="#ff0000" />)
      expect(slot(container, "color-picker-area")).toHaveAttribute("dir", "ltr")
      expect(areaThumb()).toHaveAttribute("aria-valuetext", "Saturation 100%, brightness 100%")
      expect(areaThumb()).toHaveAttribute("aria-valuenow", "100")
      expect(areaThumb().style.left).toBe("100%")
      expect(areaThumb().style.top).toBe("0%")
    })

    it("moves the color to a press and follows a drag, with focus on the thumb", () => {
      const onValueChange = vi.fn()
      const { container } = render(<Picker defaultValue="#ff0000" onValueChange={onValueChange} />)
      const area = slot(container, "color-picker-area")
      vi.spyOn(area, "getBoundingClientRect").mockReturnValue(box as DOMRect)
      let captured = false
      area.setPointerCapture = () => void (captured = true)
      area.hasPointerCapture = () => captured
      fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: 200, clientY: 100 })
      expect(areaThumb()).toHaveAttribute("aria-valuetext", "Saturation 50%, brightness 50%")
      expect(areaThumb()).toHaveFocus()
      expect(onValueChange).toHaveBeenLastCalledWith("#804040")
      fireEvent.pointerMove(area, { pointerId: 1, clientX: 100, clientY: 50 })
      expect(onValueChange).toHaveBeenLastCalledWith("#ffffff")
      fireEvent.pointerMove(area, { pointerId: 1, clientX: 999, clientY: 999 })
      expect(areaThumb()).toHaveAttribute("aria-valuetext", "Saturation 100%, brightness 0%")
    })

    it("ignores a move with no press before it, and a press of another button", () => {
      const onValueChange = vi.fn()
      const { container } = render(<Picker onValueChange={onValueChange} />)
      const area = slot(container, "color-picker-area")
      vi.spyOn(area, "getBoundingClientRect").mockReturnValue(box as DOMRect)
      area.hasPointerCapture = () => false
      fireEvent.pointerMove(area, { pointerId: 1, clientX: 200, clientY: 100 })
      fireEvent.pointerDown(area, { button: 2, pointerId: 1, clientX: 200, clientY: 100 })
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it("moves by 1% with the arrow keys and by 10% with Shift", async () => {
      const user = userEvent.setup()
      render(<Picker defaultValue="#804040" />)
      areaThumb().focus()
      await user.keyboard("{ArrowRight}{ArrowRight}{ArrowUp}")
      expect(areaThumb()).toHaveAttribute("aria-valuetext", "Saturation 52%, brightness 51%")
      await user.keyboard("{Shift>}{ArrowLeft}{ArrowDown}{/Shift}")
      expect(areaThumb()).toHaveAttribute("aria-valuetext", "Saturation 42%, brightness 41%")
      await user.keyboard("{End}{PageUp}")
      expect(areaThumb()).toHaveAttribute("aria-valuetext", "Saturation 100%, brightness 51%")
      await user.keyboard("{Home}{PageDown}")
      expect(areaThumb()).toHaveAttribute("aria-valuetext", "Saturation 0%, brightness 41%")
    })

    it("keeps the hue when the color goes to black or gray", async () => {
      const user = userEvent.setup()
      const { container } = render(<Picker defaultValue="#ff0000" />)
      const hue = () => slot(container, "color-picker").style.getPropertyValue("--color-picker-hue")
      areaThumb().focus()
      await user.keyboard("{Home}")
      expect(hexField()).toHaveValue("#ffffff")
      expect(hue()).toBe("hsl(0 100% 50%)")
      await user.keyboard("{End}")
      expect(hexField()).toHaveValue("#ff0000")
    })

    it("takes its words from you", () => {
      render(
        <ColorPicker aria-label="Color" defaultValue="#ff0000">
          <ColorPickerArea>
            <ColorPickerAreaThumb aria-label="Sättigung und Helligkeit" getValueText={(saturation, brightness) => `${saturation} / ${brightness}`} />
          </ColorPickerArea>
        </ColorPicker>,
      )
      expect(screen.getByRole("slider", { name: "Sättigung und Helligkeit" })).toHaveAttribute("aria-valuetext", "100 / 100")
    })
  })

  describe("the sliders", () => {
    it("are sliders named Hue and Alpha, with the hue in degrees and the alpha in percent", () => {
      render(<Picker defaultValue="#00ff0080" />)
      const hue = channel("Hue")
      const alpha = channel("Alpha")
      expect(hue).toHaveAttribute("max", "360")
      expect(hue).toHaveValue("120")
      expect(hue).toHaveAttribute("aria-valuetext", "120°")
      expect(alpha).toHaveAttribute("max", "100")
      expect(alpha).toHaveValue("50")
      expect(alpha).toHaveAttribute("aria-valuetext", "50%")
    })

    it("change the hue and the alpha, and the hex follows", () => {
      const onValueChange = vi.fn()
      render(<Picker defaultValue="#ff0000" onValueChange={onValueChange} />)
      fireEvent.change(channel("Hue"), { target: { value: "240" } })
      expect(onValueChange).toHaveBeenLastCalledWith("#0000ff")
      fireEvent.change(channel("Alpha"), { target: { value: "0" } })
      expect(onValueChange).toHaveBeenLastCalledWith("#0000ff00")
      expect(hexField()).toHaveValue("#0000ff00")
    })

    it("take another name", () => {
      render(
        <ColorPicker aria-label="Color">
          <ColorPickerSlider channel="hue" aria-label="Farbton" />
        </ColorPicker>,
      )
      expect(channel("Farbton")).toBeInTheDocument()
    })
  })

  describe("the hex field", () => {
    it("shows the color in mono, and reads a typed hex on Enter", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<Picker onValueChange={onValueChange} />)
      expect(hexField()).toHaveValue("#0ea5e9")
      expect(hexField().closest("[data-slot=input]")).toHaveClass("font-mono")
      await user.clear(hexField())
      await user.type(hexField(), "F43F5E")
      expect(onValueChange).not.toHaveBeenCalled()
      await user.keyboard("{Enter}")
      expect(onValueChange).toHaveBeenCalledWith("#f43f5e")
      expect(hexField()).toHaveValue("#f43f5e")
    })

    it("reads the short forms and an alpha, and on leaving the field", async () => {
      const user = userEvent.setup()
      render(<Picker />)
      await user.clear(hexField())
      await user.type(hexField(), "#fa0")
      await user.tab()
      expect(hexField()).toHaveValue("#ffaa00")
      await user.clear(hexField())
      await user.type(hexField(), "#fa08{Enter}")
      expect(hexField()).toHaveValue("#ffaa0088")
    })

    it("goes back to the color when the text is not one, and on Escape", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<Picker onValueChange={onValueChange} />)
      await user.clear(hexField())
      await user.type(hexField(), "blueish{Enter}")
      expect(hexField()).toHaveValue("#0ea5e9")
      await user.clear(hexField())
      await user.type(hexField(), "#fff{Escape}")
      expect(hexField()).toHaveValue("#0ea5e9")
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it("does not submit a form on its Enter", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
      render(
        <form onSubmit={onSubmit}>
          <Picker />
          <button type="submit">Save</button>
        </form>,
      )
      await user.clear(hexField())
      await user.type(hexField(), "#fff{Enter}")
      expect(onSubmit).not.toHaveBeenCalled()
      expect(hexField()).toHaveValue("#ffffff")
    })
  })

  describe("presets", () => {
    it("are a named group of buttons, each named in words or by its hex", () => {
      render(<Picker />)
      const group = screen.getByRole("group", { name: "Presets" })
      expect(group).toContainElement(screen.getByRole("button", { name: "Sky" }))
      expect(screen.getByRole("button", { name: "#000" })).toBeInTheDocument()
    })

    it("set the color on a press and mark the current one", () => {
      const onValueChange = vi.fn()
      render(<Picker onValueChange={onValueChange} />)
      expect(screen.getByRole("button", { name: "Sky" })).toHaveAttribute("aria-pressed", "true")
      fireEvent.click(screen.getByRole("button", { name: "Rose" }))
      expect(onValueChange).toHaveBeenCalledWith("#f43f5e")
      expect(screen.getByRole("button", { name: "Rose" })).toHaveAttribute("aria-pressed", "true")
      expect(screen.getByRole("button", { name: "Sky" })).toHaveAttribute("aria-pressed", "false")
      expect(screen.getByRole("button", { name: "Rose" })).toHaveClass("aria-pressed:outline-2", "aria-pressed:outline-foreground")
      fireEvent.click(screen.getByRole("button", { name: "#000" }))
      expect(onValueChange).toHaveBeenLastCalledWith("#000000")
    })
  })

  describe("controlled", () => {
    it("follows a color you hold, and tells you each change", () => {
      const onValueChange = vi.fn()
      const { rerender } = render(<Picker value="#0ea5e9" onValueChange={onValueChange} />)
      fireEvent.click(screen.getByRole("button", { name: "Rose" }))
      expect(onValueChange).toHaveBeenCalledWith("#f43f5e")
      rerender(<Picker value="#10b981" onValueChange={onValueChange} />)
      expect(hexField()).toHaveValue("#10b981")
      rerender(<Picker value="#10B981" onValueChange={onValueChange} />)
      expect(hexField()).toHaveValue("#10b981")
    })
  })

  describe("disabled", () => {
    it("says so, fades once and changes nothing from any part", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(
        <form>
          <Picker disabled name="color" onValueChange={onValueChange} />
        </form>,
      )
      const root = slot(container, "color-picker")
      expect(root).toHaveAttribute("aria-disabled", "true")
      expect(root).toHaveClass("data-disabled:opacity-60")
      expect(hexField()).toBeDisabled()
      expect(areaThumb()).toHaveAttribute("aria-disabled", "true")
      fireEvent.click(screen.getByRole("button", { name: "Rose" }))
      areaThumb().focus()
      await user.keyboard("{ArrowLeft}")
      fireEvent.pointerDown(slot(container, "color-picker-area"), { button: 0, pointerId: 1, clientX: 5, clientY: 5 })
      expect(onValueChange).not.toHaveBeenCalled()
      expect(new FormData(container.querySelector("form")!).get("color")).toBeNull()
    })
  })

  describe("forms", () => {
    it("sends the hex under its name", () => {
      const { container } = render(
        <form>
          <Picker name="color" />
        </form>,
      )
      const form = container.querySelector("form")!
      expect(new FormData(form).get("color")).toBe("#0ea5e9")
      fireEvent.click(screen.getByRole("button", { name: "Rose" }))
      expect(new FormData(form).get("color")).toBe("#f43f5e")
    })
  })

  describe("development warnings", () => {
    it("warns when nothing names the picker, and throws for a part outside it", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<Picker />)
      expect(warn).not.toHaveBeenCalled()
      render(<Picker aria-label={undefined} />)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("ColorPicker: give it a name"))
      vi.spyOn(console, "error").mockImplementation(() => {})
      expect(() => render(<ColorPickerSwatch />)).toThrow("ColorPickerSwatch must be used within a <ColorPicker />")
    })
  })

  describe("examples", () => {
    const own = Object.entries(examples).filter(([name]) => name.startsWith("color-picker-"))

    it("has an example for every case on its docs page", () => {
      expect(own.map(([name]) => name).sort()).toEqual(["alpha", "demo", "disabled", "form", "popover", "presets", "rtl"].map((name) => `color-picker-${name}`))
    })

    it.each(own)("%s has no axe violations and no warning", async (_name, Example) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { container } = render(<Example />)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(warn).not.toHaveBeenCalled()
      await expectNoA11yViolations(container)
    })

    it("opens the picker from a button that says the color", async () => {
      const user = userEvent.setup()
      const Example = examples["color-picker-popover"]
      render(<Example />)
      await user.click(screen.getByRole("button", { name: /Accent color,\s*#10b981/ }))
      expect(await screen.findByRole("group", { name: "Accent color" })).toBeInTheDocument()
    })
  })
})
