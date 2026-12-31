/**
 * Builds yolkui.com as plain files in `out/`, so the host serves them straight from its
 * CDN and no page needs a server or a page cache. vercel.json runs it.
 *
 *   node scripts/build-static.mjs
 */
import { execFileSync } from "node:child_process"
import { cpSync, existsSync, rmSync } from "node:fs"

execFileSync("npx", ["next", "build"], { stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "1", YOLKUI_FIXTURES: "" } })

// Each docs page as Markdown stands beside its HTML: docs/components/button.md.
if (!existsSync("out/md/docs.md")) throw new Error("build-static: the Markdown pages are missing from out/md")
cpSync("out/md", "out", { recursive: true })
rmSync("out/md", { recursive: true })

// The test pages answer 404 on the site, so their files stay out of it, with the path
// that stands in while no other theme ships.
for (const path of ["out/r/themes/none", "out/fixtures", "out/fixtures.html", "out/fixtures.txt"]) rmSync(path, { recursive: true, force: true })
