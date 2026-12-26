/**
 * Registers a new component everywhere the site, the CLI and the tests look for it,
 * once its two layers and its examples exist:
 *
 *   components/base/<name>.tsx          written by hand first: what it does
 *   themes/default/<name>.ts               written by hand first: how it looks
 *   components/examples/<name>-*.tsx    written by hand first, <name>-demo among them
 *
 *   npm run new:component -- <name> --title "Date Picker" \
 *     --description "One short sentence for the list." \
 *     --meta "The search description, about 150 characters."
 *
 * It puts the two layers together into components/ui/<name>.tsx (npm run themes), then
 * adds the component to the examples index, the playground (its examples and a
 * section), registry.json, the docs list, and writes the kitchen sink page with its
 * two browser specs (every variant draws; axe in both modes). It never overwrites:
 * a file or an entry that is already there stays as it is, so running it twice is safe.
 *
 * What needs a judgment it leaves alone and lists at the end: the docs page text,
 * the WAI-ARIA pattern, the props coverage, the behaviour tests and the ARIA snapshots.
 */
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"

const args = process.argv.slice(2)
const name = args.find((arg) => !arg.startsWith("--"))
const option = (key: string) => {
  const at = args.indexOf(`--${key}`)
  return at === -1 ? undefined : args[at + 1]
}
const dryRun = args.includes("--dry-run")

if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) {
  console.error('Give the component\'s file name: npm run new:component -- date-picker --title "Date Picker" --description "…" --meta "…"')
  process.exit(1)
}

const pascal = (kebab: string) => kebab.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())
const title = option("title") ?? name.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")
const description = option("description")
const meta = option("meta")

for (const file of [`components/base/${name}.tsx`, `themes/default/${name}.ts`]) {
  // One that draws nothing of its own (Aspect Ratio, Area Chart) has a single file.
  if (existsSync(file) || (existsSync(`components/ui/${name}.tsx`) && !existsSync(`components/base/${name}.tsx`))) continue
  console.error(`${file} is missing: write the component's two layers first (themes/index.ts says what goes where).`)
  process.exit(1)
}
if (!dryRun) execFileSync("npm", ["run", "--silent", "themes"], { stdio: ["ignore", "ignore", "inherit"] })

/** The examples, the demo first, then the rest in name order. */
const cases = readdirSync("components/examples")
  .filter((file) => file.startsWith(`${name}-`) && file.endsWith(".tsx"))
  .map((file) => file.slice(name.length + 1, -4))
  // input-group-demo belongs to Input Group, not to Input: drop a case that starts with another component's name.
  .filter((c) => !c.split("-").some((_, i, words) => existsSync(`components/ui/${name}-${words.slice(0, i + 1).join("-")}.tsx`)))
  .sort((a, b) => (a === "demo" ? -1 : b === "demo" ? 1 : a.localeCompare(b)))

if (!cases.includes("demo")) {
  console.error(`components/examples/${name}-demo.tsx is missing: every component has a demo.`)
  process.exit(1)
}

const done: string[] = []
const skipped: string[] = []

function write(file: string, text: string) {
  if (!dryRun) {
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, text)
  }
  done.push(file)
}

/** Writes a new file, or leaves the one already there. */
function create(file: string, text: string) {
  if (existsSync(file)) skipped.push(`${file} (already there)`)
  else write(file, text)
}

/** Inserts text before an anchor that must occur exactly once, unless the marker is already in the file. */
function insertBefore(file: string, anchor: string, text: string, marker: string) {
  const source = readFileSync(file, "utf8")
  if (source.includes(marker)) {
    skipped.push(`${file} (has ${name})`)
    return
  }
  const at = source.indexOf(anchor)
  if (at === -1 || source.indexOf(anchor, at + 1) !== -1) {
    throw new Error(`${file}: the anchor ${JSON.stringify(anchor.slice(0, 60))} must occur exactly once`)
  }
  write(file, source.slice(0, at) + text + source.slice(at))
}

// The examples index: one import and one entry per example.
const exampleName = (c: string) => `${pascal(name)}${pascal(c)}`
insertBefore(
  "components/examples/index.ts",
  'import ThemingDarkSectionExample from "./theming-dark-section"',
  cases.map((c) => `import ${exampleName(c)}Example from "./${name}-${c}"\n`).join(""),
  `"./${name}-demo"`,
)
insertBefore(
  "components/examples/index.ts",
  '  "theming-dark-section": ThemingDarkSectionExample,',
  cases.map((c) => `  "${name}-${c}": ${exampleName(c)}Example,\n`).join(""),
  `"${name}-demo":`,
)

// The playground: its exports, a link in the contents and a section before Theming.
insertBefore(
  "app/playground/examples.ts",
  'export { default as ThemingDarkSection }',
  cases.map((c) => `export { default as ${exampleName(c)} } from "@/components/examples/${name}-${c}"\n`).join(""),
  `examples/${name}-demo"`,
)
insertBefore("app/playground/page.tsx", '  { id: "theming", title: "Theming" },', `  { id: "${name}", title: "${title}" },\n`, `id: "${name}",`)
insertBefore(
  "app/playground/page.tsx",
  '      <section>\n        <h2 id="theming"',
  `      <section>
        <h2 id="${name}" className="mb-4 scroll-mt-20 text-h3 font-medium text-foreground">${title}</h2>
        <div className="flex flex-col items-stretch gap-8">
${cases.map((c) => `          <ex.${exampleName(c)} />`).join("\n")}
        </div>
      </section>

`,
  `h2 id="${name}"`,
)

