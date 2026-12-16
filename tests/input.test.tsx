import * as React from "react"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { FileInput, Input, PasswordInput, SearchInput } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import InputAddons from "@/components/examples/input-addons"
import InputForm from "@/components/examples/input-form"
import InputStates from "@/components/examples/input-states"
import { expectNoA11yViolations } from "./a11y"

describe("Input", () => {
  it("types into a native input inside the soft surface", async () => {
    const user = userEvent.setup()
    render(<Input aria-label="Email" placeholder="you@example.com" />)
    const input = screen.getByRole("textbox", { name: "Email" })
    await user.type(input, "ada@yolkui.com")
    expect(input).toHaveValue("ada@yolkui.com")
    expect(input.closest("[data-slot=input]")).toHaveClass("bg-soft", "shadow-soft")
  })

  it("puts className on the surface and sizes it like Button", () => {
    render(<Input aria-label="Email" size="lg" className="w-60" />)
    const surface = screen.getByRole("textbox").closest("[data-slot=input]")
    expect(surface).toHaveClass("w-60", "h-10")
  })

  it("focuses the field when its padding or icon is clicked", { tags: ["@enhancement"] }, () => {
    render(<Input aria-label="Search" leading={<svg data-testid="icon" />} />)
    fireEvent.pointerDown(screen.getByTestId("icon"))
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus()
  })

  it("does not interrupt IME composition", { tags: ["@enhancement"] }, () => {
    render(<Input aria-label="Name" />)
    const input = screen.getByRole("textbox", { name: "Name" })
    fireEvent.compositionStart(input)
    fireEvent.change(input, { target: { value: "にほ" } })
    fireEvent.change(input, { target: { value: "日本" } })
    fireEvent.compositionEnd(input)
    expect(input).toHaveValue("日本")
  })

  it("uses 16px text on phones so iOS does not zoom, and keeps an edge in forced colours", { tags: ["@enhancement"] }, () => {
    render(<Input aria-label="Name" />)
    // The field owns the type size; the input inherits it.
    expect(document.querySelector("[data-slot=input]")).toHaveClass("text-body", "md:text-body-sm", "forced-colors:border")
  })

  it("comes in Button's sizes and shapes", () => {
    render(
      <>
        <Input size="xs" aria-label="Small" />
        <Input shape="pill" aria-label="Pill" />
      </>,
    )
    const [xs, pill] = Array.from(document.querySelectorAll("[data-slot=input]"))
    expect(xs).toHaveAttribute("data-size", "xs")
    expect(xs).toHaveClass("h-7", "md:text-caption")
    expect(pill).toHaveAttribute("data-shape", "pill")
    expect(pill).toHaveClass("rounded-full", "px-4")
    expect(pill).not.toHaveClass("rounded-lg", "px-3")
  })

  it("keeps read-only and disabled distinct", () => {
    render(
      <>
        <Input aria-label="Read-only" readOnly defaultValue="ada@yolkui.com" />
        <Input aria-label="Disabled" disabled />
      </>,
    )
    expect(screen.getByRole("textbox", { name: "Read-only" })).toHaveAttribute("readonly")
    expect(screen.getByRole("textbox", { name: "Disabled" })).toBeDisabled()
  })

  it("greys a disabled field and textarea in forced colors instead of fading them", () => {
    render(
      <>
        <Input aria-label="Disabled" disabled />
        <Textarea aria-label="Notes" disabled />
      </>,
    )
    expect(document.querySelector("[data-slot=input]")).toHaveClass(
      "forced-colors:has-[:disabled]:border-[GrayText]",
      "forced-colors:has-[:disabled]:**:text-[GrayText]",
      "forced-colors:has-[:disabled]:opacity-100",
    )
    expect(screen.getByRole("textbox", { name: "Notes" })).toHaveClass(
      "forced-colors:disabled:border-[GrayText]",
      "forced-colors:disabled:text-[GrayText]",
    )
  })

  it("takes a file, with the browser's file button as a soft segment", () => {
    render(<Input aria-label="Attachment" type="file" />)
    const input = screen.getByLabelText("Attachment")
    expect(input).toHaveAttribute("type", "file")
    expect(input).toHaveClass("file:border-e", "file:border-soft-ring", "enabled:file:hover:bg-soft-hover")
    expect(input.closest("[data-slot=input]")).toHaveClass("has-[>input[type=file]]:ps-px")
  })

  it("opens the file picker from the field's padding too, but not when disabled", () => {
    render(
      <>
        <Input aria-label="Attachment" type="file" />
        <Input aria-label="Locked" type="file" disabled />
      </>,
    )
    const [file, locked] = [screen.getByLabelText("Attachment"), screen.getByLabelText("Locked")] as HTMLInputElement[]
    const opened: string[] = []
    file.addEventListener("click", () => opened.push("file"))
    locked.addEventListener("click", () => opened.push("locked"))
    fireEvent.click(file.closest("[data-slot=input]")!)
    fireEvent.click(locked.closest("[data-slot=input]")!)
    expect(opened).toEqual(["file"])
    expect(file.closest("[data-slot=input]")).toHaveClass("has-[>input[type=file]:enabled]:cursor-pointer")
  })
})

