// @vitest-environment node
// The rules every component follows that a script can check, run on every file the
// registry ships. A new convention lands with its check here.
import { readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const components = readdirSync("components/ui").map((file) => ({
  file: `components/ui/${file}`,
  source: readFileSync(`components/ui/${file}`, "utf8"),
}))
const examples = readdirSync("components/examples")
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => ({ file: `components/examples/${file}`, source: readFileSync(`components/examples/${file}`, "utf8") }))

// Comments dropped, so a comment explaining why a class is avoided never trips a check.
function code(source: string) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1")
}

function offenders(pattern: RegExp, allowed: RegExp[] = []) {
  return components.flatMap(({ file, source }) =>
    code(source)
      .split("\n")
      .flatMap((line, index) =>
        [...line.matchAll(pattern)]
          .map((match) => match[0].trim())
          .filter((match) => !allowed.some((allow) => allow.test(match)))
          .map((match) => `${file}:${index + 1} ${match}`),
      ),
  )
}

describe("conventions", () => {
  it("gives every icon size a component sets the line for that size", () => {
    // Below 24px every icon draws a 1.5px line: on Lucide's 24 grid that is 2.25 at 16,
    // 2.571 at 14, 3 at 12. A rule that resizes an svg must set that stroke beside it,
    // or an icon passed in keeps Lucide's 2 and thins with the size.
    const stroke: Record<string, string> = { "2.5": "3.6", "3": "3", "3.5": "2.571", "4": "2.25", "5": "1.8", "6": "2" }
    const missing = components.flatMap(({ file, source }) => {
      const text = code(source)
      return [...text.matchAll(/(?<=^|[\s"`])([^\s"`]*svg[^\s"`]*):size-([0-9.]+)(?=[\s"`]|$)/g)]
        .filter(([, prefix]) => !prefix.includes("has-[svg]"))
        .filter(([, prefix, size]) => !text.includes(`${prefix}:[stroke-width:${stroke[size]}]`))
        .map(([match]) => `${file} ${match}`)
    })
    expect(missing).toEqual([])
  })

  it("uses logical properties, never left or right", () => {
    const physical =
      /(?<=^|[\s"'`:])-?(?:pl|pr|ml|mr|scroll-ml|scroll-mr|scroll-pl|scroll-pr|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|text-left|text-right|left|right)(?:-[^\s"'`]*)?(?=[\s"'`]|$)/g
    expect(
      offenders(physical, [
        /^-?(left|right)$/, // a word in a string, not a class
        /^left-1\/2$/, // centring, the same in both directions
        /^left-auto$/,
        /^left-\(--(segment|active-tab)-left\)$/, // measured with offsetLeft, physical on purpose
        /^(left|right)-full$/, // Base UI's side="left" | "right", physical by definition
        /^(left|right)-0$/, // Drawer: Base UI's swipeDirection "left" | "right" is a side of the screen
        /^rounded-(l|r)-2xl$/, // Drawer: the corners on the open side of a left or right drawer
        /^border-(l|r)$/, // Sidebar: the line on the edge that faces the page; side is a side of the screen
      ]),
    ).toEqual([])
  })

  it("never uses outline-hidden, transition-colors or transition-all", () => {
    expect(offenders(/(?<=[\s"'`:])(outline-hidden|transition-colors|transition-all)(?=[\s"'`]|$)/g)).toEqual([])
  })

  it("reads a theme color by its own name, never through --color-*", () => {
    // --color-success is var(--success) worked out once on :root, in the page's mode.
    // A dark section on a light page inherited that light color; --success itself is
    // set again in the dark block, so it follows the nearest data-mode.
    const css = readFileSync("app/globals.css", "utf8")
    const theme = [...css.matchAll(/--color-([a-z0-9-]+): var\(--\1\);/g)].map((match) => match[1])
    expect(theme).toContain("success-subtle")
    expect(offenders(new RegExp(`var\\(--color-(?:${theme.join("|")})(?=[),])`, "g"))).toEqual([])
  })

  it("imports only React, Base UI, our own files and the registry's packages", () => {
    const allowed = /^(react|react-dom|@\/.+|@base-ui\/react\/(internals\/)?[\w-]+|class-variance-authority|react-day-picker(\/.+)?|react-resizable-panels|recharts|embla-carousel-react)$/
    const imports = components.flatMap(({ file, source }) =>
      [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]).filter((path) => !allowed.test(path)).map((path) => `${file} ${path}`),
    )
    expect(imports).toEqual([])
  })

  it("puts DirectionProvider's direction on every positioner", () => {
    const missing = components
      .filter(({ source }) => /<\w+\.Positioner\b/.test(source) || /<\w*Positioner\b/.test(source))
      .filter(({ source }) => !source.includes("useDirection()"))
      .map(({ file }) => file)
    expect(missing).toEqual([])
  })

  it("keeps how YolkUI is made out of the files it ships", () => {
    const internal = /(?<!font-)\bPaper\b(?![ -]?Mono)|\bboards?\b|user's call|(found|heard|seen|decided) by the user|the user (saw|tightened|picked|asked)|\bour call\b/i
    const theme = { file: "app/globals.css", source: readFileSync("app/globals.css", "utf8") }
    const leaks = [...components, ...examples, theme].flatMap(({ file, source }) => [
      ...source.split("\n").flatMap((line, index) => (internal.test(line) ? [`${file}:${index + 1} ${line.trim()}`] : [])),
      // A note can break across two comment lines.
      ...(/user's\s*(?:\*\s*)?call/i.test(source.replace(/\n\s*(\/\/|\*)?/g, " ")) ? [`${file}: "user's call" across a line break`] : []),
    ])
    expect(leaks).toEqual([])
  })

  it("points at no local-only file and holds no Cyrillic in anything the repository publishes", () => {
    const roots = ["app", "components", "lib", "cli/src", "e2e", "tests", "scripts", ".github", "design", "elyx"]
    const files = roots.flatMap((root) =>
      readdirSync(root, { recursive: true, encoding: "utf8" })
        .filter((name) => /\.(tsx?|mts|m?js|css|json|ya?ml|md|txt|elyx)$/.test(name) && !name.includes("__snapshots__") && !name.includes("__screenshots__"))
        .map((name) => path.join(root, name))
        // This file names them to look for them.
        .filter((file) => file !== path.join("tests", "conventions.test.ts"))
        // Some route folders carry a file name (app/llms.txt/).
        .filter((file) => statSync(file).isFile()),
    )
    const local = /\.claude\/|CLAUDE\.md|AGENTS\.md|project-brief|infrastructure-checklist/
    const cyrillic = /[\u0400-\u04FF]/
    const found = files.flatMap((file) => {
      const source = readFileSync(file, "utf8")
      return [...(local.test(source) ? [`${file}: local-only file`] : []), ...(cyrillic.test(source) ? [`${file}: Cyrillic`] : [])]
    })
    expect(found).toEqual([])
  })
})
