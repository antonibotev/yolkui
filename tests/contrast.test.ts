import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

// Colour contrast of the token pairs, read straight from globals.css and Tailwind's
// palette. axe cannot check contrast in jsdom (no layout, no colour computation), so
// this is what keeps every pair at WCAG AA when a token changes.

const root = join(__dirname, "..")
const globals = readFileSync(join(root, "app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
const palette = readFileSync(join(root, "node_modules/tailwindcss/theme.css"), "utf8")

/** The declarations of the block whose selector starts a line with `selector`. */
function block(selector: string) {
  const start = globals.indexOf("\n" + selector)
  if (start < 0) throw new Error(`No ${selector} block in globals.css`)
  const body = globals.slice(globals.indexOf("{", start) + 1, globals.indexOf("\n}", start))
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]))
}

const paletteTokens = Object.fromEntries(
  [...palette.matchAll(/(--color-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
)
const light = block(":root,")
const dark = block(".dark,")
// Dark only overrides; everything else falls through from :root.
const themes = { light, dark: { ...light, ...dark } }

describe("a dark section on a light page", () => {
  // A token that reads another token is resolved where it is declared, so one declared
  // only for light keeps the light color inside a dark section.
  it("declares again every token that reads another token", () => {
    const reads = Object.keys(light).filter((name) => /var\(--(?!color-)/.test(light[name]))
    expect(reads.filter((name) => !(name in dark) && !/^--(radius|font|text|leading)/.test(name))).toEqual([])
  })
})

type Lab = [number, number, number]

function oklabToLinear([L, a, b]: Lab) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => Math.min(1, Math.max(0, v)))
}

function linearToOklab([r, g, b]: number[]): Lab {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** A token's colour as OKLab, or null when it is translucent or not a plain colour. */
function resolve(value: string, theme: Record<string, string>): Lab | null {
  value = value.trim()
  const ref = value.match(/^var\((--[\w-]+)\)$/)
  if (ref) {
    const next = theme[ref[1]] ?? paletteTokens[ref[1]]
    return next ? resolve(next, theme) : null
  }
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((d) => d + d) : hex[1].match(/../g)!
    return linearToOklab(
      digits.map((d) => {
        const c = parseInt(d, 16) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      }),
    )
  }
  const oklch = value.match(/^oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)$/)
  if (oklch) {
    const [L, C, H] = [Number(oklch[1]) / 100, Number(oklch[2]), (Number(oklch[3]) * Math.PI) / 180]
    return [L, C * Math.cos(H), C * Math.sin(H)]
  }
  const mix = value.match(/^color-mix\(in oklab,\s*(var\([^)]+\))(?:\s+([\d.]+)%)?,\s*(var\([^)]+\))(?:\s+([\d.]+)%)?\)$/)
  if (mix) {
    const [a, b] = [resolve(mix[1], theme), resolve(mix[3], theme)]
    if (!a || !b) return null
    const p = mix[2] ? Number(mix[2]) / 100 : mix[4] ? 1 - Number(mix[4]) / 100 : 0.5
    return [0, 1, 2].map((i) => a[i] * p + b[i] * (1 - p)) as Lab
  }
  return null
}

