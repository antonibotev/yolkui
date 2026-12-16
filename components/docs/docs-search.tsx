"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Autocomplete } from "@base-ui/react/autocomplete"
import { ArrowRight, ChevronRight, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createDialogHandle, Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { iconProps } from "@/components/docs/icons"
import {
  entryKey,
  RECENT_LABEL,
  searchDocs,
  type SearchEntry,
  type SearchGroup,
  type SearchIndex,
  splitMatch,
  START_GROUP,
} from "@/lib/docs-search"
import { cn } from "@/lib/utils"

/** Every search button on the page opens the one dialog (Base UI's handle). */
const searchDialog = createDialogHandle()

// A key cap that holds on any surface: black at low alpha on light, white on dark,
// a fill and a 1px inner edge on it. Hand-built until the library has a Kbd.
const keyCap =
  "inline-grid h-5 min-w-5 place-items-center rounded-sm bg-black/5 px-1 font-sans text-caption tracking-wider text-muted-foreground inset-ring-1 inset-ring-black/6 dark:bg-white/8 dark:inset-ring-white/8 forced-colors:border forced-colors:border-[CanvasText]"

const RECENT_KEY = "yolkui-search-recent"
const RECENT_MAX = 5

function readRecent(): SearchEntry[] {
  try {
    const value = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]")
    return Array.isArray(value) ? value.slice(0, RECENT_MAX) : []
  } catch {
    return []
  }
}

function writeRecent(entries: SearchEntry[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(entries.slice(0, RECENT_MAX)))
  } catch {
    // Private mode or a full store: the search still works, it only forgets.
  }
}

/**
 * Where focus goes once someone opens a result: the new page's title, or the heading of
 * the section it named, so the keyboard and a screen reader carry on from the
 * content, not from the search button the dialog would hand focus back to.
 */
let landing: string | null = null

function focusLanding(href: string) {
  const [path, hash] = href.split("#")
  let frames = 0
  const step = () => {
    if (location.pathname === path) {
      const target = hash ? document.getElementById(hash) : (document.querySelector("main h1") ?? document.querySelector("h1"))
      if (target instanceof HTMLElement) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1")
        // A reader starts from the heading; nobody operates it, so it shows no outline.
        target.classList.add("outline-none")
        target.focus({ preventScroll: true })
        return
      }
    }
    // About two seconds for the new page to arrive, then leave focus where it is.
    if (++frames < 120) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

let indexRequest: Promise<SearchIndex> | null = null

/** The index, fetched once per visit, the first time search opens (or is about to). */
function loadIndex() {
  indexRequest ??= fetch("/search-index.json")
    .then((response) => {
      if (!response.ok) throw new Error(`Search index: ${response.status}`)
      return response.json() as Promise<SearchIndex>
    })
    .catch((error) => {
      indexRequest = null
      throw error
    })
  return indexRequest
}

/** ⌘K on Apple systems, Ctrl K elsewhere; ⌘K until the browser says which. */
function useShortcutLabel() {
  return React.useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"),
    () => "⌘K",
  )
}

/**
 * The match in a title, on a quiet fill that never moves the text around it (the
 * an equal negative margin gives the padding back). Dark takes info at 15%: the
 * most that keeps muted text at 4.5:1 on a highlighted row (4.51, measured).
 */
function Highlight({ text, query }: { text: string; query: string }) {
  const [before, match, after] = splitMatch(text, query)
  if (!match) return <>{text}</>
  return (
    <>
      {before}
      <mark className="-mx-0.5 rounded-xs bg-info-subtle px-0.5 text-inherit dark:bg-info/15">{match}</mark>
      {after}
    </>
  )
}

