import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { bold, confirm, detectPackageManager, dim, green, installCommand, log, run, yellow } from "./io.js"
import { allDependencies, CliError, type Config, readPackageJson, targetPath } from "./project.js"

/**
 * `init --elyx`: sets a project up so Elyx (elyx.design) draws its components. Elyx
 * reads CSS as it is and runs no Tailwind, so the project builds its styles into
 * elyx/app.css, and a root component loads them and turns on dark mode.
 */

const ELYX_DIR = "elyx"
const BUILT_CSS = `${ELYX_DIR}/app.css`

// What Elyx 1.0.3 still draws apart from a browser: the same rules as YolkUI's own
// elyx/elyx.css.
const FIXES = `/* What Elyx 1.0.3 still draws apart from a browser. */

/* A field's text ran past its edge, over the icon beside it. */
input, textarea {
  overflow: hidden;
}

/* Elyx draws no clip, so the range input that Slider hides for screen readers
   showed as a second, blue slider. */
input[type="range"] {
  opacity: 0;
}

/* The opposite border of a rounded box with no border on one side went missing,
   so the last outline button in a Button Group lost its end edge. Here each joined
   outline button keeps both borders and overlaps its neighbor by one pixel, which
   draws the same single seam. Toggle Group joins its items the same way.
   Unlayered, so it wins over the utilities. */
[data-slot="button-group"][data-orientation="horizontal"] > [data-variant="outline"]:not(:first-child) {
  border-inline-start-width: 1px;
  margin-inline-start: -1px;
}
[data-slot="button-group"][data-orientation="vertical"] > [data-variant="outline"]:not(:first-child) {
  border-top-width: 1px;
  margin-top: -1px;
}
[data-slot="toggle-group"][data-spacing="0"][data-orientation="horizontal"] > [data-variant="outline"]:not(:first-child) {
  border-inline-start-width: 1px;
  margin-inline-start: -1px;
}
[data-slot="toggle-group"][data-spacing="0"][data-orientation="vertical"] > [data-variant="outline"]:not(:first-child) {
  border-top-width: 1px;
  margin-top: -1px;
}

/* A grid stretched an item that sets width: fit-content, so a Button Group in a
   grid filled the row. A browser keeps it at its own width. */
.w-fit {
  justify-self: start;
}

/* A flex row with wrap kept every item on one line, so Slider's track, a full row
   under the label and value in a browser, shrank to nothing beside them. A grid
   puts the label and value on the first row and the track under them. */
[data-slot="slider"][data-orientation="horizontal"] {
  display: grid;
  grid-template-columns: 1fr auto;
}
[data-slot="slider"][data-orientation="horizontal"] > :is([data-slot="slider-control"], [data-slot="slider-marks"]) {
  grid-column: 1 / -1;
}

/* A table cell's text sat in the middle of its cell whatever its text-align, short
   of end. As flex boxes the cells start their text, and text-end still ends it.
   Calendar's weekdays keep their centred names. */
[data-slot="table"] :is(th, td) {
  display: flex;
  align-items: center;
}
[data-slot="table"] :is(th, td).text-end {
  justify-content: flex-end;
}
[data-slot="table"] :is(th, td).text-center {
  justify-content: center;
}

/* Elyx ignores caption-side, so the caption sat above the table. */
[data-slot="table"]:has(> caption) {
  position: relative;
  margin-bottom: 2.25rem;
}
[data-slot="table"] > caption {
  position: absolute;
  top: 100%;
  left: 0;
}

/* A label too long for its Badge was cut at both ends, and Elyx draws no
   ellipsis. Started at the badge's start, it is cut at the end. A badge given a
   max width of its own (so not max-w-full) lays an ellipsis over the cut, in its
   own fill and with the end of its ring. Counts stay centred. */
[data-slot="badge"]:not(.min-w-5) {
  justify-content: flex-start;
}
[data-slot="badge"] > .truncate {
  display: block;
}
[data-slot="badge"]:not([class*="max-w-full"]) {
  position: relative;
}
[data-slot="badge"]:not([class*="max-w-full"])::after {
  content: "…";
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding-inline: 2px 8px;
  border-radius: 0 6px 6px 0;
  background: inherit;
  --edge: color-mix(in oklab, var(--tone-subtle-foreground) 7%, transparent);
  box-shadow: inset -1px 0 0 var(--edge), inset 0 1px 0 var(--edge), inset 0 -1px 0 var(--edge);
}

/* Tabs place their sliding indicator by measuring the selected tab, and Elyx
   measures nothing, so it came out wider than the tab. The selected tab wears the
   same surface itself. */
[data-slot="tabs-indicator"] {
  display: none;
}
[data-slot="tabs-list"]:not([data-variant="line"]) > [data-slot="tabs-trigger"][data-active] {
  background-color: var(--segment-indicator);
  box-shadow: 0 1px 3px 0 var(--soft-lift), inset 0 var(--soft-edge-offset) 0 0 var(--soft-edge), inset 0 0 0 1px var(--soft-ring);
}
[data-slot="tabs-list"][data-variant="line"] > [data-slot="tabs-trigger"][data-active] {
  box-shadow: inset 0 -1px 0 var(--foreground);
}

/* A Button Group separator before a field overlaps the field's first pixel and
   draws above it with z-index. Elyx paints in document order, so the field hid it
   (Number Field's line between minus and the value). Beside the field instead. */
[data-slot="button-group-separator"]:has(+ :is([data-slot="input"], [data-slot="input-group"])) {
  margin-inline-end: 0;
}

/* Calendar's months sit in a row from md up. In that row a month's w-full came out
   as no width, and the arrows fell onto the month's name. A month is seven days wide. */
[data-slot="calendar"] .md\\:flex-row > .w-full {
  width: calc(var(--cell-size) * 7);
}

/* Each Date Input part is an input laid over invisible copies of its widest text.
   Elyx placed the absolute input after the copies instead of over them, so every
   placeholder sat one part to the right. In the copies' grid cell, at no width of
   its own, the input covers them as in a browser. */
span.inline-grid > [data-slot="date-input-segment"] {
  position: static;
  grid-column: 1;
  grid-row: 1;
  width: 0;
  min-width: 100%;
}

/* A checkbox column asks for one pixel and grows to its box in a browser. Elyx kept
   the pixel, and the box fell onto the next column's text. */
[data-slot="table"] :is(th, td):has([data-slot="checkbox"]) {
  width: 1.5rem;
  min-width: 1.5rem;
}

/* Carousel's slides shrank to their content, side by side. A slide fills the
   carousel, as in a browser. */
[data-slot="carousel-item"].basis-full {
  min-width: 100%;
}

/* A field's focus outline starts on its edge, and Elyx painted the field over that
   inner pixel, so the outline came out half as thick. The field draws the pixel itself. */
:is([data-slot="input"], [data-slot="input-group"]):has(:focus-visible:not(button)),
[data-slot="textarea"]:focus-visible {
  box-shadow: inset 0 0 0 1px var(--ring);
}

/* An invalid field with an icon before its text kept the grey ring: inside :has()
   Elyx stopped looking at the icon. The input is the field's own child. The shadow is
   written out: read through --shadow-soft-invalid it keeps the page's red in a dark part. */
:is([data-slot="input"], [data-slot="input-group"]):has(> input[aria-invalid="true"]) {
  box-shadow: 0 1px 3px 0 var(--soft-lift), inset 0 var(--soft-edge-offset) 0 0 var(--soft-edge), inset 0 0 0 1px var(--destructive);
}

/* A Label after a disabled control kept its full strength. */
[data-disabled] ~ [data-slot="label"] {
  opacity: 0.6;
}

/* A range's fill starts at its first thumb. Elyx left it at the start of the track. */
[data-slot="slider"][data-orientation="horizontal"]:has([data-slot="slider-thumb"] ~ [data-slot="slider-thumb"]) [data-slot="slider-range"] {
  inset-inline-start: 0 !important;
  margin-inline-start: var(--start-position);
}

/* A mixed checkbox kept the check and hid the dash. */
[data-slot="checkbox"][data-indeterminate] svg:first-child {
  display: none;
}
[data-slot="checkbox"][data-indeterminate] svg:last-child {
  display: block;
}

/* A horizontal Radio Group wraps its legend onto a line of its own, and Elyx kept
   one line, so the legend was squeezed beside the choices. A grid gives it the first row. */
[data-slot="radio-group"][data-orientation="horizontal"]:has([data-slot="field-legend"]) {
  display: grid;
  grid-template-columns: repeat(4, auto);
  justify-content: start;
}
[data-slot="radio-group"][data-orientation="horizontal"] > [data-slot="field-legend"] {
  grid-column: 1 / -1;
}

/* Choices with a description kept the smaller gap of a plain list. */
:is([data-slot="radio-group"], [data-slot="checkbox-group"]):has([data-slot="field-description"]) {
  gap: 1rem;
}
`