describe("PasswordInput", () => {
  it("toggles visibility with a pressed button that keeps one label", async () => {
    const user = userEvent.setup()
    const { container } = render(<PasswordInput aria-label="Password" defaultValue="secret" />)
    const input = container.querySelector("input")!
    const toggle = screen.getByRole("button", { name: "Show password" })

    expect(input).toHaveAttribute("type", "password")
    expect(toggle).toHaveAttribute("aria-pressed", "false")

    await user.click(toggle)
    expect(input).toHaveAttribute("type", "text")
    expect(toggle).toHaveAttribute("aria-pressed", "true")
  })

  it("hides the password again when its form submits", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form onSubmit={(event) => event.preventDefault()}>
        <PasswordInput aria-label="Password" defaultValue="secret" />
      </form>,
    )
    const input = container.querySelector("input")!
    const toggle = screen.getByRole("button", { name: "Show password" })
    await user.click(toggle)
    expect(input).toHaveAttribute("type", "text")
    fireEvent.submit(container.querySelector("form")!)
    expect(input).toHaveAttribute("type", "password")
    expect(toggle).toHaveAttribute("aria-pressed", "false")
  })

  it("never capitalises, corrects or spell-checks a password", () => {
    const { container } = render(<PasswordInput aria-label="Password" />)
    const input = container.querySelector("input")!
    expect(input).toHaveAttribute("autocapitalize", "none")
    expect(input).toHaveAttribute("autocorrect", "off")
    expect(input).toHaveAttribute("spellcheck", "false")
  })
})

describe("FileInput", () => {
  const pick = (input: HTMLInputElement, names: string[]) => {
    const files = names.map((name) => new File(["x"], name))
    Object.defineProperty(input, "files", { configurable: true, value: Object.assign(files, { item: (i: number) => files[i] }) })
    fireEvent.change(input)
  }

  it("shows a remove button only once a file is chosen, and empties the field with it", async () => {
    const user = userEvent.setup()
    const changes: number[] = []
    render(<FileInput aria-label="Attachment" onChange={(event) => changes.push(event.currentTarget.files?.length ?? 0)} />)
    const input = screen.getByLabelText("Attachment") as HTMLInputElement
    expect(screen.queryByRole("button", { name: "Remove file" })).toBeNull()

    pick(input, ["report.pdf"])
    const remove = screen.getByRole("button", { name: "Remove file" })
    // jsdom keeps the stubbed list, so drop it as the browser does when value is emptied.
    Object.defineProperty(input, "files", { configurable: true, value: [] })
    await user.click(remove)
    expect(changes).toEqual([1, 0])
    expect(screen.queryByRole("button", { name: "Remove file" })).toBeNull()
    expect(input).toHaveFocus()
  })

  it("names the button for several files and never shows it when disabled", () => {
    const { rerender } = render(<FileInput aria-label="Images" multiple />)
    pick(screen.getByLabelText("Images") as HTMLInputElement, ["a.png", "b.png"])
    expect(screen.getByRole("button", { name: "Remove files" })).toBeInTheDocument()
    rerender(<FileInput aria-label="Images" multiple disabled />)
    expect(screen.queryByRole("button", { name: "Remove files" })).toBeNull()
  })
})

