// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"

import { DARK_VARIANT, importsTailwind, mergeCss } from "@/cli/src/css"
import { type Config, detectProject, pathAliases, rewriteImports, stripJsonComments, targetPath } from "@/cli/src/project"
import { itemUrl } from "@/cli/src/registry"
import { elyxConfig, elyxCss, measure, nextFonts, renderRoot, withElyxPackage } from "@/cli/src/elyx"
import { installCommand } from "@/cli/src/io"
import { themeCssVars } from "@/lib/registry"

const vars = {
  light: { background: "var(--color-white)", primary: "var(--color-gray-900)" },
  dark: { background: "var(--color-gray-950)", primary: "var(--color-gray-50)" },
  theme: { "color-background": "var(--background)", "color-primary": "var(--primary)" },
}

const NEXT_TEMPLATE = `@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@theme inline {
  --color-background: var(--background);
  --font-sans: var(--font-geist-sans);
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  background: var(--background);
}
`

const SHADCN = `@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --radius-sm: calc(var(--radius) - 4px);
}

:root {
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --primary: oklch(0.205 0 0);
}

.dark {
  --background: oklch(0.145 0 0);
  --primary: oklch(0.922 0 0);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
}
`

describe("mergeCss", () => {
  it("adds every block to a file with only the import", () => {
    const { css, added } = mergeCss('@import "tailwindcss";\n', vars, { replace: true })
    expect(css).toContain(DARK_VARIANT)
    expect(css).toMatch(/:root,\n\[data-mode="light"\] \{\n {2}--background: var\(--color-white\);/)
    expect(css).toMatch(/\.dark,\n\[data-mode="dark"\] \{/)
    expect(css).toContain("@theme inline {")
    expect(css).toContain("@layer base {")
    expect(css.indexOf(DARK_VARIANT)).toBeGreaterThan(css.indexOf("@import"))
    expect(added).toBe(6)
  })

  it("is idempotent", () => {
    const once = mergeCss(SHADCN, vars, { replace: true }).css
    const twice = mergeCss(once, vars, { replace: true })
    expect(twice.css).toBe(once)
    expect(twice.added).toBe(0)
    expect(twice.changed).toEqual([])
  })

  it("adds the theme's utilities once, so text-overline-mono keeps its face and capitals", () => {
    const utilities = { "text-overline-mono": { "font-family": "var(--font-mono)", "text-transform": "uppercase" } }
    const once = mergeCss('@import "tailwindcss";\n', vars, { replace: true, utilities }).css
    expect(once).toContain("@utility text-overline-mono {\n  font-family: var(--font-mono);\n  text-transform: uppercase;\n}")
    const twice = mergeCss(once, vars, { replace: true, utilities }).css
    expect(twice).toBe(once)
    expect(twice.match(/@utility text-overline-mono/g)).toHaveLength(1)
  })

  it("replaces a shadcn theme's values in place and keeps everything else", () => {
    const { css, changed } = mergeCss(SHADCN, vars, { replace: true })
    expect(changed.sort()).toEqual(["background", "primary"])
    expect(css).toContain("--radius: 0.625rem;")
    expect(css).toContain('@import "tw-animate-css";')
    expect(css).toContain("--radius-sm: calc(var(--radius) - 4px);")
    // One :root and one .dark: the existing blocks are reused.
    expect(css.match(/^:root/gm)).toHaveLength(1)
    expect(css.match(/^\.dark/gm)).toHaveLength(1)
    expect(css).toMatch(/\.dark \{\n {2}--background: var\(--color-gray-950\);/)
    // Their variant becomes ours, which also matches data-mode.
    expect(css).not.toContain("&:is(.dark *)")
    expect(css).toContain(DARK_VARIANT)
    // An existing base layer is left alone.
    expect(css.match(/@layer base/g)).toHaveLength(1)
  })

  it("keeps a dark variant that reads data-theme, so that project's dark mode goes on working", () => {
    const variant = '@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));'
    const { css } = mergeCss(`@import "tailwindcss";\n\n${variant}\n`, vars, { replace: true })
    expect(css).toContain(variant)
    expect(css).not.toContain(DARK_VARIANT)
  })

  it("only adds missing tokens when told not to replace", () => {
    const { css, changed } = mergeCss(SHADCN, vars, { replace: false })
    expect(changed.sort()).toEqual(["background", "primary"])
    expect(css).toContain("--background: oklch(1 0 0);")
    expect(css).toContain("--color-primary: var(--primary);")
  })

  it("removes a starter's prefers-color-scheme overrides of our tokens", () => {
    const withForeground = { ...vars, dark: { ...vars.dark, foreground: "var(--color-gray-50)" } }
    const { css } = mergeCss(NEXT_TEMPLATE, withForeground, { replace: true })
    expect(css).not.toContain("prefers-color-scheme")
    expect(css).not.toContain("#0a0a0a")
    expect(css).toContain("body {\n  background: var(--background);\n}")
    // A light token we do not set stays where it was.
    expect(css).toContain("--foreground: #171717;")
  })

  it("keeps the media block when it holds tokens we do not set", () => {
    const input = NEXT_TEMPLATE.replace("--foreground: #ededed;", "--foreground: #ededed;\n    --brand-x: red;")
    const { css } = mergeCss(input, vars, { replace: true })
    expect(css).toContain("@media (prefers-color-scheme: dark)")
    expect(css).toContain("--brand-x: red;")
    expect(css).not.toContain("--background: #0a0a0a;")
  })

  it("ignores tokens inside comments and nested rules", () => {
    const input = `@import "tailwindcss";\n:root {\n  /* --background: red; */\n  @media print { --background: blue; }\n}\n`
    const { css } = mergeCss(input, { light: { background: "white" } }, { replace: true })
    expect(css).toContain("/* --background: red; */")
    expect(css).toContain("--background: blue;")
    expect(css).toMatch(/\n {2}--background: white;\n\}/)
  })

  it("merges our real theme into our own globals.css without a change", () => {
    const ours = readFileSync("app/globals.css", "utf8")
    const utilities = { "text-overline-mono": { "font-family": "var(--font-mono)", "text-transform": "uppercase" } }
    const { css, changed, added } = mergeCss(ours, themeCssVars(), { replace: true, utilities })
    expect(changed).toEqual([])
    expect(added).toBe(0)
    expect(css).toBe(ours)
  })
})

describe("importsTailwind", () => {
  it("finds the import in any quote style", () => {
    expect(importsTailwind("@import 'tailwindcss';")).toBe(true)
    expect(importsTailwind('@import "tailwindcss" prefix(tw);')).toBe(true)
    expect(importsTailwind('/* @import "tailwindcss"; */')).toBe(false)
    expect(importsTailwind('@tailwind base;')).toBe(false)
  })
})

const config: Config = {
  style: "new-york",
  rsc: true,
  tsx: true,
  tailwind: { config: "", css: "app/globals.css", baseColor: "gray", cssVariables: true },
  aliases: { components: "~/components", utils: "~/utils/cn", ui: "~/ui" },
}

describe("paths", () => {
  it("rewrites our imports to the project's aliases", () => {
    const source = `import { cn } from "@/lib/utils"\nimport { Button } from "@/components/ui/button"\nimport type { X } from "@/lib/types"`
    expect(rewriteImports(source, config)).toBe(
      `import { cn } from "~/utils/cn"\nimport { Button } from "~/ui/button"\nimport type { X } from "~/lib/types"`,
    )
  })

  it("resolves targets through tsconfig paths, src/ included", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "yolkui-"))
    writeFileSync(
      path.join(dir, "tsconfig.json"),
      `{\n  // comment\n  "compilerOptions": { "paths": { "~/*": ["./src/*"], }, },\n}`,
    )
    expect(targetPath(dir, "components/ui/button.tsx", config)).toBe(path.join(dir, "src/ui/button.tsx"))
    expect(targetPath(dir, "lib/utils.ts", config)).toBe(path.join(dir, "src/utils/cn.ts"))
  })

  it("follows a Vite project's references to tsconfig.app.json", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "yolkui-"))
    writeFileSync(path.join(dir, "tsconfig.json"), `{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }`)
    writeFileSync(
      path.join(dir, "tsconfig.app.json"),
      `{ "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./src/*"] } } }`,
    )
    expect(pathAliases(dir)).toEqual([{ prefix: "@/", dir: path.join(dir, "src") }])
  })

  it("keeps strings that look like comments", () => {
    expect(JSON.parse(stripJsonComments(`{ "a": "http://x/*y*/" }`))).toEqual({ a: "http://x/*y*/" })
  })
})

