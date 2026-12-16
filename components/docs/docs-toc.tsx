"use client"

import * as React from "react"
import { Collapsible } from "@base-ui/react/collapsible"
import { ChevronDown } from "lucide-react"
import { iconProps } from "@/components/docs/icons"
import { cn } from "@/lib/utils"

export interface TocItem {
  id: string
  title: string
  /** 3 for an example under Examples: indented under its section. */
  level?: 2 | 3
}

/**
 * The section whose heading was last scrolled past the header, or the first. At the
 * bottom of the page it is the last: a short last section never reaches the header.
 * A section picked from the list (or the URL's hash) stays current until the reader
 * scrolls, since near the bottom the page cannot bring its heading up either.
 */
function useActiveSection(items: TocItem[]) {
  const [active, setActive] = React.useState(items[0]?.id)
  const picked = React.useRef<string | null>(null)
  React.useEffect(() => {
    const headings = items.map((item) => document.getElementById(item.id)).filter((el): el is HTMLElement => !!el)
    if (headings.length === 0) return
    const hash = decodeURIComponent(window.location.hash.slice(1))
    if (headings.some((heading) => heading.id === hash)) picked.current = hash
    const update = () => {
      if (picked.current) return setActive(picked.current)
      const root = document.documentElement
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
        return setActive(headings[headings.length - 1].id)
      }
      let current = headings[0].id
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= 96) current = heading.id
      }
      setActive(current)
    }
    // The reader's own scrolling lets the headings decide again.
    const release = () => {
      picked.current = null
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("wheel", release, { passive: true })
    window.addEventListener("touchmove", release, { passive: true })
    window.addEventListener("keydown", release)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("wheel", release)
      window.removeEventListener("touchmove", release)
      window.removeEventListener("keydown", release)
    }
  }, [items])
  const pick = React.useCallback((id: string) => {
    picked.current = id
    setActive(id)
  }, [])
  return [active, pick] as const
}

function TocLinks({
  items,
  active,
  onPick,
  onNavigate,
}: {
  items: TocItem[]
  active?: string
  onPick: (id: string) => void
  onNavigate?: () => void
}) {
  return (
    // The rail is one line on the list, so it stays whole between links; the
    // current link draws its 1px over it in --foreground.
    <ul className="flex flex-col gap-1 shadow-[inset_1px_0_0_0_var(--border)]">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            onClick={() => {
              onPick(item.id)
              onNavigate?.()
            }}
            aria-current={item.id === active ? "location" : undefined}
            className={cn(
              "block py-1.5 ps-4 text-body-sm text-muted-foreground transition-[color] hover:text-foreground",
              item.level === 3 && "ps-7",
              "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
              "aria-[current=location]:text-foreground",
              "aria-[current=location]:shadow-[inset_1px_0_0_0_var(--foreground)]",
              "forced-colors:aria-[current=location]:border-s forced-colors:aria-[current=location]:border-[Highlight]",
            )}
          >
            {item.title}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** "On this page" in the right column, from xl up. */
export function DocsToc({ items }: { items: TocItem[] }) {
  const [active, pick] = useActiveSection(items)
  const ref = React.useRef<HTMLElement>(null)
  // In a list taller than its scroll box (the column beside the page), the current
  // link is scrolled into the box, never the page.
  React.useEffect(() => {
    const box = ref.current?.parentElement
    const link = ref.current?.querySelector<HTMLElement>('[aria-current="location"]')
    if (!box || !link || box.scrollHeight <= box.clientHeight) return
    // The box starts under the header: the visible part begins at its top padding.
    const above = parseFloat(getComputedStyle(box).paddingTop) + 48
    const top = link.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
    if (top < box.scrollTop + above) box.scrollTop = top - above
    else if (top + link.offsetHeight > box.scrollTop + box.clientHeight - 48) box.scrollTop = top + link.offsetHeight - box.clientHeight + 48
  }, [active])
  if (items.length === 0) return null
  return (
    <nav ref={ref} aria-labelledby="toc-label" className="flex flex-col gap-3">
      <h2 id="toc-label" className="pe-3 pb-3 text-overline-mono text-muted-foreground">
        On this page
      </h2>
      <TocLinks items={items} active={active} onPick={pick} />
    </nav>
  )
}

/** Below xl: a collapsible row under the header. */
export function DocsTocMobile({ items }: { items: TocItem[] }) {
  const [open, setOpen] = React.useState(false)
  const [active, pick] = useActiveSection(items)
  if (items.length === 0) return null
  return (
    // mt-12 puts the row just below the header's blur, which reaches 48 under it.
    <Collapsible.Root open={open} onOpenChange={setOpen} className="mt-12 xl:hidden">
      <Collapsible.Trigger
        className={cn(
          "flex h-12 w-full cursor-pointer items-center justify-between px-4 text-body-sm text-muted-foreground",
          "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
          "[&[data-panel-open]>svg]:rotate-180",
        )}
      >
        On this page
        <ChevronDown {...iconProps} className="transition-transform motion-reduce:transition-none" />
      </Collapsible.Trigger>
      <Collapsible.Panel className="px-4 pb-4">
        <TocLinks items={items} active={active} onPick={pick} onNavigate={() => setOpen(false)} />
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