describe("FileInput text", () => {
  it("draws its own button and text, in any language, and keeps them out of the name", { tags: ["@enhancement"] }, () => {
    render(
      <Field>
        <FieldLabel>Documento</FieldLabel>
        <FileInput multiple buttonLabel="Elegir archivos" placeholder="Ningún archivo seleccionado" formatCount={(n) => `${n} archivos`} />
      </Field>,
    )
    const input = screen.getByLabelText("Documento") as HTMLInputElement
    expect(screen.getByText("Elegir archivos")).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByText("Ningún archivo seleccionado")).toBeInTheDocument()
    const files = [new File(["x"], "a.png"), new File(["x"], "b.png")]
    Object.defineProperty(input, "files", { configurable: true, value: files })
    fireEvent.change(input)
    expect(screen.getByText("2 archivos")).toBeInTheDocument()
    expect(input).toHaveAccessibleName("Documento")
  })

  it("is what Input renders for type=file, remove button included", () => {
    render(<Input aria-label="Attachment" type="file" />)
    const input = screen.getByLabelText("Attachment") as HTMLInputElement
    Object.defineProperty(input, "files", { configurable: true, value: [new File(["x"], "a.pdf")] })
    fireEvent.change(input)
    expect(screen.getByRole("button", { name: "Remove file" })).toBeInTheDocument()
  })

  it("lights the button only under the pointer, above the transparent input", () => {
    render(<FileInput aria-label="Attachment" buttonLabel="Choose" />)
    expect(screen.getByText("Choose")).toHaveClass("relative", "z-1", "hover:bg-soft-hover")
  })

  it("spreads the transparent input over the whole field, so every hover and click lands on it", () => {
    render(<FileInput aria-label="Attachment" />)
    const input = screen.getByLabelText("Attachment")
    expect(input).toHaveClass("absolute", "inset-0", "opacity-0", "[&[type=file]]:w-full")
    expect(input).not.toHaveClass("[&[type=file]]:w-0")
  })

  it("cuts a long name in the middle, keeping its end and extension", () => {
    render(<FileInput aria-label="Attachment" />)
    const input = screen.getByLabelText("Attachment") as HTMLInputElement
    Object.defineProperty(input, "files", { configurable: true, value: [new File(["x"], "quarterly.report.final.pdf")] })
    fireEvent.change(input)
    expect(screen.getByText("quarterly.report.f")).toHaveClass("truncate")
    expect(screen.getByText("inal.pdf")).toHaveClass("shrink-0")
  })

  it("has no axe violations, empty or with a file", async () => {
    const { container } = render(
      <form>
        <Field>
          <FieldLabel>Attachment</FieldLabel>
          <FileInput />
        </Field>
        <Field disabled>
          <FieldLabel>Locked</FieldLabel>
          <FileInput disabled />
        </Field>
      </form>,
    )
    await expectNoA11yViolations(container)
    const input = screen.getByLabelText("Attachment") as HTMLInputElement
    Object.defineProperty(input, "files", { configurable: true, value: [new File(["x"], "a.pdf")] })
    fireEvent.change(input)
    await expectNoA11yViolations(container)
  })
})