describe("detectProject", () => {
  const project = (files: Record<string, string>) => {
    const dir = mkdtempSync(path.join(tmpdir(), "yolkui-"))
    for (const [file, content] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
      writeFileSync(path.join(dir, file), content)
    }
    return dir
  }

  it("reads a Next app with src/", () => {
    const dir = project({
      "package.json": JSON.stringify({ dependencies: { next: "16.0.0", react: "19.0.0" }, devDependencies: { tailwindcss: "^4" } }),
      "tsconfig.json": JSON.stringify({ compilerOptions: { paths: { "@/*": ["./src/*"] } } }),
      "src/app/globals.css": '@import "tailwindcss";',
    })
    const { config, framework } = detectProject(dir)
    expect(framework).toBe("Next.js")
    expect(config.rsc).toBe(true)
    expect(config.tailwind.css).toBe("src/app/globals.css")
    expect(config.aliases.ui).toBe("@/components/ui")
  })

  it("refuses Tailwind v3", () => {
    const dir = project({
      "package.json": JSON.stringify({ dependencies: { react: "19.0.0" }, devDependencies: { tailwindcss: "^3.4.0" } }),
    })
    expect(() => detectProject(dir)).toThrow(/Tailwind CSS v3/)
  })

  it("asks for an alias when there is none", () => {
    const dir = project({
      "package.json": JSON.stringify({ dependencies: { react: "19.0.0" }, devDependencies: { tailwindcss: "^4" } }),
      "src/index.css": '@import "tailwindcss";',
    })
    expect(() => detectProject(dir)).toThrow(/No import alias/)
  })
})

