"use client"

import * as React from "react"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import NavigationMenuDemo from "@/components/examples/navigation-menu-demo"
import NavigationMenuDisabled from "@/components/examples/navigation-menu-disabled"
import NavigationMenuIcons from "@/components/examples/navigation-menu-icons"
import NavigationMenuInline from "@/components/examples/navigation-menu-inline"
import NavigationMenuNested from "@/components/examples/navigation-menu-nested"
import NavigationMenuPhone from "@/components/examples/navigation-menu-phone"
import NavigationMenuRouter from "@/components/examples/navigation-menu-router"
import NavigationMenuRtl from "@/components/examples/navigation-menu-rtl"
import NavigationMenuSizes from "@/components/examples/navigation-menu-sizes"
import NavigationMenuVertical from "@/components/examples/navigation-menu-vertical"

/** The open item kept in state: a button outside the menu opens Billing. */
function Controlled() {
  const [value, setValue] = React.useState<string | null>(null)
  return (
    <div className="flex flex-col items-start gap-3">
      <NavigationMenu aria-label="Account" value={value} onValueChange={(next) => setValue(next as string | null)}>
        <NavigationMenuList>
          <NavigationMenuItem value="billing">
            <NavigationMenuTrigger>Billing</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="w-48">
                <li>
                  <NavigationMenuLink href="#invoices">Invoices</NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="#plans">Plans</NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <button type="button" className="text-body-sm underline" onClick={() => setValue("billing")}>
        Show billing
      </button>
      <output className="text-body-sm text-muted-foreground">open: {value ?? "none"}</output>
    </div>
  )
}

/** A panel's links stay in the HTML while closed, for search engines. */
function KeepMounted() {
  return (
    <NavigationMenu aria-label="Company">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>About</NavigationMenuTrigger>
          <NavigationMenuContent keepMounted>
            <ul className="w-48">
              <li>
                <NavigationMenuLink href="#story">Our story</NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#careers">Careers</NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

/** Above the row, 16 away: the strip over the gap is as deep as the gap. */
function AboveFar() {
  return (
    <NavigationMenu aria-label="Footer" side="top" sideOffset={16}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Legal</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="w-48">
              <li>
                <NavigationMenuLink href="#terms">Terms</NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#privacy">Privacy</NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

const variants: [string, React.ComponentType][] = [
  ["demo", NavigationMenuDemo],
  ["icons", NavigationMenuIcons],
  ["sizes", NavigationMenuSizes],
  ["router", NavigationMenuRouter],
  ["vertical", NavigationMenuVertical],
  ["rtl", NavigationMenuRtl],
  ["nested", NavigationMenuNested],
  ["inline", NavigationMenuInline],
  ["disabled", NavigationMenuDisabled],
  ["phone", NavigationMenuPhone],
  ["controlled", Controlled],
  ["keep mounted", KeepMounted],
  ["above, far", AboveFar],
]

/** Every variant on one page, for the kitchen sink, axe and ARIA snapshot specs. */
export function NavigationMenuKitchenSink() {
  return (
    <div className="flex flex-col gap-10">
      {variants.map(([name, Variant]) => (
        <section key={name} aria-label={name} data-variant={name} className={name === "above, far" ? "pt-28" : undefined}>
          <Variant />
        </section>
      ))}
    </div>
  )
}