describe("FileInput value", () => {
  it("shows the files it is given and clears when the value is emptied from outside", () => {
    const report = new File(["x"], "report.pdf")
    const { rerender } = render(<FileInput aria-label="Attachment" value={[report]} onValueChange={() => {}} />)
    // The name is drawn in two parts (cut in the middle when long).
    expect(screen.getByLabelText("Attachment").parentElement).toHaveTextContent("report.pdf")
    expect(screen.getByRole("button", { name: "Remove file" })).toBeInTheDocument()

    rerender(<FileInput aria-label="Attachment" value={[]} onValueChange={() => {}} />)
    expect(screen.getByText("No file chosen")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Remove file" })).toBeNull()
  })

  it("reports picked files, and leaves the display to the value", () => {
    const reports: string[][] = []
    render(<FileInput aria-label="Attachment" value={[]} onValueChange={(files) => reports.push(files.map((f) => f.name))} />)
    const input = screen.getByLabelText("Attachment") as HTMLInputElement
    Object.defineProperty(input, "files", { configurable: true, value: [new File(["x"], "a.pdf")] })
    fireEvent.change(input)
    expect(reports).toEqual([["a.pdf"]])
    // Controlled: nothing shows until the owner passes the files back.
    expect(screen.getByText("No file chosen")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Remove file" })).toBeNull()
  })

  it("gives a file name its own direction, so a Latin name reads left to right in an RTL field", () => {
    render(
      <div dir="rtl" lang="ar">
        <FileInput aria-label="ملف" />
      </div>,
    )
    const input = screen.getByLabelText("ملف") as HTMLInputElement
    Object.defineProperty(input, "files", { configurable: true, value: [new File(["x"], "quarterly-report.pdf")] })
    fireEvent.change(input)
    expect(screen.getByText("quarterly-re").parentElement).toHaveAttribute("dir", "auto")
  })

  it("drops a text value when Input renders a file field", () => {
    render(<Input aria-label="Attachment" type="file" value="ignored" onChange={() => {}} />)
    expect(screen.getByLabelText("Attachment")).not.toHaveAttribute("value", "ignored")
  })
})

describe("FileInput drag", () => {
  const drag = (types: string[]) => ({
    dataTransfer: {
      types: ["Files"],
      items: types.map((type) => ({ kind: "file", type })),
      files: [],
      dropEffect: "none",
    },
  })

  it("lights up while a file is dragged over and returns when it leaves", () => {
    render(<FileInput aria-label="Attachment" />)
    const input = screen.getByLabelText("Attachment")
    const surface = input.closest("[data-slot=input]")!
    fireEvent.dragEnter(input, drag(["application/pdf"]))
    expect(surface).toHaveAttribute("data-drag", "accept")
    expect(screen.getByText("Drop file here")).toBeInTheDocument()
    fireEvent.dragLeave(input, drag(["application/pdf"]))
    expect(surface).not.toHaveAttribute("data-drag")
    expect(screen.getByText("No file chosen")).toBeInTheDocument()
  })

  it("refuses a type that accept rules out, and says so in words", () => {
    render(<FileInput aria-label="Photo" accept="image/*" rejectLabel="Images only" />)
    const input = screen.getByLabelText("Photo")
    fireEvent.dragEnter(input, drag(["application/pdf"]))
    expect(input.closest("[data-slot=input]")).toHaveAttribute("data-drag", "reject")
    expect(screen.getByText("Images only")).toHaveClass("text-destructive")
    // dragover is cancelled with no drop effect, so the browser never takes the file.
    expect(fireEvent.dragOver(input, drag(["application/pdf"]))).toBe(false)
  })

  it("lets a type through when accept lists an extension, since names are hidden while dragging", () => {
    render(<FileInput aria-label="Doc" accept=".pdf,image/*" />)
    const input = screen.getByLabelText("Doc")
    fireEvent.dragEnter(input, drag(["text/plain"]))
    expect(input.closest("[data-slot=input]")).toHaveAttribute("data-drag", "accept")
  })

  it("ignores text drags and disabled fields", () => {
    render(
      <>
        <FileInput aria-label="Attachment" />
        <FileInput aria-label="Locked" disabled />
      </>,
    )
    const input = screen.getByLabelText("Attachment")
    fireEvent.dragEnter(input, { dataTransfer: { types: ["text/plain"], items: [], files: [] } })
    expect(input.closest("[data-slot=input]")).not.toHaveAttribute("data-drag")
    const locked = screen.getByLabelText("Locked")
    fireEvent.dragEnter(locked, drag(["application/pdf"]))
    expect(locked.closest("[data-slot=input]")).not.toHaveAttribute("data-drag")
  })
})

describe("FileInput reset", () => {
  it("drops the remove button when its form resets", async () => {
    const { container } = render(
      <form>
        <FileInput aria-label="Attachment" />
      </form>,
    )
    const input = screen.getByLabelText("Attachment") as HTMLInputElement
    Object.defineProperty(input, "files", { configurable: true, value: [new File(["x"], "a.pdf")] })
    fireEvent.change(input)
    expect(screen.getByRole("button", { name: "Remove file" })).toBeInTheDocument()
    Object.defineProperty(input, "files", { configurable: true, value: [] })
    container.querySelector("form")!.reset()
    await waitFor(() => expect(screen.queryByRole("button", { name: "Remove file" })).toBeNull())
  })
})

describe("SearchInput", () => {
  it("shows its own clear button only while there is text, and clears back to the field", async () => {
    const user = userEvent.setup()
    render(<SearchInput aria-label="Search" />)
    const input = screen.getByRole("searchbox", { name: "Search" })
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull()

    await user.type(input, "button")
    await user.click(screen.getByRole("button", { name: "Clear search" }))
    expect(input).toHaveValue("")
    expect(input).toHaveFocus()
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull()
  })

  it("leaves the search alone when Escape cancels an IME composition", () => {
    render(<SearchInput aria-label="Search" defaultValue="東京" />)
    const input = screen.getByRole("searchbox", { name: "Search" })
    fireEvent.keyDown(input, { key: "Escape", isComposing: true })
    expect(input).toHaveValue("東京")
  })

  it("clears on Escape and reports changes", async () => {
    const user = userEvent.setup()
    const changes: string[] = []
    render(<SearchInput aria-label="Search" defaultValue="card" onValueChange={(v) => changes.push(v)} />)
    const input = screen.getByRole("searchbox", { name: "Search" })
    await user.click(input)
    await user.keyboard("{Escape}")
    expect(input).toHaveValue("")
    expect(changes.at(-1)).toBe("")
  })

  it("hands the input to a caller's ref", () => {
    const ref = { current: null as HTMLInputElement | null }
    render(<Input aria-label="Name" ref={ref} />)
    expect(ref.current).toBe(screen.getByRole("textbox", { name: "Name" }))
  })
})

describe("Field", () => {
  it("keeps focus in the control when its label is pressed, so the outline never blinks", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input />
      </Field>,
    )
    const label = screen.getByText("Email")
    // fireEvent returns false when the default was prevented.
    expect(fireEvent.mouseDown(label)).toBe(false)
    await user.click(label)
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus()
  })

  it("labels the control and describes it with the description and the error", () => {
    render(
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" defaultValue="ada@yolkui" />
        <FieldDescription>We only use it to send receipts.</FieldDescription>
        <FieldError match>Enter a full address.</FieldError>
      </Field>,
    )
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAccessibleDescription(/We only use it to send receipts\./)
    expect(input).toHaveAccessibleDescription(/Enter a full address\./)
  })

  it("wires a Textarea the same way", () => {
    render(
      <Field>
        <FieldLabel>Notes</FieldLabel>
        <Textarea defaultValue="Ship it." />
      </Field>,
    )
    expect(screen.getByRole("textbox", { name: "Notes" }).tagName).toBe("TEXTAREA")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <form>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" placeholder="you@example.com" />
          <FieldDescription>We only use it to send receipts.</FieldDescription>
        </Field>
        <Field invalid>
          <FieldLabel>Username</FieldLabel>
          <Input defaultValue="ada" />
          <FieldError match>Pick a longer name.</FieldError>
        </Field>
        <PasswordInput aria-label="Password" />
        <Field>
          <FieldLabel>Notes</FieldLabel>
          <Textarea />
        </Field>
      </form>,
    )
    await expectNoA11yViolations(container)
  })
})

