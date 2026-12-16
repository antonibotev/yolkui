import { describe, expect, it } from "vitest"
import robots from "@/app/robots"
import sitemap from "@/app/sitemap"
import { componentContent, guideContent } from "@/lib/docs-content"
import { allDocsPages, docsPageDescription, docsPageTitle, SITE_URL } from "@/lib/docs-nav"

// Search titles stay short and dash-free, and the sitemap follows the navigation.

describe("docs SEO", () => {
  it("keeps every page title under 60 characters, with no dashes", () => {
    for (const page of allDocsPages) {
      const title = docsPageTitle(page)
      expect(title.length, title).toBeLessThan(60)
      expect(title, title).not.toMatch(/[‒-―]| - /)
    }
  })

  it("names React in every component page's title", () => {
    for (const page of allDocsPages.filter((p) => p.href.startsWith("/docs/components/"))) {
      expect(docsPageTitle(page), page.href).toMatch(/^React /)
    }
  })

  it("keeps every search description at 150 to 160 characters, with no dashes", () => {
    for (const page of allDocsPages.filter((p) => p.metaDescription)) {
      const description = docsPageDescription(page)
      expect(description.length, description).toBeGreaterThanOrEqual(150)
      expect(description.length, description).toBeLessThanOrEqual(160)
      expect(description, description).not.toMatch(/[‒-―]| - /)
    }
  })

  it("points every link in the docs text at a page and a section that exist", () => {
    for (const [href, sections] of textByPage()) {
      for (const [, target] of sections.join("\n").matchAll(/\]\(([^)]+)\)/g)) {
        if (/^https?:/.test(target)) continue
        const [path, hash] = target.split("#")
        const to = path || href
        expect(findPage(to), `${href} → ${target}`).toBeDefined()
        if (hash) expect(sectionIds(to), `${href} → ${target}`).toContain(hash)
      }
    }
  })

  it("links every component page to at least one other component", () => {
    const names = Object.keys(componentContent)
    expect(names.length).toBeGreaterThan(30)
    for (const name of names) {
      const text = textByPage().get(`/docs/components/${name}`)!.join("\n")
      const others = [...text.matchAll(/\]\(\/docs\/components\/([a-z-]+)/g)].filter(([, to]) => to !== name)
      expect(others.length, name).toBeGreaterThan(0)
    }
  })

  it("lists the home page, then every visible docs page, in the sitemap", () => {
    const urls = sitemap().map((entry) => entry.url)
    expect(urls).toEqual([SITE_URL, ...allDocsPages.filter((p) => !p.hidden).map((p) => SITE_URL + p.href)])
  })

  it("points robots.txt at the sitemap", () => {
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`)
  })
})

describe("guide commands in each package manager", () => {
  it("rewrites npx, npm install and create-x@latest", async () => {
    const { shellCommand } = await import("@/lib/docs-install")
    const text = "npx create-next-app@latest my-app --yes\ncd my-app\nnpx @yolkui/cli init\nnpm install clsx"
    expect(shellCommand("npm", text)).toBe(text)
    expect(shellCommand("pnpm", text)).toBe("pnpm create next-app my-app --yes\ncd my-app\npnpm dlx @yolkui/cli init\npnpm add clsx")
    expect(shellCommand("yarn", text)).toBe("yarn create next-app my-app --yes\ncd my-app\nyarn dlx @yolkui/cli init\nyarn add clsx")
    expect(shellCommand("bun", text)).toBe("bun create next-app my-app --yes\ncd my-app\nbunx --bun @yolkui/cli init\nbun add clsx")
  })
})

describe("llms.txt", () => {
  it("lists every visible docs page with its description", async () => {
    const { GET } = await import("@/app/llms.txt/route")
    const text = await GET().text()
    for (const page of allDocsPages.filter((p) => !p.hidden)) {
      expect(text).toContain(`- [${page.title}](${SITE_URL}${page.href}): ${page.description}`)
    }
  })

  it("holds every visible docs page in llms-full.txt, with site links made absolute", async () => {
    const { GET } = await import("@/app/llms-full.txt/route")
    const text = await GET().text()
    for (const page of allDocsPages.filter((p) => !p.hidden)) expect(text).toContain(`# ${page.title}\n`)
    expect(text).not.toMatch(/\]\(\//)
  })
})

describe("components hub", () => {
  it("lists every component page", async () => {
    const { componentsMarkdown } = await import("@/lib/docs-page")
    const text = componentsMarkdown({ title: "All components", description: "" })
    for (const page of allDocsPages.filter((p) => p.href.startsWith("/docs/components/"))) {
      expect(text).toContain(`[${page.title}](${SITE_URL}${page.href})`)
    }
  })
})

const findPage = (href: string) => allDocsPages.find((p) => p.href === href)

/** Every docs page's prose (lead, Usage, section text and points), by its href. */
function textByPage() {
  const out = new Map<string, string[]>()
  for (const page of allDocsPages) {
    const name = page.href.split("/").pop()!
    const component = page.href.startsWith("/docs/components/") ? componentContent[name] : undefined
    const sections = component?.sections ?? guideContent[page.href] ?? []
    out.set(page.href, [
      page.description,
      component?.usage?.when ?? "",
      ...sections.flatMap((s) => [s.text, ...(s.points ?? [])]),
    ])
  }
  return out
}

/** The ids a page's headings carry, which a #link can point at. */
function sectionIds(href: string) {
  const name = href.split("/").pop()!
  const component = href.startsWith("/docs/components/") ? componentContent[name] : undefined
  const sections = component?.sections ?? guideContent[href] ?? []
  return [...sections.map((s) => s.id), ...(component ? ["installation", "usage", "composition", "examples", "api", "accessibility"] : [])]
}