function ResultItem({
  entry,
  query,
  onOpen,
  onRemove,
}: {
  entry: SearchEntry
  query: string
  onOpen: (entry: SearchEntry) => void
  onRemove?: (entry: SearchEntry) => void
}) {
  return (
    <div className="relative">
      <Autocomplete.Item
        value={entry}
        onClick={() => onOpen(entry)}
        className={cn(
          "group flex min-h-9 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 outline-none select-none max-sm:min-h-11",
          // A popup on dark highlights with --muted, as Select and Dropdown Menu do.
          "data-highlighted:bg-accent dark:data-highlighted:bg-muted forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText]",
          onRemove && "pe-10",
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col">
          {entry.kind === "page" ? (
            <>
              <span className="text-body-sm font-medium text-popover-foreground">
                <Highlight text={entry.title} query={query} />
              </span>
              {query ? <span className="text-caption text-muted-foreground">{entry.description}</span> : null}
            </>
          ) : (
            <span className="flex flex-wrap items-center gap-x-2 text-body-sm">
              <span className="text-muted-foreground">
                <Highlight text={entry.page} query={query} />
              </span>
              <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground [stroke-width:2.571] rtl:-scale-x-100" />
              <span className="font-medium text-popover-foreground">
                <Highlight text={entry.title} query={query} />
              </span>
            </span>
          )}
        </div>
        {onRemove ? null : (
          <ArrowRight
            aria-hidden="true"
            className="size-3.5 shrink-0 text-muted-foreground opacity-0 [stroke-width:2.571] group-data-highlighted:opacity-100 max-sm:hidden rtl:-scale-x-100"
          />
        )}
      </Autocomplete.Item>
      {onRemove ? (
        // For the pointer; the keyboard removes the highlighted one with Delete. Not an
        // element of the list, so the list holds only its options.
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          title="Remove from recent"
          onClick={() => onRemove(entry)}
          className="absolute inset-y-0 end-1 my-auto grid size-7 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-black/5 hover:text-foreground max-sm:size-10 max-sm:rounded-full dark:hover:bg-white/8"
        >
          <X {...iconProps} className="size-3.5 [stroke-width:2.571] max-sm:size-4 max-sm:[stroke-width:2.25]" />
        </button>
      ) : null}
    </div>
  )
}

function SearchPanel() {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [index, setIndex] = React.useState<SearchIndex | null>(null)
  const [failed, setFailed] = React.useState(false)
  const [recent, setRecent] = React.useState<SearchEntry[]>(() => readRecent())
  const highlighted = React.useRef<SearchEntry | undefined>(undefined)

  React.useEffect(() => {
    let live = true
    loadIndex().then(
      (value) => live && setIndex(value),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [])

  const groups = React.useMemo<SearchGroup[]>(() => {
    if (!index) return []
    if (query.trim()) return searchDocs(index, query)
    const start = index.pages.filter((page) => page.group === START_GROUP)
    return [
      ...(recent.length ? [{ label: RECENT_LABEL, items: recent }] : []),
      { label: START_GROUP, items: start },
    ]
  }, [index, query, recent])

  const open = (entry: SearchEntry) => {
    const next = [entry, ...recent.filter((item) => entryKey(item) !== entryKey(entry))]
    writeRecent(next)
    setRecent(next.slice(0, RECENT_MAX))
    landing = entry.href
    searchDialog.close()
    router.push(entry.href)
    focusLanding(entry.href)
  }

  const remove = (entry: SearchEntry) => {
    const next = recent.filter((item) => entryKey(item) !== entryKey(entry))
    writeRecent(next)
    setRecent(next)
  }

  const recentKeys = new Set(recent.map(entryKey))

  return (
    <Autocomplete.Root
      inline
      open
      items={groups}
      filteredItems={groups}
      value={query}
      onValueChange={setQuery}
      itemToStringValue={(entry: SearchEntry) => entry.title}
      autoHighlight="always"
      keepHighlight
      onItemHighlighted={(entry) => {
        highlighted.current = entry
      }}
    >
      {/* Its own form: Chrome groups every field outside a form into one, so the query
          and a docs example's filled password field made a "login" it offered to save. */}
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="flex h-14 shrink-0 items-center gap-3 border-b border-border ps-5 pe-4 max-sm:ps-4 max-sm:pe-2"
      >
        <Search aria-hidden="true" className="size-4 shrink-0 text-input-action [stroke-width:2.25]" />
        <Autocomplete.Input
          aria-label="Search docs"
          placeholder="Search docs"
          // A search field, never a username (with the form above): password managers
          // skip type="search" and these hints (1Password, LastPass, Bitwarden).
          type="search"
          name="docs-search"
          autoComplete="off"
          data-1p-ignore=""
          data-lpignore="true"
          data-bwignore=""
          onKeyDown={(event) => {
            // Delete takes the highlighted search out of Recent.
            const entry = highlighted.current
            if (event.key === "Delete" && !query && entry && recentKeys.has(entryKey(entry))) {
              event.preventDefault()
              remove(entry)
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-body text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:appearance-none"
        />
        <kbd aria-hidden="true" className={cn(keyCap, "max-sm:hidden")}>
          Esc
        </kbd>
        <DialogClose render={<Button variant="ghost" size="icon-lg" shape="pill" aria-label="Close search" className="sm:hidden" />}>
          <X {...iconProps} />
        </DialogClose>
      </form>
      <Autocomplete.List className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-2 empty:hidden">
        {groups.map((group) => (
          <Autocomplete.Group key={group.label} items={group.items} className="flex flex-col not-first:pt-2">
            <Autocomplete.GroupLabel className="flex min-h-7 items-center px-3 py-1.5 text-caption font-medium text-muted-foreground">
              {group.label}
            </Autocomplete.GroupLabel>
            <Autocomplete.Collection>
              {(entry: SearchEntry) => (
                <ResultItem
                  key={`${group.label}:${entryKey(entry)}`}
                  entry={entry}
                  query={query}
                  onOpen={open}
                  onRemove={group.label === RECENT_LABEL ? remove : undefined}
                />
              )}
            </Autocomplete.Collection>
          </Autocomplete.Group>
        ))}
      </Autocomplete.List>
      <Autocomplete.Empty className="flex flex-col items-center gap-1 px-6 py-10 text-center text-body-sm empty:hidden">
        {failed ? (
          <span className="text-muted-foreground">Search could not load. Check your connection and try again.</span>
        ) : index && query.trim() ? (
          <>
            <span className="font-medium text-popover-foreground">No results for “{query.trim()}”</span>
            <span className="text-muted-foreground">Try a component name, such as Select or Dialog.</span>
          </>
        ) : null}
      </Autocomplete.Empty>
      <div aria-hidden="true" className="flex h-11 shrink-0 items-center gap-4 border-t border-border px-5 text-caption text-muted-foreground max-sm:hidden">
        <span className="flex items-center gap-1.5">
          <kbd className={keyCap}>↑↓</kbd>Move
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className={keyCap}>↵</kbd>Open
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className={keyCap}>Esc</kbd>Close
        </span>
      </div>
    </Autocomplete.Root>
  )
}

/**
 * The docs search: one dialog for the whole page, opened by any SearchTrigger or
 * by ⌘K / Ctrl K. A dialog over the page from sm up, the whole screen below it.
 */
export function DocsSearch() {
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
        event.preventDefault()
        if (searchDialog.isOpen) searchDialog.close()
        else searchDialog.open(null)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  return (
    <Dialog handle={searchDialog}>
      <DialogContent
        showCloseButton={false}
        // Closed by opening a result: focus goes to the new content (focusLanding),
        // not back to the button. Closed any other way: back to the button.
        finalFocus={() => {
          const opened = landing !== null
          landing = null
          return !opened
        }}
        className={cn(
          "gap-0 overflow-hidden p-0",
          // From sm up: 560 wide, 112 from the top, as tall as its results allow.
          "sm:top-28 sm:max-h-[calc(100dvh-14rem)] sm:max-w-140 sm:translate-y-0",
          // A phone: the whole screen.
          "max-sm:inset-0 max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:ring-0",
        )}
      >
        <DialogTitle className="sr-only">Search docs</DialogTitle>
        <SearchPanel />
      </DialogContent>
    </Dialog>
  )
}

/** Fetches the index ahead, on the first sign someone is about to search. */
const warmUp = () => {
  loadIndex().catch(() => {})
}

/** The wide header field: a pill with the shortcut at its end. */
export function SearchField() {
  const shortcut = useShortcutLabel()
  return (
    <DialogTrigger
      handle={searchDialog}
      onPointerEnter={warmUp}
      onFocus={warmUp}
      aria-keyshortcuts="Meta+K Control+K"
      className="flex h-8 w-60 cursor-pointer items-center gap-2 rounded-full bg-soft ps-3 pe-1.5 text-body-sm text-muted-foreground shadow-soft outline-none hover:shadow-soft-hover focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-solid focus-visible:outline-ring forced-colors:border forced-colors:border-[ButtonBorder]"
    >
      <Search aria-hidden="true" className="size-4 shrink-0 text-input-action [stroke-width:2.25]" />
      <span className="flex-1 text-start">Search docs</span>
      <kbd aria-hidden="true" className={cn(keyCap, "rounded-full px-1.5")}>
        {shortcut}
      </kbd>
    </DialogTrigger>
  )
}

/** The phone and tablet bar's search icon. */
export function SearchIconButton({ className }: { className?: string }) {
  return (
    <DialogTrigger
      handle={searchDialog}
      onPointerEnter={warmUp}
      onFocus={warmUp}
      render={<Button variant="ghost" size="icon-lg" shape="pill" aria-label="Search docs" className={className} />}
    >
      <Search {...iconProps} />
    </DialogTrigger>
  )
}