describe("Input, the native field's behaviour kept", () => {
  it("follows value when controlled, and reports each change through onValueChange", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = React.useState("ada")
      return (
        <>
          <Input aria-label="Name" value={value} onValueChange={setValue} />
          <output data-testid="echo">{value}</output>
        </>
      )
    }
    render(<Controlled />)
    await user.type(screen.getByRole("textbox", { name: "Name" }), "!")
    expect(screen.getByTestId("echo")).toHaveTextContent("ada!")
  })

  it("starts from defaultValue", () => {
    render(<Input aria-label="Name" defaultValue="Ada" />)
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Ada")
  })

  it("leaves a disabled field out of the Tab order and the form, as the browser does", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <Input aria-label="Before" name="before" />
        <Input aria-label="Off" name="off" defaultValue="x" disabled />
        <Input aria-label="After" name="after" />
      </form>,
    )
    screen.getByRole("textbox", { name: "Before" }).focus()
    await user.tab()
    expect(screen.getByRole("textbox", { name: "After" })).toHaveFocus()
    expect(new FormData(container.querySelector("form")!).has("off")).toBe(false)
  })

  it("keeps a read-only field in the Tab order and the form, and its text cannot change", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <Input aria-label="Locked" name="locked" defaultValue="ada@yolkui.com" readOnly />
      </form>,
    )
    const input = screen.getByRole("textbox", { name: "Locked" })
    await user.tab()
    expect(input).toHaveFocus()
    await user.keyboard("x")
    expect(input).toHaveValue("ada@yolkui.com")
    expect(new FormData(container.querySelector("form")!).get("locked")).toBe("ada@yolkui.com")
  })

  it("marks aria-invalid on the input, alone or through an invalid Field", () => {
    render(<InputStates />)
    expect(screen.getByRole("textbox", { name: "Invalid" })).toHaveAttribute("aria-invalid", "true")
    render(<InputForm />)
    const invalid = screen.getAllByRole("textbox", { name: /Email/ }).find((input) => input.getAttribute("aria-invalid") === "true")!
    expect(invalid).toHaveAccessibleDescription("Used for sign-in and receipts. That’s not a valid email address")
  })

  it("keeps required on the input, so the browser stops an empty form", () => {
    render(<InputForm />)
    for (const input of screen.getAllByRole("textbox", { name: /Website URL/ })) expect(input).toBeRequired()
  })

  it("keeps a leading or trailing icon out of the field's name", () => {
    render(<InputForm />)
    expect(screen.getByRole("textbox", { name: "ID number" })).toBeInTheDocument()
  })
})