// The same file as YolkUI's own elyx/measure.ts.
const MEASURE = String.raw`/**
 * Elyx has no layout while the code runs, so every element measures 100 by 20, and
 * Recharts drew each chart at that size. This hands a chart the size its classes ask
 * for (h-76, w-60, max-w-xl), and 448 pixels across, 16 by 9, when they ask for none.
 * Slider places its thumb by the size of its track, so the track gets its size too.
 * Every other element keeps the size Elyx gives it.
 */
const WIDTHS: Record<string, number> = { xs: 320, sm: 384, md: 448, lg: 512, xl: 576, "2xl": 672 }

/** The pixels a class such as h-76 or h-[300px] asks for, or 0. */
function pixels(classes: string[], side: "h" | "w") {
  for (const name of classes) {
    const match = /^([hw])-(?:(\d+)|\[(\d+)px\])$/.exec(name)
    if (match?.[1] === side) return match[2] ? Number(match[2]) * 4 : Number(match[3])
  }
  return 0
}

function chartSize(target: Element) {
  let width = 0
  let height = 0
  let square = false
  let above = 0
  for (let node: Element | null = target; node && !width; node = node.parentElement) {
    const classes = String(node.getAttribute("class") ?? "").split(/\s+/)
    const slot = node.getAttribute("data-slot") ?? ""
    square ||= classes.includes("aspect-square")
    if (!height) {
      height = pixels(classes, "h")
    }
    // The heading or the legend over the plot, and the space under it.
    if (slot === "chart") {
      const before = [...(node.parentElement?.children ?? [])].filter((child) => child !== node && child.localName === "div")
      if (before.length) above = 24 + (before.some((child) => String(child.innerHTML ?? "").includes("text-h3")) ? 48 : 16)
    }
    const max = classes.map((name) => /^max-w-(\w+)$/.exec(name)).find((match) => match && match[1] in WIDTHS)
    width = pixels(classes, "w") || (max ? WIDTHS[max[1]] : 0)
  }
  if (square) {
    const side = height || (target.closest?.('[data-slot="donut-chart"]') ? 176 : width || WIDTHS.md)
    return { width: side, height: side }
  }
  width ||= WIDTHS.md
  return { width, height: height ? height - above : Math.round((width * 9) / 16) }
}

/** The track's and the thumb's size, from the slider's classes. */
function sliderSize(target: Element) {
  const slot = target.getAttribute("data-slot")
  if (slot === "slider-thumb") return { width: 20, height: 20 }
  if (slot !== "slider-control") return null
  const size = { width: 0, height: 0 }
  for (let node: Element | null = target.parentElement; node; node = node.parentElement) {
    const classes = String(node.getAttribute("class") ?? "").split(/\s+/)
    const max = classes.map((name) => /^max-w-(\w+)$/.exec(name)).find((match) => match && match[1] in WIDTHS)
    size.width ||= pixels(classes, "w") || (max ? WIDTHS[max[1]] : 0)
    size.height ||= pixels(classes, "h")
  }
  return { width: size.width || WIDTHS.md, height: size.height || 160 }
}

let measuring = false
/**
 * The root passes its first element here. Elyx's element class can only be reached
 * from a drawn element, and refs run in order, so this is in place before a slider measures.
 */
export function measureFrom(element: Element | null) {
  if (!element || measuring) return
  measuring = true
  const elements = Object.getPrototypeOf(element)
  const getRect = elements.getBoundingClientRect
  elements.getBoundingClientRect = function (this: Element) {
    const size = sliderSize(this)
    return size ? { ...size, x: 0, y: 0, top: 0, left: 0, right: size.width, bottom: size.height } : getRect.call(this)
  }
}

// Recharts asks for an element's style right before it reads the size, and Elyx's own
// element class is out of reach, so the size goes on the chart's element at that point.
const getStyle = window.getComputedStyle
window.getComputedStyle = (element, pseudo) => {
  if (String(element.getAttribute("class") ?? "").includes("recharts-responsive-container")) {
    const size = chartSize(element)
    Object.defineProperty(element, "clientWidth", { configurable: true, value: size.width })
    Object.defineProperty(element, "clientHeight", { configurable: true, value: size.height })
  }
  return getStyle.call(window, element, pseudo)
}

// Recharts starts its animation from nothing, and a board shows that first frame.
// With reduced motion a chart draws finished at once.
const match = window.matchMedia
window.matchMedia = (query) => {
  const result = match.call(window, query)
  return query.includes("prefers-reduced-motion") ? ({ ...result, matches: !query.includes("no-preference"), media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } as unknown as MediaQueryList) : result
}
`

