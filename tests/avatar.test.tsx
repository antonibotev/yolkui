import { act, fireEvent, render, screen } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  getInitials,
} from "@/components/ui/avatar"
import AvatarFallbackExample from "@/components/examples/avatar-fallback"
import AvatarGroupExample from "@/components/examples/avatar-group"
import AvatarListExample from "@/components/examples/avatar-list"
import AvatarNotificationExample from "@/components/examples/avatar-notification"
import AvatarPhotoExample from "@/components/examples/avatar-photo"
import AvatarSizesExample from "@/components/examples/avatar-sizes"
import AvatarStatusExample from "@/components/examples/avatar-status"
import { expectNoA11yViolations } from "./a11y"

const avatar = (container: HTMLElement) => container.querySelector("[data-slot=avatar]")!

afterEach(() => vi.restoreAllMocks())

describe("getInitials", () => {
  it("takes the first letter of the first and last word", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL")
    expect(getInitials("  Mary  Ann   Shelley ")).toBe("MS")
    expect(getInitials("grace")).toBe("G")
    expect(getInitials("")).toBe("")
  })

  it("never splits a grapheme: accents, emoji and CJK stay whole", () => {
    expect(getInitials("élise durand")).toBe("ÉD")
    expect(getInitials("👩🏽‍💻 Coder")).toBe("👩🏽‍💻C")
    expect(getInitials("山田 太郎")).toBe("山太")
  })
})

describe("Avatar", () => {
  it("exposes its slot, size and shape", () => {
    const { container } = render(
      <Avatar size="lg" shape="square">
        <AvatarFallback>YK</AvatarFallback>
      </Avatar>,
    )
    const root = avatar(container)
    expect(root).toHaveAttribute("data-size", "lg")
    expect(root).toHaveAttribute("data-shape", "square")
    expect(root).toHaveClass("size-10", "data-[shape=square]:rounded-xl")
  })

  it("keeps shadcn's API: image, fallback text and the three sizes", () => {
    const { container } = render(
      <Avatar size="sm">
        <AvatarImage src="/ada.png" alt="Ada Lovelace" />
        <AvatarFallback>CN</AvatarFallback>
      </Avatar>,
    )
    expect(avatar(container)).toHaveClass("size-6")
    expect(screen.getByText("CN")).toHaveAttribute("data-slot", "avatar-fallback")
  })

  it("with a name, is one image named after the person, with initials", () => {
    const { container } = render(
      <Avatar name="Ada Lovelace">
        <AvatarImage src="/ada.png" />
        <AvatarFallback />
      </Avatar>,
    )
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toBe(avatar(container))
    expect(screen.getByText("AL")).toBeInTheDocument()
    // The avatar carries the name, so the photo would only repeat it.
    expect(container.querySelector("img")).toHaveAttribute("alt", "")
  })

  it("lets fallback children win over the computed initials", () => {
    render(
      <Avatar name="Ada Lovelace">
        <AvatarFallback>AD</AvatarFallback>
      </Avatar>,
    )
    expect(screen.getByText("AD")).toBeInTheDocument()
    expect(screen.queryByText("AL")).toBeNull()
  })

  it("shows a hidden person glyph when there is no name", () => {
    const { container } = render(
      <Avatar>
        <AvatarFallback />
      </Avatar>,
    )
    const svg = container.querySelector("[data-slot=avatar-fallback] svg")!
    expect(svg).toHaveAttribute("aria-hidden", "true")
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24")
    expect(svg).toHaveAttribute("width", "16")
    expect(svg).toHaveAttribute("stroke-width", "2.25")
  })

  it("holds a 1.5px line at xl and draws Lucide's own 2px at 2xl", () => {
    const { container, rerender } = render(
      <Avatar size="xl">
        <AvatarFallback />
      </Avatar>,
    )
    expect(container.querySelector("svg")).toHaveAttribute("width", "20")
    expect(container.querySelector("svg")).toHaveAttribute("stroke-width", "1.8")
    rerender(
      <Avatar size="2xl">
        <AvatarFallback />
      </Avatar>,
    )
    expect(container.querySelector("svg")).toHaveAttribute("width", "24")
    expect(container.querySelector("svg")).toHaveAttribute("stroke-width", "2")
    expect(avatar(container)).toHaveClass("size-16", "data-[shape=square]:rounded-2xl")
  })
})