describe("registry", () => {
  it("reads dependencies from the registry the CLI was pointed at", () => {
    expect(itemUrl("https://yolkui.com/r/utils.json", "http://localhost:3100/r")).toBe("http://localhost:3100/r/utils.json")
    expect(itemUrl("https://example.com/r/x.json", "http://localhost:3100/r")).toBe("https://example.com/r/x.json")
    expect(itemUrl("button", "https://yolkui.com/r")).toBe("https://yolkui.com/r/button.json")
  })

  it("installs with the project's package manager", () => {
    expect(installCommand("npm", ["a@1"])).toEqual(["npm", ["install", "a@1"]])
    expect(installCommand("pnpm", ["a@1"])).toEqual(["pnpm", ["add", "a@1"]])
  })
})

describe("init --elyx", () => {
  it("names the fonts a Next app loads through next/font/google", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "yolkui-elyx-"))
    mkdirSync(path.join(dir, "src/app"), { recursive: true })
    writeFileSync(
      path.join(dir, "src/app/layout.tsx"),
      `import { Geist, Geist_Mono } from "next/font/google"
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})`,
    )
    expect(nextFonts(dir)).toEqual({ "--font-geist-sans": "Geist", "--font-geist-mono": "Geist Mono" })
  })

  it("imports the project's stylesheet from the elyx folder and names its fonts", () => {
    const css = elyxCss("src/app/globals.css", { "--font-geist-sans": "Geist" })
    expect(css).toContain('@import "../src/app/globals.css";')
    expect(css).toContain('--font-geist-sans: "Geist";')
  })

  it("writes the same fixes for Elyx as YolkUI's own elyx/elyx.css", () => {
    const own = readFileSync("elyx/elyx.css", "utf8")
    const fixes = own.slice(own.indexOf("/* What Elyx"))
    expect(elyxCss("app/globals.css", {})).toContain(fixes.trimEnd())
  })

  it("writes the same chart sizes for Elyx as YolkUI's own elyx/measure.ts, and the root loads them", () => {
    expect(measure(true)).toBe(readFileSync("elyx/measure.ts", "utf8"))
    expect(renderRoot(true)).toContain('import { measureFrom } from "./measure"')
    expect(renderRoot(false)).toContain('import { measureFrom } from "./measure"')
    expect(renderRoot(true)).toContain("<span hidden ref={measureFrom} />")
  })

  it("writes the chart sizes as plain JavaScript in a JavaScript project", () => {
    expect(() => new Function(measure(false).replace("export function", "function"))).not.toThrow()
  })

  it("adds the root and the build script to package.json, once, in its own indent", () => {
    const text = `{\n    "name": "app",\n    "scripts": { "dev": "next dev" }\n}\n`
    const once = withElyxPackage(text, "RenderRoot.tsx")
    const pkg = JSON.parse(once)
    expect(pkg.elyx.root).toBe("./elyx/RenderRoot.tsx#RenderRoot")
    expect(pkg.scripts).toEqual({ dev: "next dev", "elyx:css": "tailwindcss -i elyx/elyx.css -o elyx/app.css" })
    expect(once).toMatch(/^\{\n {4}"name"/)
    expect(withElyxPackage(once, "RenderRoot.tsx")).toBe(once)
  })

  it("lists the components folder and the built stylesheet in elyx.json", () => {
    const config = JSON.parse(elyxConfig("src/components"))
    expect(config.code.include).toEqual(["src/components"])
    expect(config.files.include).toContain("elyx/app.css")
  })

  it("passes the color scheme on as data-mode, typed only in a TypeScript project", () => {
    expect(renderRoot(true)).toContain("colorScheme: \"light\" | \"dark\"")
    expect(renderRoot(false)).not.toContain("ReactNode")
    expect(renderRoot(false)).toContain("data-mode={colorScheme}")
  })
})