function ratio(a: Lab, b: Lab) {
  const lum = (c: Lab) => {
    const [r, g, bl] = oklabToLinear(c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// Every --x / --x-foreground pair is text on a fill, and so is --x-hover with
// --x-foreground. Muted text is read on the page, cards and muted fills too.
const pairs = [
  ...Object.keys(light)
    .filter((name) => name.endsWith("-foreground") && light[name.replace(/-foreground$/, "")])
    .map((name) => [name.replace(/-foreground$/, ""), name] as const),
  // A hover fill carries the same text as its rest fill.
  ...Object.keys(light)
    .filter((name) => name.endsWith("-hover") && light[name.replace(/-hover$/, "-foreground")])
    .map((name) => [name, name.replace(/-hover$/, "-foreground")] as const),
  ["--background", "--muted-foreground"] as const,
  ["--card", "--muted-foreground"] as const,
  ["--muted", "--muted-foreground"] as const,
  ["--secondary", "--muted-foreground"] as const,
  // Sidebar: a group's label and a row's second line on the panel and on a lit row.
  ["--sidebar", "--muted-foreground"] as const,
  ["--sidebar-accent", "--muted-foreground"] as const,
]

/** `color-mix(in oklab, a, b p%)`: b at p, a at the rest. */
function mix(a: Lab, b: Lab, p: number): Lab {
  return [0, 1, 2].map((i) => a[i] * (1 - p) + b[i] * p) as Lab
}

/** `fg` at `alpha` painted over `bg`, blended in gamma-encoded sRGB as browsers do. */
function over(fg: Lab, alpha: number, bg: Lab): Lab {
  const encode = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)
  const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  const [f, b] = [oklabToLinear(fg).map(encode), oklabToLinear(bg).map(encode)]
  return linearToOklab(f.map((v, i) => decode(v * alpha + b[i] * (1 - alpha))))
}

// Badge states that are not tokens of their own. Tone → its subtle pair; neutral
// uses secondary. Outline has no fill: its text is read on the page and on cards.
const tones = ["--secondary", "--brand-subtle", "--accent-subtle", "--success-subtle", "--info-subtle", "--warning-subtle", "--destructive-subtle"]

describe("badge contrast", () => {
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)!
    for (const tone of tones) {
      const text = get(`${tone}-foreground`)
      it(`${themeName}: ${tone} hover (10% toward its text) keeps 4.5:1`, () => {
        expect(ratio(mix(get(tone), text, 0.1), text)).toBeGreaterThanOrEqual(4.5)
      })
      for (const surface of ["--background", "--card"]) {
        it(`${themeName}: outline ${tone}-foreground on ${surface}, at rest and hovered (8%), keeps 4.5:1`, () => {
          expect(ratio(get(surface), text)).toBeGreaterThanOrEqual(4.5)
          expect(ratio(over(text, 0.08, get(surface)), text)).toBeGreaterThanOrEqual(4.5)
        })
      }
    }
  }
})