describe("PasswordInput and SearchInput buttons", () => {
  it("reaches the show-password button with Tab, and keeps its name while aria-pressed changes", async () => {
    const user = userEvent.setup()
    render(<PasswordInput aria-label="Password" defaultValue="secret" />)
    await user.tab()
    await user.tab()
    const toggle = screen.getByRole("button", { name: "Show password" })
    expect(toggle).toHaveFocus()
    expect(toggle).toHaveAttribute("aria-pressed", "false")
    await user.keyboard("{Enter}")
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("textbox", { name: "Password" })).toHaveValue("secret")
  })

  it("disables the show-password button with the field, and Tab skips both, as the field alone", async () => {
    const user = userEvent.setup()
    render(
      <>
        <button type="button">Before</button>
        <PasswordInput aria-label="Password" disabled />
        <button type="button">After</button>
      </>,
    )
    const toggle = screen.getByRole("button", { name: "Show password" })
    expect(toggle).toHaveAttribute("aria-disabled", "true")
    screen.getByRole("button", { name: "Before" }).focus()
    await user.tab()
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
  })

  it("names the show-password button with toggleLabel", () => {
    render(<PasswordInput aria-label="Contraseña" toggleLabel="Mostrar contraseña" />)
    expect(screen.getByRole("button", { name: "Mostrar contraseña" })).toBeInTheDocument()
  })

  it("is a searchbox whose clear button carries clearLabel and leaves with the text", async () => {
    const user = userEvent.setup()
    render(<SearchInput aria-label="Search" defaultValue="Avatar" clearLabel="Clear the search" />)
    const field = screen.getByRole("searchbox", { name: "Search" })
    await user.click(screen.getByRole("button", { name: "Clear the search" }))
    expect(field).toHaveValue("")
    expect(field).toHaveFocus()
    expect(screen.queryByRole("button", { name: "Clear the search" })).toBeNull()
  })

  it("follows value when a SearchInput is controlled", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = React.useState("Card")
      return <SearchInput aria-label="Search" value={value} onValueChange={setValue} />
    }
    render(<Controlled />)
    await user.type(screen.getByRole("searchbox"), "s")
    expect(screen.getByRole("searchbox")).toHaveValue("Cards")
  })
})

describe("Input, axe in every state", () => {
  it("has no axe violations at rest, filled, invalid, disabled, read-only, with addons and in a form", async () => {
    const { container } = render(
      <div>
        <InputStates />
        <InputAddons />
        <InputForm />
      </div>,
    )
    await expectNoA11yViolations(container)
  })
})

