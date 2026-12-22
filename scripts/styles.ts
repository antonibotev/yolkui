/**
 * npm run styles: puts every component together from components/base and the recipes in
 * styles/, and writes components/ui (Yolk) and components/styles (the other styles).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { styleFiles } from "@/lib/style-files"

for (const [file, content] of Object.entries(styleFiles())) {
  const same = existsSync(file) && readFileSync(file, "utf8") === content
  if (!same) {
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, content)
  }
  console.log(`${same ? "unchanged" : "written  "} ${file}`)
}
