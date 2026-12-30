import { readFileSync, readdirSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { BOARDS_DIR, boardFiles, COVER_FILE, coverFile } from "../scripts/elyx-boards"
import { FOUNDATIONS_DIR, foundationFiles, GUIDE_DIR, guideFiles } from "../scripts/elyx-foundations"
import { TOKENS_DIR, tokenFiles } from "../scripts/elyx-tokens"

// Three scripts write the Elyx design files from the theme, the components and the docs pages. These fail
// when one has fallen behind, so the boards never show an old token or example.

const read = (path: string) => {
  try {
    return readFileSync(path, "utf8")
  } catch {
    return ""
  }
}

describe("Elyx design files", () => {
  it("hold the theme's current tokens", () => {
    for (const [file, text] of Object.entries(tokenFiles)) {
      expect(read(`${TOKENS_DIR}/${file}`), `${TOKENS_DIR}/${file} is stale: run npm run elyx:tokens`).toBe(text)
    }
  })

  it("hold a current board for every component page and no other", () => {
    const current = readdirSync(BOARDS_DIR).filter((file) => file.endsWith(".elyx") && `${BOARDS_DIR}/${file}` !== COVER_FILE)
    expect(current.sort(), "a board is missing or left over: run npm run elyx:boards").toEqual(Object.keys(boardFiles).sort())
    for (const [file, text] of Object.entries(boardFiles)) {
      expect(read(`${BOARDS_DIR}/${file}`), `${BOARDS_DIR}/${file} is stale: run npm run elyx:boards`).toBe(text)
    }
  })

  // Elyx refuses a file with an empty place in a list, which a page with one example once wrote.
  it("leave no empty place in a list", () => {
    for (const [file, text] of Object.entries({ ...boardFiles, ...foundationFiles, ...guideFiles })) {
      expect(text, file).not.toMatch(/children: \[[^\]]*,\s*[,\]]/)
    }
  })

  it("hold current foundation boards and no other", () => {
    const current = readdirSync(FOUNDATIONS_DIR)
    expect(current.sort(), "a foundation board is missing or left over: run npm run elyx:foundations").toEqual(Object.keys(foundationFiles).sort())
    for (const [file, text] of Object.entries(foundationFiles)) {
      expect(read(`${FOUNDATIONS_DIR}/${file}`), `${FOUNDATIONS_DIR}/${file} is stale: run npm run elyx:foundations`).toBe(text)
    }
  })

  it("hold current guide boards and no other", () => {
    const current = readdirSync(GUIDE_DIR)
    expect(current.sort(), "a guide board is missing or left over: run npm run elyx:foundations").toEqual(Object.keys(guideFiles).sort())
    for (const [file, text] of Object.entries(guideFiles)) {
      expect(read(`${GUIDE_DIR}/${file}`), `${GUIDE_DIR}/${file} is stale: run npm run elyx:foundations`).toBe(text)
    }
  })

  it("hold a current board with every component on it", () => {
    expect(read(COVER_FILE), `${COVER_FILE} is stale: run npm run elyx:boards`).toBe(coverFile)
  })

  it("give every dark color a light one", () => {
    const light = tokenFiles["colors.elyx"]
    for (const [, name] of tokenFiles["colors-dark.elyx"].matchAll(/^ {2}([\w-]+):/gm)) {
      expect(light, `${name} is dark only`).toMatch(new RegExp(`^ {2}${name}:`, "m"))
    }
  })
})