describe("AvatarImage", () => {
  it("stays mounted and loads lazily, invisible until it has loaded", () => {
    const { container } = render(
      <Avatar>
        <AvatarImage src="/ada.png" alt="Ada Lovelace" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    )
    const img = container.querySelector("img")!
    expect(img).toHaveAttribute("loading", "lazy")
    expect(img).toHaveAttribute("decoding", "async")
    expect(img).toHaveClass("data-loading:invisible", "data-error:invisible")
    // The edge is an outline on the photo itself, so it hides with the photo.
    expect(img).toHaveClass("outline", "-outline-offset-1", "outline-hairline")
  })

  it("leaves the photo unmarked until it loads, in the server HTML too, so the fallback can wait for it", () => {
    const html = renderToString(
      <Avatar name="Ada Lovelace">
        <AvatarImage src="/ada.png" />
        <AvatarFallback />
      </Avatar>,
    )
    expect(html).toContain('data-slot="avatar-image"')
    const img = html.match(/<img[^>]*>/)![0]
    expect(img).not.toMatch(/\sdata-loaded[=\s>]/)
    expect(img).not.toMatch(/\sdata-error[=\s>]/)
  })

  it("hands over to the fallback on error, and takes over once loaded", () => {
    const { container } = render(
      <Avatar>
        <AvatarImage src="/ada.png" alt="Ada Lovelace" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    )
    const img = container.querySelector("img")!
    // jsdom never fetches: the image stays loading until an event says otherwise.
    expect(img).toHaveAttribute("data-loading")
    expect(img).toHaveAttribute("aria-hidden", "true")

    act(() => {
      fireEvent.error(img)
    })
    expect(img).toHaveAttribute("data-error")
    expect(img).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByText("AL")).toBeInTheDocument()

    act(() => {
      fireEvent.load(img)
    })
    expect(img).not.toHaveAttribute("data-error")
    expect(img).not.toHaveAttribute("aria-hidden")
    expect(screen.queryByText("AL")).toBeNull()
    expect(img).toHaveAttribute("data-loaded")
  })

  it("waits 600ms only while a photo is loading", () => {
    const { container } = render(
      <Avatar>
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    )
    const fallback = container.querySelector("[data-slot=avatar-fallback]")!
    expect(fallback).toHaveClass(
      "group-has-[>[data-slot=avatar-image]:not([data-loaded]):not([data-error])]/avatar:starting:invisible",
      "delay-600",
    )
  })
})

describe("AvatarBadge", () => {
  it("reads its label when the avatar has no name", () => {
    render(
      <Avatar>
        <AvatarFallback>AL</AvatarFallback>
        <AvatarBadge tone="success" label="Online" />
      </Avatar>,
    )
    const label = screen.getByText("Online")
    expect(label).toHaveClass("sr-only")
    expect(label.closest("[data-slot=avatar-badge]")).toHaveClass("bg-success")
  })

  it("joins the avatar's name when there is one", () => {
    render(
      <Avatar name="Grace Hopper">
        <AvatarFallback />
        <AvatarBadge tone="warning" label="Away" />
      </Avatar>,
    )
    expect(screen.getByRole("img", { name: "Grace Hopper (Away)" })).toBeInTheDocument()
    expect(screen.queryByText("Away")).toBeNull()
  })

  it("puts the name and the status in the server HTML, before any script runs", () => {
    const html = renderToString(
      <Avatar name="Grace Hopper">
        <AvatarFallback />
        <AvatarBadge tone="warning" label="Away" />
      </Avatar>,
    )
    const doc = new DOMParser().parseFromString(html, "text/html")
    const root = doc.querySelector("[data-slot=avatar]")!
    // jest-dom's matchers reject nodes from a parsed document, so plain checks here.
    const [nameId, statusId] = root.getAttribute("aria-labelledby")!.split(" ")
    expect(root.getAttribute("role")).toBe("img")
    expect(doc.getElementById(nameId)?.textContent).toBe("Grace Hopper")
    expect(doc.getElementById(statusId)?.textContent).toBe("(Away)")
  })

  it("lets an aria-label passed in win over the name", () => {
    render(
      <Avatar name="Grace Hopper" aria-label="Your profile">
        <AvatarFallback />
      </Avatar>,
    )
    const root = document.querySelector("[data-slot=avatar]")!
    expect(root).toHaveAttribute("aria-label", "Your profile")
    expect(root).not.toHaveAttribute("aria-labelledby")
  })

  it("sits at the end side and is cut out by the surface ring", () => {
    const { container } = render(
      <Avatar>
        <AvatarBadge label="Online" />
      </Avatar>,
    )
    const badge = container.querySelector("[data-slot=avatar-badge]")!
    expect(badge).toHaveClass("end-0", "bottom-0", "ring-2", "ring-[var(--avatar-cutout,var(--color-background))]")
    expect(badge).toHaveAttribute("data-position", "bottom")
    expect(badge).not.toHaveClass("right-0")
  })

  it("moves to the top corner for a notification", () => {
    const { container } = render(
      <Avatar name="Ada Lovelace">
        <AvatarFallback />
        <AvatarBadge tone="destructive" position="top" label="3 unread" />
      </Avatar>,
    )
    const badge = container.querySelector("[data-slot=avatar-badge]")!
    expect(badge).toHaveAttribute("data-position", "top")
    expect(badge).toHaveClass("top-0", "end-0")
    expect(badge).not.toHaveClass("bottom-0")
    expect(screen.getByRole("img", { name: "Ada Lovelace (3 unread)" })).toBeInTheDocument()
  })

  it("warns in development when the status has no words", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Avatar>
        <AvatarBadge className="bg-green-600" />
      </Avatar>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("AvatarBadge"))
  })

  it("does not count an aria-label as a label: ARIA prohibits it on this span", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Avatar>
        <AvatarBadge aria-label="Online" />
      </Avatar>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("AvatarBadge"))
  })
})

