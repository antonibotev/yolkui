"use client"

import * as React from "react"
import { Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { cn } from "@/lib/utils"

const product = [
  { title: "Analytics", href: "#analytics-phone" },
  { title: "Automations", href: "#automations-phone" },
  { title: "Integrations", href: "#integrations-phone" },
]

const pages = [
  { title: "Pricing", href: "#pricing-phone" },
  { title: "Docs", href: "#docs-phone" },
]

/**
 * One list of links, shown two ways: the row from the md breakpoint up, and below it
 * a menu button that opens the same links in a dialog, each one closing it. Narrow
 * the window to see the button.
 */
export default function NavigationMenuPhone() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <NavigationMenu aria-label="Site" className="hidden md:flex">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Product</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="w-48">
                {product.map((link) => (
                  <li key={link.title}>
                    <NavigationMenuLink href={link.href}>{link.title}</NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          {pages.map((link) => (
            <NavigationMenuItem key={link.title}>
              <NavigationMenuLink href={link.href}>{link.title}</NavigationMenuLink>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden" />}>
          <Menu />
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Menu</DialogTitle>
          </DialogHeader>
          <nav aria-label="Site, on a phone">
            <p className="px-4 pb-1 text-caption font-medium text-muted-foreground">Product</p>
            <ul className="flex flex-col">
              {[...product, ...pages].map((link, index) => (
                <li key={link.title} className={cn(index === product.length && "mt-3 border-t border-border pt-3")}>
                  {/* A real link, so it opens in a new tab too; the click closes the dialog. */}
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={navigationMenuTriggerStyle({ className: "w-full justify-start" })}
                  >
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </DialogContent>
      </Dialog>
    </>
  )
}
