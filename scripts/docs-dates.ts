/**
 * Keeps lib/docs-dates.json: for every docs page, a hash of its Markdown and the day
 * that Markdown last changed. The sitemap reads the day as lastModified.
 *
 *   npm run docs:dates          a changed page gets today
 *   npm run docs:dates -- --seed   days from git history, once
 *
 * The hash is of what a reader gets (text, examples, API), so a change to a page's
 * component, example or text moves its date and nothing else does. Vercel builds from
 * a shallow clone, so the dates live in this file rather than being read from git there.
 */
import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { allDocsPages } from "@/lib/docs-nav"
import { docsMarkdown } from "@/lib/docs-page"

const FILE = "lib/docs-dates.json"
type Dates = Record<string, { hash: string; date: string }>

export const markdownHash = (markdown: string) => createHash("sha256").update(markdown).digest("hex").slice(0, 16)

const today = () => new Date().toISOString().slice(0, 10)

/** The last day git saw a change to these lines or files; "" when it saw none. */
function gitDay(args: string[]) {
  try {
    return execFileSync("git", ["log", "-1", "--format=%cs", ...args], { encoding: "utf8" }).trim().split("\n")[0] ?? ""
  } catch {
    return ""
  }
}

/** For --seed: the newest day among the page's entry in docs-content.ts and its component's files. */
function seedDay(href: string) {
  const name = href.split("/").pop()!
  const days: string[] = []
  if (href.startsWith("/docs/components/")) {
    const key = name.includes("-") ? `"${name}"` : name
    days.push(gitDay(["-L", `/^  ${key}: {$/,/^  },$/:lib/docs-content.ts`, "--no-patch"]))
    const files = [`components/ui/${name}.tsx`, ...readdirSync("components/examples").filter((f) => f.startsWith(`${name}-`)).map((f) => `components/examples/${f}`)]
    days.push(gitDay(["--", ...files.filter(existsSync)]))
  } else {
    days.push(gitDay(["-L", `/^  "${href.replace(/\//g, "\\/")}": \\[$/,/^  \\],$/:lib/docs-content.ts`, "--no-patch"]))
    // Pages whose tables come from code rather than from docs-content.ts.
    if (href === "/docs/components") days.push(gitDay(["--", "lib/docs-nav.ts"]))
    if (["/docs/colors", "/docs/typography", "/docs/radius", "/docs/shadows", "/docs/icons", "/docs/theming"].includes(href))
      days.push(gitDay(["--", "lib/docs-foundations.ts", "lib/docs-theme.ts", "app/globals.css"]))
  }
  return days.filter(Boolean).sort().pop() ?? today()
}

const seed = process.argv.includes("--seed")
const old: Dates = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {}
const next: Dates = {}
for (const page of allDocsPages.filter((p) => !p.hidden)) {
  const markdown = docsMarkdown(page)
  if (!markdown) continue
  const hash = markdownHash(markdown)
  const before = old[page.href]
  next[page.href] = before && before.hash === hash && !seed ? before : { hash, date: seed ? seedDay(page.href) : today() }
}
writeFileSync(FILE, JSON.stringify(next, null, 2) + "\n")
const changed = Object.keys(next).filter((href) => old[href]?.date !== next[href].date)
console.log(`${FILE}: ${Object.keys(next).length} pages, ${changed.length} with a new date`)