// registry.json: the item the CLI installs. Dependencies come from the file's imports.
{
  const registry = JSON.parse(readFileSync("registry.json", "utf8"))
  if (registry.items.some((item: { name: string }) => item.name === name)) skipped.push("registry.json (has it)")
  else if (!description) skipped.push("registry.json (give --description)")
  else {
    registry.items.push({ name, type: "registry:ui", title, description, files: [{ path: `components/ui/${name}.tsx`, type: "registry:ui" }] })
    write("registry.json", JSON.stringify(registry, null, 2) + "\n")
  }
}

// The docs list: one line in the components group, in name order.
{
  const file = "lib/docs-nav.ts"
  const source = readFileSync(file, "utf8")
  if (source.includes(`href: "/docs/components/${name}"`)) skipped.push(`${file} (has ${name})`)
  else if (!description || !meta) skipped.push(`${file} (give --description and --meta)`)
  else {
    const line = `      { title: ${JSON.stringify(title)}, href: "/docs/components/${name}", description: ${JSON.stringify(description)}, metaDescription: ${JSON.stringify(meta)} },\n`
    const rows = [...source.matchAll(/^ {6}\{ title: "([^"]+)", href: "\/docs\/components\/[a-z-]+"/gm)]
    const next = rows.find((row) => row[1].localeCompare(title) > 0)
    const last = rows.at(-1)!
    const at = next ? next.index! : source.indexOf("\n", last.index!) + 1
    write(file, source.slice(0, at) + line + source.slice(at))
  }
}

// The kitchen sink: every example on one page, each in a named section.
create(
  `app/fixtures/${name}/kitchen-sink/page.tsx`,
  `import { ${pascal(name)}KitchenSink } from "./kitchen-sink"

export default function Page() {
  return <${pascal(name)}KitchenSink />
}
`,
)
create(
  `app/fixtures/${name}/kitchen-sink/kitchen-sink.tsx`,
  `"use client"

import * as React from "react"

${cases.map((c) => `import ${exampleName(c)} from "@/components/examples/${name}-${c}"`).join("\n")}

/** Every variant on one page: the docs examples and the props they leave out. */
export function ${pascal(name)}KitchenSink() {
  const variants: [string, React.ReactNode][] = [
${cases.map((c) => `    ["${c}", <${exampleName(c)} key="${name}-${c}" />],`).join("\n")}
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
`,
)
create(
  `e2e/${name}.kitchen-sink.spec.ts`,
  `import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/${name}/kitchen-sink): each one draws its
// ${title}, and nothing writes to the console.

test("every variant draws, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/${name}/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(${cases.length})
  for (const variant of await variants.all()) {
    const name = (await variant.getAttribute("data-variant"))!
    await variant.scrollIntoViewIfNeeded()
    const parts = variant.locator("[data-slot=${name}]")
    expect(await parts.count(), name).toBeGreaterThan(0)
    const box = await parts.first().boundingBox()
    expect(box, name).not.toBeNull()
    expect(box!.width * box!.height, name).toBeGreaterThan(0)
  }
  expect(errors).toEqual([])
})
`,
)
create(
  `e2e/${name}.a11y.spec.ts`,
  `import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// ${title}'s accessibility in a real browser: axe in both modes (with real colours, so
// so axe checks contrast too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/${name}/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(\`section[data-variant="\${name}"]\`)

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).disableRules(["region", "landmark-one-main", "page-has-heading-one"]).analyze()
  return violations.map((v) => \`\${v.id}: \${v.nodes.map((n) => n.target.join(" ")).join(", ")}\`)
}

for (const mode of ["light", "dark"] as const) {
  test(\`has no axe violations · \${mode}\`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("mode", t), mode)
    await page.goto(sink)
    await page.waitForFunction((t) => document.documentElement.dataset.mode === t, mode)
    await expect(page.locator("section[data-variant]").first()).toBeVisible()
    expect(await axe(page)).toEqual([])
  })
}

// Written by --update-snapshots --update-source-method=overwrite, then read line by line.
test("the tree a screen reader gets", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(\`\`)
})
`,
)

console.log(dryRun ? "Would write:" : "Wrote:")
for (const file of done) console.log(`  ${file}`)
if (skipped.length) {
  console.log("Left as it was:")
  for (const line of skipped) console.log(`  ${line}`)
}
console.log(`
Still by hand, each needs a judgment:
  lib/docs-content.ts            the page: demo, usage, sections, api, accessibility, keyboard (skill yolkui-docs-page)
  tests/docs-content.test.ts     noKeyboard, if nothing on it takes a key
  tests/apg-coverage.ts          patternsOf["${name}"], then linesOf (its failure lists every line)
  tests/props-coverage.test.ts   the entry (its failure lists every prop)
  ${("tests/" + name + ".test.tsx").padEnd(31)}the behaviour list, axe in every state
  ${("tests/" + name + ".sr.test.tsx").padEnd(31)}what a reader says
  ${("e2e/" + name + ".spec.ts").padEnd(31)}what jsdom cannot measure, one @enhancement tag at least
  ${("e2e/" + name + ".a11y.spec.ts").padEnd(31)}fill the ARIA snapshots: --update-snapshots --update-source-method=overwrite
  tests/test-method.test.ts      add "${name}" to done, last
Then: npm run docs:dates && npm run elyx:boards`)
