/**
 * Draws every docs example with Elyx and says which ones failed, came out empty or
 * drew with warnings. Run it after an Elyx release to see what it fixed or broke.
 *
 *   npm run elyx:css && npm run elyx:check            every example
 *   npm run elyx:check -- button select-demo           examples whose name starts so
 *
 * It needs the Elyx CLI (`npm install -g @elyx-design/cli`) and writes nothing.
 */
import { execFileSync } from "node:child_process"
import { readdirSync } from "node:fs"

const filters = process.argv.slice(2)
const files = readdirSync("components/examples")
  .filter((file) => file.endsWith(".tsx") && file !== "index.ts")
  .filter((file) => !filters.length || filters.some((filter) => file.startsWith(filter)))
  .sort()

// Warnings every example shares: CSS from the site Elyx does not read, and limits
// the docs page already names.
const known = /app\.css|A useEffect threw|clip-path|stroke-width/

const results = { rendered: [], warned: [], empty: [], threw: [] }
for (const file of files) {
  let output = ""
  try {
    output = execFileSync("elyx", ["code", "preview", `components/examples/${file}`, "--no-render-warnings"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 1 << 28,
    })
  } catch (error) {
    results.threw.push(`${file}: ${String(error.stderr || error.message).split("\n")[0]}`)
    continue
  }
  const report = JSON.parse(output.slice(output.indexOf("{")))
  for (const component of report.components ?? []) {
    const messages = (component.diagnostics ?? [])
      .filter((diagnostic) => !known.test(`${diagnostic.file ?? ""} ${diagnostic.message}`))
      .map((diagnostic) => diagnostic.message.replace(process.cwd() + "/", ""))
    const line = `${file}${messages.length ? `: ${messages[0]}` : ""}`
    if (component.status === "threw") results.threw.push(line)
    else if (component.status === "empty") results.empty.push(line)
    else if (messages.length) results.warned.push(line)
    else results.rendered.push(line)
  }
}

console.log(`${files.length} examples: ${results.rendered.length} clean, ${results.warned.length} with warnings, ${results.empty.length} empty, ${results.threw.length} threw`)
for (const kind of ["threw", "empty", "warned"]) {
  if (!results[kind].length) continue
  console.log(`\n${kind}:`)
  for (const line of results[kind]) console.log(`  ${line}`)
}
process.exit(results.threw.length ? 1 : 0)
