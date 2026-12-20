import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { type Crop, ImageCropper, ImageCropperGrid, ImageCropperHandle, ImageCropperImage, ImageCropperSelection, ImageCropperViewport } from "@/components/ui/image-cropper"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const selection = () => screen.getByRole("slider", { name: "Crop" })
const handle = (container: Element, position: string) => container.querySelector<HTMLElement>(`[data-slot=image-cropper-handle][data-position=${position}]`)!

// jsdom loads no picture: say the image is 800 by 500 and drawn at half that size.
function load(container: Element, width = 800, height = 500) {
  const image = container.querySelector("img")!
  Object.defineProperty(image, "naturalWidth", { configurable: true, value: width })
  Object.defineProperty(image, "naturalHeight", { configurable: true, value: height })
  vi.spyOn(image, "getBoundingClientRect").mockReturnValue({ x: 0, y: 0, left: 0, top: 0, width: width / 2, height: height / 2, right: width / 2, bottom: height / 2, toJSON: () => ({}) } as DOMRect)
  fireEvent.load(image)
}

function Cropper({ handles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"], ...props }: Partial<React.ComponentProps<typeof ImageCropper>> & { handles?: string[] }) {
  return (
    <ImageCropper aria-label="Cover photo" src="/photo.jpg" {...props}>
      <ImageCropperViewport>
        <ImageCropperImage alt="Hills under a blue sky" />
        <ImageCropperSelection>
          <ImageCropperGrid />
          {handles.map((position) => (
            <ImageCropperHandle key={position} position={position as "se"} />
          ))}
        </ImageCropperSelection>
      </ImageCropperViewport>
    </ImageCropper>
  )
}

function ready(props: Partial<React.ComponentProps<typeof ImageCropper>> = {}) {
  const view = render(<Cropper {...props} />)
  load(view.container)
  return view
}

// A drag of a part by a distance on the screen. The image shows at half size, so 10 on the screen is 20 in the image.
function drag(element: HTMLElement, dx: number, dy: number) {
  fireEvent.pointerDown(element, { button: 0, pointerId: 1, clientX: 100, clientY: 100 })
  fireEvent.pointerMove(element, { pointerId: 1, clientX: 100 + dx, clientY: 100 + dy })
  fireEvent.pointerUp(element, { pointerId: 1 })
}

afterEach(() => vi.restoreAllMocks())

describe("Image Cropper", () => {
  describe("loading", () => {
    it("is busy and draws no selection until the image has loaded", () => {
      const { container } = render(<Cropper />)
      const root = screen.getByRole("group", { name: "Cover photo" })
      expect(root).toHaveAttribute("aria-busy", "true")
      expect(root).toHaveAttribute("data-loading")
      expect(screen.queryByRole("slider")).toBeNull()
      load(container)
      expect(root).toHaveAttribute("aria-busy", "false")
      expect(root).not.toHaveAttribute("data-loading")
      expect(selection()).toBeInTheDocument()
    })

    it("shows the picture with its alt text and the cropper's src", () => {
      render(<Cropper />)
      const image = screen.getByRole("img", { name: "Hills under a blue sky" })
      expect(image).toHaveAttribute("src", "/photo.jpg")
      expect(image).toHaveAttribute("draggable", "false")
    })

    it("starts in the middle, four fifths as large as fits", () => {
      const onCropChange = vi.fn()
      ready({ onCropChange })
      expect(selection()).toHaveAttribute("aria-valuetext", "640 by 400 pixels, 80 from the left and 50 from the top")
      expect(onCropChange).not.toHaveBeenCalled()
    })

    it("starts on the ratio when there is one, and at defaultCrop when you give it", () => {
      const square = ready({ aspectRatio: 1 })
      expect(selection()).toHaveAttribute("aria-valuetext", "400 by 400 pixels, 200 from the left and 50 from the top")
      square.unmount()
      ready({ defaultCrop: { x: 10, y: 20, width: 300, height: 200 } })
      expect(selection()).toHaveAttribute("aria-valuetext", "300 by 200 pixels, 10 from the left and 20 from the top")
    })
  })

  describe("structure", () => {
    it("draws the selection over the image in percentages of it, with the rest dimmed", () => {
      ready({ defaultCrop: { x: 200, y: 100, width: 400, height: 250 } })
      const style = selection().style
      expect([style.left, style.top, style.width, style.height]).toEqual(["25%", "20%", "50%", "50%"])
      expect(selection()).toHaveClass("absolute", "outline-1", "outline-white", "not-data-pointer-focus:focus-visible:outline-2", "not-data-pointer-focus:focus-visible:outline-ring")
      const shade = document.querySelector<HTMLElement>("[data-slot=image-cropper-shade]")!
      expect(shade).toHaveAttribute("aria-hidden", "true")
      expect(shade).toHaveClass("overflow-hidden", "pointer-events-none")
      const dim = shade.firstElementChild as HTMLElement
      expect(dim).toHaveClass("shadow-[0_0_0_9999px_rgb(0_0_0/0.5)]")
      expect([dim.style.left, dim.style.top, dim.style.width, dim.style.height]).toEqual(["25%", "20%", "50%", "50%"])
    })

    it("draws a handle as the Slider's knob in a square: the same fill, lift and ring", () => {
      ready()
      const handle = document.querySelector("[data-slot=image-cropper-handle]")!
      expect(handle).toHaveClass("after:size-3", "after:rounded-xs", "after:bg-switch-thumb")
      expect(handle.className).toContain("inset_0_0_0_1px_var(--switch-thumb-ring)")
      expect(handle.className).toContain("var(--soft-lift)")
    })

    it("keeps the keyboard's outline away after a drag, and brings it back with the first key or a new focus", () => {
      ready()
      drag(selection(), 10, 0)
      expect(selection()).toHaveFocus()
      expect(selection()).toHaveAttribute("data-pointer-focus")
      fireEvent.keyDown(selection(), { key: "ArrowRight" })
      expect(selection()).not.toHaveAttribute("data-pointer-focus")
      drag(selection(), 10, 0)
      expect(selection()).toHaveAttribute("data-pointer-focus")
      fireEvent.blur(selection())
      expect(selection()).not.toHaveAttribute("data-pointer-focus")
    })

    it("counts any key as the keyboard, as a browser does, but not a modifier by itself or a shortcut", () => {
      ready()
      drag(selection(), 10, 0)
      for (const init of [{ key: "Shift" }, { key: "Alt" }, { key: "Meta" }, { key: "Control" }, { key: "c", metaKey: true }, { key: "c", ctrlKey: true }]) {
        fireEvent.keyDown(selection(), init)
        expect(selection(), JSON.stringify(init)).toHaveAttribute("data-pointer-focus")
      }
      fireEvent.keyDown(selection(), { key: "Enter" })
      expect(selection()).not.toHaveAttribute("data-pointer-focus")
      drag(selection(), 10, 0)
      fireEvent.keyDown(selection(), { key: "ArrowLeft", altKey: true })
      expect(selection()).not.toHaveAttribute("data-pointer-focus")
    })

    it("does not clip at the picture's edges, so a handle of a crop at an edge shows whole", () => {
      ready({ defaultCrop: { x: 0, y: 0, width: 400, height: 250 } })
      expect(document.querySelector("[data-slot=image-cropper-viewport]")).not.toHaveClass("overflow-hidden")
      expect(document.querySelector("[data-slot=image-cropper-image]")).toHaveClass("rounded-[inherit]")
    })

    it("keeps the picture's own direction on a page that runs right to left", () => {
      const { container } = render(
        <div dir="rtl">
          <Cropper />
        </div>,
      )
      expect(slot(container, "image-cropper-viewport")).toHaveAttribute("dir", "ltr")
    })

    it("hides the handles and the grid from a screen reader and keeps them out of the Tab order", () => {
      const { container } = ready()
      expect(container.querySelectorAll("[data-slot=image-cropper-handle]")).toHaveLength(8)
      for (const part of container.querySelectorAll("[data-slot=image-cropper-handle], [data-slot=image-cropper-grid]")) {
        expect(part).toHaveAttribute("aria-hidden", "true")
        expect(part).not.toHaveAttribute("tabindex")
      }
    })

    it("gives every part its data-slot and merges a className", () => {
      const { container } = render(
        <ImageCropper aria-label="x" src="/photo.jpg" className="a">
          <ImageCropperViewport className="b">
            <ImageCropperImage alt="" className="c" />
            <ImageCropperSelection className="d">
              <ImageCropperGrid className="e" />
              <ImageCropperHandle position="se" className="f" />
            </ImageCropperSelection>
          </ImageCropperViewport>
        </ImageCropper>,
      )
      load(container)
      const pairs = { "image-cropper": "a", "image-cropper-viewport": "b", "image-cropper-image": "c", "image-cropper-selection": "d", "image-cropper-grid": "e", "image-cropper-handle": "f" }
      for (const [name, className] of Object.entries(pairs)) expect(slot(container, name), name).toHaveClass(className)
    })
  })

  describe("the pointer", () => {
    it("moves the crop with a drag on the selection, in the image's own pixels, and puts focus on it", () => {
      const onCropChange = vi.fn()
      ready({ onCropChange, defaultCrop: { x: 200, y: 100, width: 400, height: 250 } })
      drag(selection(), 10, -5)
      expect(onCropChange).toHaveBeenLastCalledWith({ x: 220, y: 90, width: 400, height: 250 })
      expect(selection()).toHaveFocus()
    })

    it("stops a moved crop at the image's edges", () => {
      ready({ defaultCrop: { x: 200, y: 100, width: 400, height: 250 } })
      drag(selection(), -5000, 5000)
      expect(selection()).toHaveAttribute("aria-valuetext", "400 by 250 pixels, 0 from the left and 250 from the top")
    })

    it("resizes from a corner and from an edge, keeping the other sides where they were", () => {
      const { container } = ready({ defaultCrop: { x: 200, y: 100, width: 400, height: 250 } })
      drag(handle(container, "se"), 20, 10)
      expect(selection()).toHaveAttribute("aria-valuetext", "440 by 270 pixels, 200 from the left and 100 from the top")
      drag(handle(container, "nw"), 10, 10)
      expect(selection()).toHaveAttribute("aria-valuetext", "420 by 250 pixels, 220 from the left and 120 from the top")
      drag(handle(container, "n"), 999, -10)
      expect(selection()).toHaveAttribute("aria-valuetext", "420 by 270 pixels, 220 from the left and 100 from the top")
      drag(handle(container, "w"), -10, 999)
      expect(selection()).toHaveAttribute("aria-valuetext", "440 by 270 pixels, 200 from the left and 100 from the top")
    })

    it("stops a resize at the image's edge and at the smallest size", () => {
      const { container } = ready({ defaultCrop: { x: 200, y: 100, width: 400, height: 250 }, minWidth: 100, minHeight: 50 })
      drag(handle(container, "se"), 5000, 5000)
      expect(selection()).toHaveAttribute("aria-valuetext", "600 by 400 pixels, 200 from the left and 100 from the top")
      drag(handle(container, "se"), -5000, -5000)
      expect(selection()).toHaveAttribute("aria-valuetext", "100 by 50 pixels, 200 from the left and 100 from the top")
    })

    it("keeps the ratio while a corner or an edge moves, and fits inside the image", () => {
      const { container } = ready({ aspectRatio: 2, defaultCrop: { x: 200, y: 100, width: 400, height: 200 } })
      drag(handle(container, "se"), 50, 0)
      expect(selection()).toHaveAttribute("aria-valuetext", "500 by 250 pixels, 200 from the left and 100 from the top")
      drag(handle(container, "se"), 5000, 5000)
      expect(selection()).toHaveAttribute("aria-valuetext", "600 by 300 pixels, 200 from the left and 100 from the top")
      drag(handle(container, "n"), 0, 25)
      // The top edge sets the height; the width follows, about the middle.
      expect(selection()).toHaveAttribute("aria-valuetext", "500 by 250 pixels, 250 from the left and 150 from the top")
    })

    it("ignores another mouse button", () => {
      const onCropChange = vi.fn()
      ready({ onCropChange })
      fireEvent.pointerDown(selection(), { button: 2, pointerId: 1, clientX: 100, clientY: 100 })
      fireEvent.pointerMove(selection(), { pointerId: 1, clientX: 150, clientY: 150 })
      expect(onCropChange).not.toHaveBeenCalled()
    })
  })

  describe("keyboard", () => {
    it("is one Tab stop that says where the crop is", async () => {
      const user = userEvent.setup()
      ready({ defaultCrop: { x: 200, y: 100, width: 400, height: 250 } })
      await user.tab()
      expect(selection()).toHaveFocus()
      expect(selection()).toHaveAttribute("aria-valuenow", "200")
      expect(selection()).toHaveAttribute("aria-valuemax", "400")
    })

    it("moves by a hundredth of the image with the arrow keys, and ten times that with Shift", async () => {
      const user = userEvent.setup()
      ready({ defaultCrop: { x: 200, y: 100, width: 400, height: 250 } })
      selection().focus()
      await user.keyboard("{ArrowRight}{ArrowDown}")
      expect(selection()).toHaveAttribute("aria-valuetext", "400 by 250 pixels, 208 from the left and 108 from the top")
      await user.keyboard("{Shift>}{ArrowLeft}{ArrowUp}{/Shift}")
      expect(selection()).toHaveAttribute("aria-valuetext", "400 by 250 pixels, 128 from the left and 28 from the top")
    })

    it("resizes from the bottom right corner with Alt", async () => {
      const user = userEvent.setup()
      ready({ defaultCrop: { x: 200, y: 100, width: 400, height: 250 } })
      selection().focus()
      await user.keyboard("{Alt>}{ArrowRight}{ArrowDown}{/Alt}")
      expect(selection()).toHaveAttribute("aria-valuetext", "408 by 258 pixels, 200 from the left and 100 from the top")
      await user.keyboard("{Alt>}{Shift>}{ArrowLeft}{/Shift}{/Alt}")
      expect(selection()).toHaveAttribute("aria-valuetext", "328 by 258 pixels, 200 from the left and 100 from the top")
    })

    it("takes its words from you", () => {
      const view = render(
        <ImageCropper aria-label="Foto" src="/photo.jpg">
          <ImageCropperViewport>
            <ImageCropperImage alt="" />
            <ImageCropperSelection aria-label="Ausschnitt" getValueText={(crop: Crop) => `${crop.width} × ${crop.height}`} />
          </ImageCropperViewport>
        </ImageCropper>,
      )
      load(view.container)
      expect(screen.getByRole("slider", { name: "Ausschnitt" })).toHaveAttribute("aria-valuetext", "640 × 400")
    })
  })

  describe("the ratio", () => {
    it("refits the crop about its middle when the ratio changes", () => {
      const view = render(<Cropper aspectRatio={1} />)
      load(view.container)
      expect(selection()).toHaveAttribute("aria-valuetext", "400 by 400 pixels, 200 from the left and 50 from the top")
      view.rerender(<Cropper aspectRatio={16 / 9} />)
      expect(selection()).toHaveAttribute("aria-valuetext", "640 by 360 pixels, 80 from the left and 70 from the top")
    })
  })

  describe("controlled", () => {
    it("follows a crop you hold and tells you each change", () => {
      const onCropChange = vi.fn()
      const view = render(<Cropper crop={{ x: 0, y: 0, width: 200, height: 200 }} onCropChange={onCropChange} />)
      load(view.container)
      drag(selection(), 10, 10)
      expect(onCropChange).toHaveBeenCalledWith({ x: 20, y: 20, width: 200, height: 200 })
      expect(selection()).toHaveAttribute("aria-valuetext", "200 by 200 pixels, 0 from the left and 0 from the top")
      view.rerender(<Cropper crop={{ x: 20, y: 20, width: 200, height: 200 }} onCropChange={onCropChange} />)
      expect(selection()).toHaveAttribute("aria-valuetext", "200 by 200 pixels, 20 from the left and 20 from the top")
    })
  })

  describe("disabled", () => {
    it("says so, keeps the selection focusable and changes nothing", async () => {
      const user = userEvent.setup()
      const onCropChange = vi.fn()
      const { container } = ready({ disabled: true, onCropChange })
      expect(screen.getByRole("group", { name: "Cover photo" })).toHaveAttribute("aria-disabled", "true")
      expect(selection()).toHaveAttribute("aria-disabled", "true")
      expect(selection()).toHaveClass("cursor-not-allowed")
      await user.tab()
      expect(selection()).toHaveFocus()
      await user.keyboard("{ArrowRight}{Alt>}{ArrowRight}{/Alt}")
      drag(selection(), 20, 20)
      drag(handle(container, "se"), 20, 20)
      expect(onCropChange).not.toHaveBeenCalled()
    })
  })

  describe("development warnings", () => {
    it("warns when nothing names the cropper, and throws for a part outside it", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<Cropper />)
      expect(warn).not.toHaveBeenCalled()
      render(<Cropper aria-label={undefined} />)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("ImageCropper: give it a name"))
      vi.spyOn(console, "error").mockImplementation(() => {})
      expect(() => render(<ImageCropperSelection />)).toThrow("ImageCropperSelection must be used within an <ImageCropper />")
    })
  })

  describe("examples", () => {
    const own = Object.entries(examples).filter(([name]) => name.startsWith("image-cropper-"))

    it("has an example for every case on its docs page", () => {
      expect(own.map(([name]) => name).sort()).toEqual(["aspect-ratio", "demo", "disabled", "handles", "result", "rtl"].map((name) => `image-cropper-${name}`))
    })

    it.each(own)("%s is a named cropper with a described picture, no axe violations and no warning, before and after the image loads", async (_name, Example) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { container } = render(<Example />)
      expect(container.querySelector("[data-slot=image-cropper]")).toHaveAccessibleName()
      expect(container.querySelector("img")).toHaveAttribute("alt", expect.stringMatching(/.+/))
      await expectNoA11yViolations(container)
      load(container)
      expect(container.querySelector("[data-slot=image-cropper-selection]")).toBeInTheDocument()
      await expectNoA11yViolations(container)
      expect(warn).not.toHaveBeenCalled()
    })

    it("says the crop in pixels under the demo as it moves", async () => {
      const user = userEvent.setup()
      const Example = examples["image-cropper-demo"]
      const { container } = render(<Example />)
      load(container)
      expect(screen.getByText("480 × 300 pixels, from 160, 100")).toBeInTheDocument()
      selection().focus()
      await user.keyboard("{ArrowRight}")
      expect(screen.getByText("480 × 300 pixels, from 168, 100")).toBeInTheDocument()
    })
  })
})
