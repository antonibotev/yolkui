"use client"

import * as React from "react"
import Link from "next/link"
import { Dialog } from "@base-ui/react/dialog"
import { Menu, X } from "lucide-react"
import { YolkMark } from "@/components/logo"
import { Button, ButtonLink } from "@/components/ui/button"
import { DocsSidebarNav, DocsTopNav } from "@/components/docs/docs-nav-links"
import { DocsSearch, SearchField, SearchIconButton } from "@/components/docs/docs-search"
import { GITHUB_URL, PAPER_OPEN, PAPER_URL } from "@/lib/docs-nav"
import { ElyxIcon, GitHubIcon, iconProps, PaperIcon } from "@/components/docs/icons"
import { ThemeButton, ThemeSwitch } from "@/components/docs/theme-button"
import { Avatar, AvatarImage } from "@/components/ui/avatar"
import { authorPhoto } from "@/components/docs/author-photo"
import { pageBackground, siteTokens } from "@/components/docs/page-background"
import styles from "@/components/docs/site-header.module.css"
import { cn } from "@/lib/utils"

function Wordmark() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 rounded-md text-label text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <YolkMark className="size-6" />
      Yolk UI
    </Link>
  )
}

function GitHubLink() {
  return (
    <ButtonLink
      href={GITHUB_URL}
      target="_blank"
      rel="noopener noreferrer"
      variant="ghost"
      size="icon-sm"
      shape="pill"
      aria-label="YolkUI on GitHub"
    >
      <GitHubIcon />
    </ButtonLink>
  )
}

/** The author's photo and X handle, as one link to the X profile; ghost like the top links, the photo 4 from the pill's edge. */
function AuthorLink() {
  return (
    <ButtonLink
      href="https://x.com/Sinote"
      target="_blank"
      rel="noopener noreferrer"
      variant="ghost"
      size="sm"
      shape="pill"
      className="ps-1"
    >
      <Avatar size="sm" aria-hidden="true">
        <AvatarImage src={authorPhoto} alt="" loading="eager" />
      </Avatar>
      @Sinote
    </ButtonLink>
  )
}

/** The whole Paper design file; a component page links to its own page beside Copy page. */
function PaperLink() {
  if (!PAPER_OPEN) {
    return (
      <Button disabled variant="ghost" size="icon-sm" shape="pill" aria-label="YolkUI in Paper" title="Paper is coming soon">
        <PaperIcon />
      </Button>
    )
  }
  return (
    <ButtonLink
      href={PAPER_URL}
      target="_blank"
      rel="noopener noreferrer"
      variant="ghost"
      size="icon-sm"
      shape="pill"
      aria-label="YolkUI in Paper"
    >
      <PaperIcon />
    </ButtonLink>
  )
}

/** The page that sets up Elyx, the design editor that draws YolkUI's components. */
function ElyxLink() {
  return (
    <ButtonLink href="/docs/elyx" variant="ghost" size="icon-sm" shape="pill" aria-label="YolkUI in Elyx">
      <ElyxIcon />
    </ButtonLink>
  )
}

// Phone and tablet bar buttons: a 24px icon (Lucide's own 2px line at 24) in a 48px
// target, the size a thumb needs. Important, as Button sizes its own icons.
const touchIcon = "size-12 [&_svg]:size-6! [&_svg]:[stroke-width:2]!"

/** Below lg the sidebar lives in a full-screen dialog under the menu button. */
function MobileMenu() {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger render={<Button variant="ghost" size="icon-lg" shape="pill" aria-label="Menu" className={touchIcon} />}>
        <Menu {...iconProps} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup className={cn("fixed inset-0 z-50 flex flex-col overflow-y-auto outline-none", pageBackground, siteTokens)}>
          <div className="flex h-14 shrink-0 items-center justify-between ps-4 pe-2">
            <Dialog.Title className="text-label text-foreground">Menu</Dialog.Title>
            <div className="flex items-center">
              <ThemeButton size="icon-lg" className={touchIcon} />
              <Dialog.Close render={<Button variant="ghost" size="icon-lg" shape="pill" aria-label="Close menu" className={touchIcon} />}>
                <X {...iconProps} />
              </Dialog.Close>
            </div>
          </div>
          <div className="flex flex-col gap-10 px-1 pt-2 pb-10">
            <DocsSidebarNav onNavigate={() => setOpen(false)} />
            <div className="px-3">
              <Link
                href="/playground"
                onClick={() => setOpen(false)}
                className="block rounded-full px-3 py-1.5 text-body-sm text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
              >
                Playground
              </Link>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 forced-colors:bg-[Canvas]">
      {/* The header's fill: 85% page colour with a progressive blur, fading out over
          48px below it (site-header.module.css). It never takes clicks. */}
      <div aria-hidden="true" className={styles.backdrop}>
        <div className={styles.blur2} />
        <div className={styles.blur3} />
        <div className={styles.blur4} />
        <div className={styles.tint} />
      </div>
      {/* lg and up: logo, links, search, GitHub, Paper, Elyx, the author, theme. */}
      <div className="hidden h-16 items-center justify-between px-6 lg:flex">
        <div className="flex items-center gap-6">
          <Wordmark />
          <DocsTopNav />
        </div>
        <div className="flex items-center gap-2">
          <SearchField />
          <GitHubLink />
          <PaperLink />
          <ElyxLink />
          <AuthorLink />
          <ThemeSwitch />
        </div>
      </div>
      {/* Phone and tablet: logo, search, menu (the theme switch is in the menu). */}
      <div className="flex h-14 items-center justify-between ps-4 pe-2 lg:hidden">
        <Wordmark />
        <div className="flex items-center">
          <SearchIconButton className={touchIcon} />
          <MobileMenu />
        </div>
      </div>
      <DocsSearch />
    </header>
  )
}