describe("AvatarImage warnings", () => {
  it("warns when nothing names the avatar", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Avatar>
        <AvatarImage src="/ada.png" />
      </Avatar>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("AvatarImage"))
  })

  it("stays quiet on a decorative avatar, whose name is printed beside it", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Avatar aria-hidden="true">
        <AvatarImage src="/ada.png" />
      </Avatar>,
    )
    expect(warn).not.toHaveBeenCalled()
  })

  it("stays quiet with a name, or with an alt (even an empty one)", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <>
        <Avatar name="Ada Lovelace">
          <AvatarImage src="/ada.png" />
        </Avatar>
        <Avatar aria-hidden="true">
          <AvatarImage src="/ada.png" alt="" />
        </Avatar>
      </>,
    )
    expect(warn).not.toHaveBeenCalled()
  })
})

describe("AvatarGroup", () => {
  it("cuts each avatar out with its own ring, so a link around it changes nothing", () => {
    const { container } = render(
      <AvatarGroup aria-label="Team">
        <a href="/ada">
          <Avatar size="lg" name="Ada Lovelace">
            <AvatarFallback />
          </Avatar>
        </a>
      </AvatarGroup>,
    )
    expect(avatar(container)).toHaveClass(
      "in-data-[slot=avatar-group]:ring-2",
      "in-data-[slot=avatar-group]:ring-[var(--avatar-cutout,var(--color-background))]",
    )
    // Overlap reads the size of any avatar inside, not only a direct child.
    expect(container.querySelector("[data-slot=avatar-group]")).toHaveClass("has-[[data-size=lg]]:-space-x-2")
  })

  it("is a group, and the count reads its label instead of +3", () => {
    render(
      <AvatarGroup aria-label="Shared with">
        <Avatar name="Ada Lovelace">
          <AvatarFallback />
        </Avatar>
        <Avatar name="Grace Hopper">
          <AvatarFallback />
        </Avatar>
        <AvatarGroupCount label="3 more people">+3</AvatarGroupCount>
      </AvatarGroup>,
    )
    expect(screen.getByRole("group", { name: "Shared with" })).toBeInTheDocument()
    expect(screen.getByText("+3")).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByText("3 more people")).toHaveClass("sr-only")
  })
})

describe("Avatar accessibility", () => {
  it("has no axe violations across the parts", async () => {
    const { container } = render(
      <div>
        <Avatar name="Ada Lovelace">
          <AvatarImage src="/ada.png" />
          <AvatarFallback />
          <AvatarBadge tone="success" label="Online" />
        </Avatar>
        <Avatar>
          <AvatarFallback>CN</AvatarFallback>
          <AvatarBadge tone="neutral" label="Offline" />
        </Avatar>
        <AvatarGroup aria-label="Shared with">
          <Avatar name="Grace Hopper">
            <AvatarFallback />
          </Avatar>
          <AvatarGroupCount label="3 more people">+3</AvatarGroupCount>
        </AvatarGroup>
      </div>,
    )
    await expectNoA11yViolations(container)
  })

  it.each([
    ["fallback", AvatarFallbackExample],
    ["group", AvatarGroupExample],
    ["list", AvatarListExample],
    ["notification", AvatarNotificationExample],
    ["photo", AvatarPhotoExample],
    ["sizes", AvatarSizesExample],
    ["status", AvatarStatusExample],
  ])("has no axe violations in the %s example, while the photos load and once they fail", async (_name, Example) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
    for (const img of container.querySelectorAll("img")) fireEvent.error(img)
    await expectNoA11yViolations(container)
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("YolkUI"), expect.anything())
    warn.mockRestore()
  })
})