/** elyx/measure: the size Elyx draws a chart and a slider at. A JavaScript project gets it without the types. */
export function measure(tsx: boolean) {
  if (tsx) return MEASURE
  return MEASURE.replace(/: Record<string, number>|: string\[\]|: "h" \| "w"|: Element \| null|(?<=target): Element|this: Element| as unknown as MediaQueryList/g, "")
}

/** The fonts a Next app loads through next/font/google: its CSS variable and family. */
export function nextFonts(cwd: string): Record<string, string> {
  const fonts: Record<string, string> = {}
  for (const dir of ["app", "src/app"]) {
    const folder = path.join(cwd, dir)
    if (!existsSync(folder)) continue
    for (const file of readdirSync(folder).filter((name) => /^layout\.[jt]sx?$/.test(name))) {
      const source = readFileSync(path.join(folder, file), "utf8")
      if (!/from\s+["']next\/font\/google["']/.test(source)) continue
      for (const [, loader, options] of source.matchAll(/=\s*([A-Z]\w*)\(\s*\{([^}]*)\}\s*\)/g)) {
        const variable = options.match(/variable:\s*["'](--[\w-]+)["']/)?.[1]
        if (variable) fonts[variable] = loader.replace(/_/g, " ")
      }
    }
  }
  return fonts
}

/** elyx/elyx.css: the project's own stylesheet, its fonts by name, and the fixes for Elyx. */
export function elyxCss(cssFile: string, fonts: Record<string, string>) {
  const importPath = path.posix.relative(ELYX_DIR, cssFile.split(path.sep).join("/"))
  const names = Object.entries(fonts)
  const fontBlock = names.length
    ? `\n/* next/font names the fonts in the app. Elyx loads them as files: put each in
   elyx/fonts and start a design file with use "elyx/fonts/<file>". */
:root {
${names.map(([variable, family]) => `  ${variable}: "${family}";`).join("\n")}
}
`
    : ""
  return `/* The stylesheet Elyx draws the components with. Elyx runs no Tailwind, so
   npm run elyx:css builds this file into ${BUILT_CSS}. */
@import "${importPath}";
${fontBlock}
${FIXES}
`
}

/** The component Elyx wraps every render in. */
export function renderRoot(tsx: boolean) {
  const props = tsx ? `{ children, colorScheme }: { children: ReactNode; colorScheme: "light" | "dark" }` : `{ children, colorScheme }`
  return `${tsx ? 'import type { ReactNode } from "react"\n' : ""}import "./app.css"
import { measureFrom } from "./measure"

/** Elyx draws every component inside this: the built styles and the mode a board asks for. */
export function RenderRoot(${props}) {
  return (
    <div data-mode={colorScheme} className={colorScheme === "dark" ? "dark font-sans text-foreground" : "font-sans text-foreground"}>
      <span hidden ref={measureFrom} />
      {children}
    </div>
  )
}
`
}

/** elyx.json: the whole project, the built styles, fonts, and the components to list. */
export function elyxConfig(componentsDir: string) {
  const config = {
    files: { include: [".", BUILT_CSS] },
    fonts: { include: [`${ELYX_DIR}/fonts`] },
    code: { include: [componentsDir] },
  }
  return `${JSON.stringify(config, null, 2)}\n`
}

/** package.json with Elyx's root component and the script that builds the styles. */
export function withElyxPackage(text: string, rootFile: string) {
  const pkg = JSON.parse(text) as Record<string, unknown> & { scripts?: Record<string, string> }
  const indent = text.match(/^\{\n(\s+)"/)?.[1] ?? "  "
  pkg.scripts = { ...pkg.scripts, "elyx:css": `tailwindcss -i ${ELYX_DIR}/elyx.css -o ${BUILT_CSS}` }
  pkg.elyx = { ...(pkg.elyx as object | undefined), root: `./${ELYX_DIR}/${rootFile}#RenderRoot` }
  return `${JSON.stringify(pkg, null, indent)}\n`
}

async function writeNew(file: string, content: string, cwd: string, overwrite: boolean, yes: boolean) {
  const shown = path.relative(cwd, file)
  if (existsSync(file)) {
    if (readFileSync(file, "utf8") === content) return log(`${dim("unchanged")} ${shown}`)
    const replace = overwrite || (!yes && (await confirm(`${shown} already exists and differs. Overwrite it?`, false)))
    if (!replace) return log(`${yellow("kept")} ${shown} ${dim("(--overwrite replaces it)")}`)
    writeFileSync(file, content)
    return log(`${green("updated")} ${shown}`)
  }
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, content)
  log(`${green("created")} ${shown}`)
}

export async function setupElyx(
  options: { cwd: string; yes: boolean; overwrite: boolean; install: boolean },
  config: Config,
) {
  const { cwd } = options
  const pkgFile = path.join(cwd, "package.json")
  if (!existsSync(pkgFile)) throw new CliError("No package.json here. Run it in the project's folder.")

  log()
  log(bold("Elyx"))
  const rootFile = config.tsx ? "RenderRoot.tsx" : "RenderRoot.jsx"
  const componentsDir = path.relative(cwd, path.dirname(targetPath(cwd, "components/x.tsx", config))) || "."
  const fonts = nextFonts(cwd)

  await writeNew(path.join(cwd, ELYX_DIR, "elyx.css"), elyxCss(config.tailwind.css, fonts), cwd, options.overwrite, options.yes)
  await writeNew(path.join(cwd, ELYX_DIR, rootFile), renderRoot(config.tsx), cwd, options.overwrite, options.yes)
  await writeNew(path.join(cwd, ELYX_DIR, config.tsx ? "measure.ts" : "measure.js"), measure(config.tsx), cwd, options.overwrite, options.yes)
  mkdirSync(path.join(cwd, ELYX_DIR, "fonts"), { recursive: true })

  const elyxJson = path.join(cwd, "elyx.json")
  if (existsSync(elyxJson)) {
    const names = readFileSync(elyxJson, "utf8").includes(BUILT_CSS)
    log(names ? `${dim("unchanged")} elyx.json` : `${yellow("kept")} elyx.json ${dim(`(add "${BUILT_CSS}" to files.include)`)}`)
  }
  else await writeNew(elyxJson, elyxConfig(componentsDir), cwd, false, true)

  const pkgText = readFileSync(pkgFile, "utf8")
  const nextPkg = withElyxPackage(pkgText, rootFile)
  if (nextPkg !== pkgText) {
    writeFileSync(pkgFile, nextPkg)
    log(`${green("updated")} package.json ${dim("(elyx.root and the elyx:css script)")}`)
  } else log(`${dim("unchanged")} package.json`)

  const gitignore = path.join(cwd, ".gitignore")
  if (existsSync(gitignore)) {
    const text = readFileSync(gitignore, "utf8")
    if (!text.split("\n").includes(`/${BUILT_CSS}`)) {
      writeFileSync(gitignore, `${text.replace(/\n?$/, "\n")}\n# Elyx: built by npm run elyx:css\n/${BUILT_CSS}\n`)
      log(`${green("updated")} .gitignore`)
    }
  }

  // The Tailwind CLI at the version the project already has.
  const manager = detectPackageManager(cwd)
  const deps = allDependencies(readPackageJson(cwd))
  const installed = path.join(cwd, "node_modules", "tailwindcss", "package.json")
  const version = existsSync(installed) ? `^${(JSON.parse(readFileSync(installed, "utf8")) as { version: string }).version}` : "^4"
  const build = `${manager} run elyx:css`
  if (!deps["@tailwindcss/cli"]) {
    const [command, args] = installCommand(manager, [`@tailwindcss/cli@${version}`], true)
    if (!options.install) {
      log()
      log(`Install the Tailwind CLI, then build the styles: ${bold(`${command} ${args.join(" ")}`)} and ${bold(build)}`)
      return nextSteps(fonts)
    }
    log()
    log(`${dim("$")} ${command} ${args.join(" ")}`)
    try {
      await run(command, args, cwd)
    } catch {
      throw new CliError(`Installing failed. Run it yourself: ${command} ${args.join(" ")}`)
    }
  }
  if (options.install) {
    log(`${dim("$")} ${build}`)
    try {
      await run(manager, ["run", "elyx:css"], cwd)
    } catch {
      throw new CliError(`Building the styles failed. Run it yourself: ${build}`)
    }
  }
  nextSteps(fonts)
}

function nextSteps(fonts: Record<string, string>) {
  log()
  log(`${green("Ready for Elyx.")} Open this folder in Elyx and place a component from the Components window.`)
  log(dim("Run npm run elyx:css again after a style changes."))
  const families = [...new Set(Object.values(fonts))]
  if (families.length) {
    log(dim(`Elyx loads fonts as files: put ${families.join(" and ")} in elyx/fonts and start a design file with use "elyx/fonts/<file>".`))
  }
  log(dim("Guide: https://yolkui.com/docs/elyx"))
}
