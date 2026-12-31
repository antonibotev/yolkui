import { existsSync } from "node:fs"
// @ts-expect-error Next ships this copy without types.
import { pathToRegexp } from "next/dist/compiled/path-to-regexp"
import { describe, expect, it } from "vitest"
import nextConfig from "../next.config"
import vercel from "../vercel.json"
import { generateStaticParams as markdownPages } from "../app/md/[[...slug]]/route"
import { allDocsPages } from "../lib/docs-nav"

// yolkui.com ships as plain files, and the browser tests run a server. These hold the two together.

const redirectFor = (path: string) => vercel.redirects.find(({ source }) => pathToRegexp(source).test(path))

describe("the site as plain files", () => {
  it("builds with the script vercel.json names", () => {
    expect(vercel.framework).toBeNull()
    expect(existsSync(vercel.buildCommand.replace("node ", ""))).toBe(true)
  })

  it("keeps a server for next dev and the browser tests", () => {
    expect(nextConfig.output).toBeUndefined()
  })

  it("writes a Markdown file beside every page", () => {
    const files = markdownPages().map(({ slug }) => `/${slug.join("/")}`)
    expect(files).toEqual(allDocsPages.filter((page) => !page.hidden).map((page) => `${page.href}.md`))
  })

  it("sends a request for Markdown on every page to that file, and never from the file itself", () => {
    for (const page of allDocsPages) {
      expect(redirectFor(page.href)?.has[0], page.href).toEqual({ type: "header", key: "accept", value: ".*text/markdown.*" })
      expect(redirectFor(`${page.href}.md`), `${page.href}.md`).toBeUndefined()
    }
    expect(redirectFor("/")?.destination).toBe("/index.md")
  })
})