describe("token contrast", () => {
  it("reads both theme blocks", () => {
    expect(light["--background"]).toBe("var(--color-white)")
    expect(dark["--background"]).toBe("var(--color-gray-950)")
  })

  for (const [themeName, theme] of Object.entries(themes)) {
    for (const [fill, text] of pairs) {
      it(`${themeName}: ${text} on ${fill} is at least 4.5:1`, () => {
        const [bg, fg] = [resolve(theme[fill], theme), resolve(theme[text], theme)]
        expect(bg, `${fill} resolves to an opaque colour`).not.toBeNull()
        expect(fg, `${text} resolves to an opaque colour`).not.toBeNull()
        expect(ratio(bg!, fg!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// Alert: the whole alert takes the tone's subtle pair (checked with every other
// pair above). What is checked here is what sits on it besides its own text: a
// ghost Button's label (--foreground) at rest and on its hover and press fills
// (the tone's text colour at 10% and 16% over the tint), the × on its hover fill, and
// the neutral alert, the muted fill.
describe("alert contrast", () => {
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)!
    for (const tone of ["--success", "--info", "--warning", "--destructive"]) {
      const fill = get(`${tone}-subtle`)
      const text = get(`${tone}-subtle-foreground`)
      it(`${themeName}: a ghost button's label on ${tone}-subtle keeps 4.5:1, hovered and pressed too`, () => {
        const label = get("--foreground")
        expect(ratio(fill, label)).toBeGreaterThanOrEqual(4.5)
        // At rest the ghost label is faded: 75% on light, 85% on dark.
        expect(ratio(fill, over(label, themeName === "light" ? 0.75 : 0.85, fill))).toBeGreaterThanOrEqual(4.5)
        expect(ratio(over(text, 0.1, fill), label)).toBeGreaterThanOrEqual(4.5)
        expect(ratio(over(text, 0.16, fill), label)).toBeGreaterThanOrEqual(4.5)
      })
      it(`${themeName}: the close icon on ${tone}-subtle keeps 3:1 on its hover and press fills`, () => {
        expect(ratio(over(text, 0.1, fill), text)).toBeGreaterThanOrEqual(3)
        expect(ratio(over(text, 0.16, fill), text)).toBeGreaterThanOrEqual(3)
      })
    }
    // The alert re-points --secondary to its own text colour at 14% over the tint
    // (20% hovered, 26% pressed), so a secondary Button is a darker step of the
    // same colour. Its label stays --secondary-foreground, faded at rest (75%
    // light, 85% dark): the tone's own text there dropped to 3.5:1.
    for (const [tone, tintName] of [
      ["--success-subtle", "--success-subtle-foreground"],
      ["--info-subtle", "--info-subtle-foreground"],
      ["--warning-subtle", "--warning-subtle-foreground"],
      ["--destructive-subtle", "--destructive-subtle-foreground"],
      ["--muted", "--foreground"],
    ]) {
      it(`${themeName}: a secondary button on ${tone} keeps 4.5:1 at rest, hovered and pressed`, () => {
        const [fill, tint, label] = [get(tone), get(tintName), get("--secondary-foreground")]
        const rest = over(tint, 0.14, fill)
        expect(ratio(rest, over(label, themeName === "light" ? 0.75 : 0.85, rest))).toBeGreaterThanOrEqual(4.5)
        expect(ratio(over(tint, 0.2, fill), label)).toBeGreaterThanOrEqual(4.5)
        expect(ratio(over(tint, 0.26, fill), label)).toBeGreaterThanOrEqual(4.5)
      })
    }
    // Plain: a card with its icon, title and description in the tone's subtle
    // text; the neutral tone is the card's own pair.
    for (const tone of ["--success", "--info", "--warning", "--destructive"]) {
      it(`${themeName}: the plain alert's ${tone} text on --card keeps 4.5:1`, () => {
        expect(ratio(get("--card"), get(`${tone}-subtle-foreground`))).toBeGreaterThanOrEqual(4.5)
      })
    }
    it(`${themeName}: the plain neutral alert's title and description on --card keep 4.5:1`, () => {
      expect(ratio(get("--card"), get("--card-foreground"))).toBeGreaterThanOrEqual(4.5)
      expect(ratio(get("--card"), get("--muted-foreground"))).toBeGreaterThanOrEqual(4.5)
    })
    it(`${themeName}: the neutral alert's title and description on --muted keep 4.5:1`, () => {
      expect(ratio(get("--muted"), get("--foreground"))).toBeGreaterThanOrEqual(4.5)
      expect(ratio(get("--muted"), get("--muted-foreground"))).toBeGreaterThanOrEqual(4.5)
    })
  }
})

// Toast: the status icon sits on the popover surface in the tone's subtle text
// colour, as Badge's outline. An icon needs 3:1 (WCAG 1.4.11). The fill tokens are
// not used for it: light --warning (orange-500) misses 3:1 on white.
describe("toast icon contrast", () => {
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)!
    for (const tone of ["--success", "--info", "--warning", "--destructive"]) {
      it(`${themeName}: ${tone}-subtle-foreground on --popover is at least 3:1`, () => {
        expect(ratio(get("--popover"), get(`${tone}-subtle-foreground`))).toBeGreaterThanOrEqual(3)
      })
    }
    it(`${themeName}: title and description on --popover keep 4.5:1`, () => {
      expect(ratio(get("--popover"), get("--popover-foreground"))).toBeGreaterThanOrEqual(4.5)
      expect(ratio(get("--popover"), get("--muted-foreground"))).toBeGreaterThanOrEqual(4.5)
    })
  }
  it("light --warning as a line on the popover is under 3:1, which is why the fills are not used", () => {
    expect(ratio(resolve(light["--popover"], light)!, resolve(light["--warning"], light)!)).toBeLessThan(3)
  })
})

// CardFooter is --muted at 50% over the card, and carries muted text and buttons.
describe("card footer contrast", () => {
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)!
    it(`${themeName}: --muted-foreground and --foreground on the footer (--muted 50% over --card) keep 4.5:1`, () => {
      const footer = over(get("--muted"), 0.5, get("--card"))
      expect(ratio(footer, get("--muted-foreground"))).toBeGreaterThanOrEqual(4.5)
      expect(ratio(footer, get("--foreground"))).toBeGreaterThanOrEqual(4.5)
    })
  }
})

// Tabs and SegmentedControl: an item at rest is --secondary-foreground faded (the
// alpha is read from each component's classes, so a change there is caught too) on
// --segment-track; the selected item is --soft-foreground on --segment-indicator.
describe("tabs and segmented control contrast", () => {
  for (const file of ["components/ui/tabs.tsx", "components/ui/segmented-control.tsx"]) {
    const source = readFileSync(join(root, file), "utf8")
    const fade = source.match(/"text-secondary-foreground\/(\d+) dark:text-secondary-foreground\/(\d+)"/)
    it(`${file} sets the resting text as secondary-foreground/<light> dark:/<dark>`, () => {
      expect(fade).not.toBeNull()
    })
    if (!fade) continue
    const alpha = { light: Number(fade[1]) / 100, dark: Number(fade[2]) / 100 }
    for (const [themeName, theme] of Object.entries(themes)) {
      const get = (name: string) => resolve(theme[name], theme)
      it(`${themeName}: ${file} resting text (${Math.round(alpha[themeName as "light" | "dark"] * 100)}%) on --segment-track keeps 4.5:1`, () => {
        const [track, text] = [get("--segment-track"), get("--secondary-foreground")]
        expect(track, "--segment-track resolves to an opaque colour").not.toBeNull()
        expect(ratio(over(text!, alpha[themeName as "light" | "dark"], track!), track!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    it(`${themeName}: --soft-foreground on --segment-indicator keeps 4.5:1`, () => {
      const indicator = get("--segment-indicator")
      expect(indicator, "--segment-indicator resolves to an opaque colour").not.toBeNull()
      expect(ratio(indicator!, get("--soft-foreground")!)).toBeGreaterThanOrEqual(4.5)
    })
  }
})

// Toggle: off is --muted-foreground on the page; on is --foreground on
// --secondary-active (default) or --secondary-hover (outline); hover --foreground on --accent;
// pressing an on toggle, --foreground on --toggle-active.
describe("toggle contrast", () => {
  const pairs: [string, string][] = [
    ["--muted-foreground", "--background"],
    ["--foreground", "--secondary-active"],
    ["--foreground", "--secondary-hover"],
    ["--foreground", "--accent"],
    ["--foreground", "--toggle-active"],
  ]
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    for (const [text, fill] of pairs) {
      it(`${themeName}: ${text} on ${fill} keeps 4.5:1`, () => {
        expect(get(fill), `${fill} resolves to an opaque colour`).not.toBeNull()
        expect(ratio(get(fill)!, get(text)!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// Rating: the empty star's outline (--input) and the filled star (--foreground) are
// graphics, 3:1 against the page and a card.
describe("rating contrast", () => {
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    for (const surface of ["--background", "--card"]) {
      for (const star of ["--input", "--foreground"]) {
        it(`${themeName}: ${star} on ${surface} keeps 3:1`, () => {
          expect(ratio(get(surface)!, get(star)!)).toBeGreaterThanOrEqual(3)
        })
      }
    }
  }
})

// Chart: the five series colours are graphics, so each keeps 3:1 (WCAG 1.4.11) against
// the page, a card and the tooltip's popover fill.
describe("chart contrast", () => {
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    for (const surface of ["--background", "--card", "--popover"]) {
      for (const index of [1, 2, 3, 4, 5]) {
        // Cyan, amber and green stay bright on a light page. A chart's text and tooltip
        // hold the same values, so these may be lower, but no lower than they are.
        const least = (themeName === "light" && { 2: 1.8, 3: 2.1, 4: 1.35 }[index]) || 3
        it(`${themeName}: --chart-${index} on ${surface} keeps ${least}:1`, () => {
          expect(ratio(get(surface)!, get(`--chart-${index}`)!)).toBeGreaterThanOrEqual(least)
        })
      }
    }
    it(`${themeName}: the tooltip's muted names on --popover keep 4.5:1`, () => {
      expect(ratio(get("--popover")!, get("--muted-foreground")!)).toBeGreaterThanOrEqual(4.5)
    })
  }
})

// Code Block: its text, its numbers and the syntax colours it hands to Shiki, on the
// card's fill; a line's text and its number on the highlighted, added and removed fills;
// the + and − on their own fills.
describe("code block contrast", () => {
  const pairs: [string, string][] = [
    ["--card-foreground", "--card"],
    ["--muted-foreground", "--card"],
    ["--destructive", "--card"],
    ["--info", "--card"],
    ["--success", "--card"],
    ["--card-foreground", "--muted"],
    ["--muted-foreground", "--muted"],
    ["--card-foreground", "--success-subtle"],
    ["--muted-foreground", "--success-subtle"],
    ["--success-subtle-foreground", "--success-subtle"],
    ["--card-foreground", "--destructive-subtle"],
    ["--muted-foreground", "--destructive-subtle"],
    ["--destructive-subtle-foreground", "--destructive-subtle"],
  ]
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    for (const [text, fill] of pairs) {
      it(`${themeName}: ${text} on ${fill} keeps 4.5:1`, () => {
        expect(get(fill), `${fill} resolves to an opaque colour`).not.toBeNull()
        expect(ratio(get(fill)!, get(text)!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// Code on a docs panel: the syntax colours are tokens used as text on --background,
// the preview and table panels' fill in both themes (the Code Block's own fill is
// --card, checked above). --warning and
// --accent-primary are left out: the first case shows why.
describe("docs code contrast", () => {
  const syntax = ["--foreground", "--muted-foreground", "--destructive", "--info", "--success"]
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    for (const text of syntax) {
      it(`${themeName}: ${text} as code on --background keeps 4.5:1`, () => {
        expect(ratio(get("--background")!, get(text)!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
  // The panels' dark fill (--docs-panel in components/docs/page-background.ts).
  it("dark: code colours and muted text keep 4.5:1 on the panel (gray-950/900)", () => {
    const get = (name: string) => resolve(themes.dark[name], themes.dark)!
    const panel = resolve("color-mix(in oklab, var(--color-gray-950), var(--color-gray-900))", themes.dark)
    expect(panel).not.toBeNull()
    for (const text of syntax) expect(ratio(panel!, get(text)), text).toBeGreaterThanOrEqual(4.5)
  })
  it("light --warning and dark --accent-primary as text on --background fall under 4.5:1", () => {
    const light = (name: string) => resolve(themes.light[name], themes.light)
    const dark = (name: string) => resolve(themes.dark[name], themes.dark)
    expect(ratio(light("--background")!, light("--warning")!)).toBeLessThan(4.5)
    expect(ratio(dark("--background")!, dark("--accent-primary")!)).toBeLessThan(4.5)
  })
})

// Toolbar: a ghost Button rests at --muted-foreground, as a Toggle off, on the
// page (ghost), on --outline-fill (outline; transparent on dark, so the page) and
// on --soft (soft). On a dark soft bar the bar re-points hover and on to
// --soft-hover and --soft-active (toolbar.tsx), where text is --foreground.
describe("toolbar contrast", () => {
  const pairs: [string, string][] = [
    ["--muted-foreground", "--soft"],
    ["--foreground", "--soft-hover"],
    ["--foreground", "--soft-active"],
  ]
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    for (const [text, fill] of pairs) {
      it(`${themeName}: ${text} on ${fill} keeps 4.5:1`, () => {
        expect(get(fill), `${fill} resolves to an opaque colour`).not.toBeNull()
        expect(ratio(get(fill)!, get(text)!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// NativeSelect: the placeholder (and the chevron) is --muted-foreground on every
// surface a select can wear, at rest, hovered and pressed: soft, outline (its hover
// --accent, press --outline-fill-active; at rest the page, covered above) and
// secondary. The value is --foreground (soft, outline) or --secondary-foreground.
describe("native select contrast", () => {
  const pairs: [string, string][] = [
    ["--muted-foreground", "--soft"],
    ["--muted-foreground", "--accent"],
    ["--muted-foreground", "--outline-fill-active"],
    ["--muted-foreground", "--secondary"],
    ["--muted-foreground", "--secondary-hover"],
    ["--muted-foreground", "--secondary-active"],
    ["--foreground", "--outline-fill-active"],
    ["--secondary-foreground", "--secondary-hover"],
    ["--secondary-foreground", "--secondary-active"],
  ]
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    for (const [text, fill] of pairs) {
      it(`${themeName}: ${text} on ${fill} keeps 4.5:1`, () => {
        expect(get(fill), `${fill} resolves to an opaque colour`).not.toBeNull()
        expect(ratio(get(fill)!, get(text)!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// Select's list: items on --popover, a group label (--muted-foreground) on it, and
// the highlighted item on --accent; on dark the list points --accent at --muted.
describe("select list contrast", () => {
  const pairs: [string, string][] = [
    ["--popover-foreground", "--popover"],
    ["--muted-foreground", "--popover"],
    ["--accent-foreground", "--accent"],
    ["--accent-foreground", "--muted"],
  ]
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    for (const [text, fill] of pairs) {
      it(`${themeName}: ${text} on ${fill} keeps 4.5:1`, () => {
        expect(get(fill), `${fill} resolves to an opaque colour`).not.toBeNull()
        expect(ratio(get(fill)!, get(text)!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// Dropdown Menu: a destructive item is --destructive text on --popover at rest and on
// the highlight when lit (--accent; on dark the menu points --accent at --muted). Icons
// and the shortcut text are --muted-foreground on the same fills.
describe("dropdown menu contrast", () => {
  const pairs: [string, string][] = [
    ["--destructive", "--popover"],
    ["--destructive", "--accent"],
    ["--destructive", "--muted"],
    ["--muted-foreground", "--muted"],
    ["--muted-foreground", "--accent"],
    ["--muted-foreground", "--popover"],
  ]
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    for (const [text, fill] of pairs) {
      it(`${themeName}: ${text} on ${fill} keeps 4.5:1`, () => {
        expect(get(fill), `${fill} resolves to an opaque colour`).not.toBeNull()
        expect(ratio(get(fill)!, get(text)!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// Navigation Menu: an item of the row is --foreground on the page and on --accent
// (hover, open, the current page); a link in the panel is a title on --popover with a
// --muted-foreground description, lit on --accent (on dark the panel points --accent
// at --muted).
describe("navigation menu contrast", () => {
  const pairs: [string, string][] = [
    ["--foreground", "--background"],
    ["--foreground", "--accent"],
    ["--popover-foreground", "--popover"],
    ["--popover-foreground", "--accent"],
    ["--popover-foreground", "--muted"],
    ["--muted-foreground", "--popover"],
    ["--muted-foreground", "--accent"],
    ["--muted-foreground", "--muted"],
  ]
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)
    for (const [text, fill] of pairs) {
      it(`${themeName}: ${text} on ${fill} keeps 4.5:1`, () => {
        expect(get(fill), `${fill} resolves to an opaque colour`).not.toBeNull()
        expect(ratio(get(fill)!, get(text)!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// Navigation Menu: an item at rest is --foreground faded, as the ghost Button (the
// alpha is read from the component's classes), on the page.
describe("navigation menu resting text contrast", () => {
  const source = readFileSync(join(root, "components/ui/navigation-menu.tsx"), "utf8")
  const fade = source.match(/"text-foreground\/(\d+) dark:text-foreground\/(\d+) /)
  it("sets the resting text as foreground/<light> dark:/<dark>", () => {
    expect(fade).not.toBeNull()
  })
  if (fade) {
    const alpha = { light: Number(fade[1]) / 100, dark: Number(fade[2]) / 100 }
    for (const [themeName, theme] of Object.entries(themes)) {
      const get = (name: string) => resolve(theme[name], theme)
      it(`${themeName}: resting text (${Math.round(alpha[themeName as "light" | "dark"] * 100)}%) on --background keeps 4.5:1`, () => {
        const [page, text] = [get("--background"), get("--foreground")]
        expect(ratio(over(text!, alpha[themeName as "light" | "dark"], page!), page!)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// Accordion: a heading at rest is --foreground faded, as Navigation Menu's (the alpha
// is read from the component's classes), on the page and on a card.
describe("accordion resting heading contrast", () => {
  const source = readFileSync(join(root, "components/ui/accordion.tsx"), "utf8")
  const fade = source.match(/"text-foreground\/(\d+) dark:text-foreground\/(\d+) /)
  it("sets the resting heading as foreground/<light> dark:/<dark>", () => {
    expect(fade).not.toBeNull()
  })
  if (fade) {
    const alpha = { light: Number(fade[1]) / 100, dark: Number(fade[2]) / 100 }
    for (const [themeName, theme] of Object.entries(themes)) {
      const get = (name: string) => resolve(theme[name], theme)
      for (const surface of ["--background", "--card", "--popover"]) {
        it(`${themeName}: resting heading (${Math.round(alpha[themeName as "light" | "dark"] * 100)}%) on ${surface} keeps 4.5:1`, () => {
          const [bg, text] = [get(surface), get("--foreground")]
          expect(ratio(over(text!, alpha[themeName as "light" | "dark"], bg!), bg!)).toBeGreaterThanOrEqual(4.5)
        })
      }
    }
  }
})

// Accordion: the chevron at rest is --muted-foreground faded, so the hover (full
// --foreground) shows. It tells open from closed, so it keeps 3:1 (WCAG 1.4.11).
describe("accordion resting chevron contrast", () => {
  const source = readFileSync(join(root, "components/ui/accordion.tsx"), "utf8")
  const fade = source.match(/ text-muted-foreground\/(\d+) dark:text-muted-foreground\/(\d+) /)
  it("sets the resting chevron as muted-foreground/<light> dark:/<dark>", () => {
    expect(fade).not.toBeNull()
  })
  if (fade) {
    const alpha = { light: Number(fade[1]) / 100, dark: Number(fade[2]) / 100 }
    for (const [themeName, theme] of Object.entries(themes)) {
      const get = (name: string) => resolve(theme[name], theme)
      for (const surface of ["--background", "--card", "--popover"]) {
        it(`${themeName}: resting chevron (${Math.round(alpha[themeName as "light" | "dark"] * 100)}%) on ${surface} keeps 3:1`, () => {
          const [bg, icon] = [get(surface), get("--muted-foreground")]
          expect(ratio(over(icon!, alpha[themeName as "light" | "dark"], bg!), bg!)).toBeGreaterThanOrEqual(3)
        })
      }
    }
  }
})

// Progress: the fill is the one thing that shows how far a task is, so it keeps
// 3:1 (WCAG 1.4.11) against the track it grows over and against the page and a
// card around it. The track itself is --muted, unchecked: the fill carries it.
// A destructive progress writes its label in --destructive-subtle-foreground.
describe("progress contrast", () => {
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)!
    // Accent and warning are mixed 30% toward their subtle text, as progress.tsx does.
    const fills: [string, () => Lab][] = [
      ["--primary", () => get("--primary")],
      ["accent (mixed)", () => mix(get("--accent-primary"), get("--accent-subtle-foreground"), 0.3)],
      ["--success", () => get("--success")],
      ["--info", () => get("--info")],
      ["warning (mixed)", () => mix(get("--warning"), get("--warning-subtle-foreground"), 0.3)],
      ["--destructive", () => get("--destructive")],
    ]
    for (const [name, fill] of fills) {
      for (const surface of ["--muted", "--background", "--card"]) {
        it(`${themeName}: the ${name} fill keeps 3:1 on ${surface}`, () => {
          expect(ratio(fill(), get(surface))).toBeGreaterThanOrEqual(3)
        })
      }
    }
    for (const surface of ["--background", "--card"]) {
      it(`${themeName}: a failed bar's label keeps 4.5:1 on ${surface}`, () => {
        expect(ratio(get("--destructive-subtle-foreground"), get(surface))).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// Slider: the fill shows the chosen amount, so it keeps 3:1 (WCAG 1.4.11) on the
// --muted track and around it, as Progress's; the bubble is the Tooltip's pair and
// the marks' numbers are muted text on the page and a card, both at 4.5:1. The
// knob (the Switch's thumb) is told apart by its ring and lift, the accepted gap
// shared with Switch.
describe("slider contrast", () => {
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)!
    for (const surface of ["--muted", "--background", "--card"]) {
      it(`${themeName}: the --primary fill keeps 3:1 on ${surface}`, () => {
        expect(ratio(get("--primary"), get(surface))).toBeGreaterThanOrEqual(3)
      })
    }
    it(`${themeName}: the bubble's number keeps 4.5:1 (--background on --foreground)`, () => {
      expect(ratio(get("--background"), get("--foreground"))).toBeGreaterThanOrEqual(4.5)
    })
    for (const surface of ["--background", "--card"]) {
      it(`${themeName}: a mark's number keeps 4.5:1 on ${surface}`, () => {
        expect(ratio(get("--muted-foreground"), get(surface))).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// Calendar: a day's digit keeps 4.5:1 on every fill it can sit on: the page or a
// card (no fill of its own), today and the range band (--accent, --muted in a dark
// popover) and the picked day (--primary). The weekday letters and the days of the
// months around are muted text on the page and a card. Today and the band are told
// apart from the page by their fill alone (~1.1:1), the accepted gap shared with
// hover; the date's name carries "Today" for a screen reader.
describe("calendar contrast", () => {
  for (const [themeName, theme] of Object.entries(themes)) {
    const get = (name: string) => resolve(theme[name], theme)!
    for (const surface of ["--background", "--card"]) {
      it(`${themeName}: a day keeps 4.5:1 on ${surface}`, () => {
        expect(ratio(get("--foreground"), get(surface))).toBeGreaterThanOrEqual(4.5)
      })
      it(`${themeName}: weekdays and outside days keep 4.5:1 on ${surface}`, () => {
        expect(ratio(get("--muted-foreground"), get(surface))).toBeGreaterThanOrEqual(4.5)
      })
    }
    for (const fill of ["--accent", "--accent-active", "--muted"]) {
      it(`${themeName}: today and the range keep 4.5:1 on ${fill}`, () => {
        expect(ratio(get("--accent-foreground"), get(fill))).toBeGreaterThanOrEqual(4.5)
      })
    }
    for (const fill of ["--primary", "--primary-hover", "--primary-active"]) {
      it(`${themeName}: the picked day keeps 4.5:1 on ${fill}`, () => {
        expect(ratio(get("--primary-foreground"), get(fill))).toBeGreaterThanOrEqual(4.5)
      })
    }
    it(`${themeName}: the picked day keeps 3:1 against the range band`, () => {
      expect(ratio(get("--primary"), get("--accent"))).toBeGreaterThanOrEqual(3)
    })
  }
})

// Docs search: a match in a result's title sits on --info-subtle in light and on
// --info at 15% in dark (components/docs/docs-search.tsx), over the popover or the
// highlighted row (--accent in light, --muted in dark). The title keeps its colour,
// --popover-foreground or --muted-foreground (a section's page name).
describe("docs search match contrast", () => {
  const texts = ["--popover-foreground", "--muted-foreground"]
  it("light: title text on --info-subtle keeps 4.5:1", () => {
    const get = (name: string) => resolve(themes.light[name], themes.light)!
    for (const text of texts) expect(ratio(get("--info-subtle"), get(text)), text).toBeGreaterThanOrEqual(4.5)
  })
  it("dark: title text on --info at 15% keeps 4.5:1 over the popover and a highlighted row", () => {
    const get = (name: string) => resolve(themes.dark[name], themes.dark)!
    for (const row of ["--popover", "--muted"]) {
      const fill = over(get("--info"), 0.15, get(row))
      for (const text of texts) expect(ratio(fill, get(text)), `${text} on ${row}`).toBeGreaterThanOrEqual(4.5)
    }
  })
  it("dark: --info at 25% would put muted text under 4.5:1 on a highlighted row", () => {
    const get = (name: string) => resolve(themes.dark[name], themes.dark)!
    expect(ratio(over(get("--info"), 0.25, get("--muted")), get("--muted-foreground"))).toBeLessThan(4.5)
  })
})

// Date Input: the focused part wears --info-subtle in light and --info at the alpha its
// class names in dark, over the field's --soft. Its digits and its placeholder letters
// both stay readable there.
describe("date input focused part contrast", () => {
  const source = readFileSync("components/ui/date-input.tsx", "utf8")
  const texts = ["--foreground", "--muted-foreground"]
  it("light: digits and placeholder letters on --info-subtle keep 4.5:1", () => {
    expect(source).toContain("not-read-only:focus:bg-info-subtle")
    const get = (name: string) => resolve(themes.light[name], themes.light)!
    for (const text of texts) expect(ratio(get("--info-subtle"), get(text)), text).toBeGreaterThanOrEqual(4.5)
  })
  it("dark: digits and placeholder letters on the --info tint over --soft keep 4.5:1", () => {
    const alpha = Number(/dark:not-read-only:focus:bg-info\/(\d+)/.exec(source)![1]) / 100
    const get = (name: string) => resolve(themes.dark[name], themes.dark)!
    const fill = over(get("--info"), alpha, get("--soft"))
    for (const text of texts) expect(ratio(fill, get(text)), `${text} at ${alpha}`).toBeGreaterThanOrEqual(4.5)
  })
})

// Kbd: muted text on a cap that is --foreground at the alpha its class names, over
// the surface it sits on. In a Tooltip the cap is --background at its alpha over the
// tooltip's --foreground fill, with --background text.
describe("kbd contrast", () => {
  const source = readFileSync("components/ui/kbd.tsx", "utf8")
  const alpha = (pattern: RegExp) => Number(pattern.exec(source)![1]) / 100
  const fills = { light: alpha(/"bg-foreground\/(\d+)/), dark: alpha(/dark:bg-foreground\/(\d+)/) }
  const surfaces = ["--background", "--card", "--muted", "--popover", "--secondary"]

  it.each(["light", "dark"] as const)("%s: muted text on the cap keeps 4.5:1 on every surface", (name) => {
    const theme = themes[name]
    const get = (token: string) => resolve(theme[token], theme)!
    for (const surface of surfaces) {
      const cap = over(get("--foreground"), fills[name], get(surface))
      expect(ratio(cap, get("--muted-foreground")), `on ${surface}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it.each(["light", "dark"] as const)("%s: the cap in a tooltip keeps 4.5:1", (name) => {
    const theme = themes[name]
    const get = (token: string) => resolve(theme[token], theme)!
    const cap = over(get("--background"), alpha(/in-data-\[slot=tooltip-content\]:bg-background\/(\d+)/), get("--foreground"))
    expect(ratio(cap, get("--background"))).toBeGreaterThanOrEqual(4.5)
  })
})
