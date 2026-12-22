/**
 * npm run themes: puts every component together from components/base and the recipes in
 * themes/, and writes components/ui (the default) and components/themes (the other themes).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { themeFiles } from "@/lib/theme-files"

for (const [file, content] of Object.entries(themeFiles())) {
  const same = existsSync(file) && readFileSync(file, "utf8") === content
  if (!same) {
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, content)
  }
  console.log(`${same ? "unchanged" : "written  "} ${file}`)
}
