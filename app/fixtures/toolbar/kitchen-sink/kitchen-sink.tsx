"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Link, Strikethrough, Underline } from "lucide-react"

import DropdownMenuToolbar from "@/components/examples/dropdown-menu-toolbar"
import ToolbarDemo from "@/components/examples/toolbar-demo"
import ToolbarDisabled from "@/components/examples/toolbar-disabled"
import ToolbarVariants from "@/components/examples/toolbar-variants"
import ToolbarVertical from "@/components/examples/toolbar-vertical"
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarLink,
  ToolbarSeparator,
  ToolbarToggle,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/ui/toolbar"

function Row({ label, size }: { label: string; size?: "xs" | "sm" | "default" | "lg" }) {
  return (
    <Toolbar size={size} variant="outline" aria-label={label}>
      <ToolbarToggle aria-label={`${label} bold`}>
        <Bold />
      </ToolbarToggle>
      <ToolbarSeparator />
      <ToolbarButton size="icon" aria-label={`${label} link`}>
        <Link />
      </ToolbarButton>
      <ToolbarButton>Comment</ToolbarButton>
    </Toolbar>
  )
}

/** A row too long for its box: it scrolls, never wraps. */
function Long({ label }: { label: string }) {
  return (
    <Toolbar aria-label={label} variant="outline">
      {[Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, AlignRight, Link].map((Icon, i) => (
        <ToolbarToggle key={i} aria-label={`${label} ${i + 1}`}>
          <Icon />
        </ToolbarToggle>
      ))}
      <ToolbarButton>{`${label} last`}</ToolbarButton>
    </Toolbar>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function ToolbarKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ToolbarDemo key="demo" />],
    ["variants", <ToolbarVariants key="variants" />],
    ["vertical", <ToolbarVertical key="vertical" />],
    ["disabled", <ToolbarDisabled key="disabled" />],
    ["menu", <DropdownMenuToolbar key="menu" />],
    [
      "sizes",
      <div key="sizes" className="flex flex-col items-start gap-4">
        {(["xs", "sm", "default", "lg"] as const).map((size) => (
          <Row key={size} label={`Size ${size}`} size={size} />
        ))}
      </div>,
    ],
    [
      "links and groups",
      <Toolbar key="links" aria-label="Document">
        <ToolbarGroup aria-label="History">
          <ToolbarButton>Undo</ToolbarButton>
          <ToolbarButton>Redo</ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarLink href="#help">Help</ToolbarLink>
      </Toolbar>,
    ],
    [
      "disabled first",
      <Toolbar key="disabled-first" aria-label="Locked first">
        <ToolbarToggle aria-label="Locked bold" disabled>
          <Bold />
        </ToolbarToggle>
        <ToolbarToggle aria-label="Open italic">
          <Italic />
        </ToolbarToggle>
      </Toolbar>,
    ],
    [
      "disabled toolbar",
      <Toolbar key="disabled-toolbar" aria-label="Read only" disabled variant="soft">
        <ToolbarToggleGroup aria-label="Read-only alignment" defaultValue={["ro-left"]}>
          <ToolbarToggleItem value="ro-left" aria-label="Read-only left">
            <AlignLeft />
          </ToolbarToggleItem>
          <ToolbarToggleItem value="ro-right" aria-label="Read-only right">
            <AlignRight />
          </ToolbarToggleItem>
        </ToolbarToggleGroup>
        <ToolbarButton>Read-only comment</ToolbarButton>
      </Toolbar>,
    ],
    [
      "overflow",
      <div key="overflow" className="w-56">
        <Long label="Narrow" />
      </div>,
    ],
    [
      "overflow vertical",
      <div key="overflow-vertical" className="h-40">
        <Toolbar orientation="vertical" variant="outline" size="sm" aria-label="Short rail" className="h-full">
          {[Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, AlignRight, Link].map((Icon, i) => (
            <ToolbarToggle key={i} aria-label={`Rail ${i + 1}`}>
              <Icon />
            </ToolbarToggle>
          ))}
        </Toolbar>
      </div>,
    ],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar" className="w-56">
          <Toolbar aria-label="التنسيق" variant="outline">
            {["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح"].map((letter) => (
              <ToolbarToggle key={letter} aria-label={letter}>
                {letter}
              </ToolbarToggle>
            ))}
          </Toolbar>
        </div>
      </DirectionProvider>,
    ],
  ]
  return (
    <div className="flex flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
