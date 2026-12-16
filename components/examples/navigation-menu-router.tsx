import Link from "next/link"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

/**
 * A router's link through render, so a page changes without a reload. A link in a
 * panel closes the menu on a click, so it is not left open over the next page.
 */
export default function NavigationMenuRouter() {
  return (
    <NavigationMenu aria-label="Docs">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Get started</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="w-72">
              <li>
                <NavigationMenuLink render={<Link href="/docs/installation" />}>
                  <span className="font-medium">Installation</span>
                  <span className="text-muted-foreground">Add YolkUI to a project.</span>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink render={<Link href="/docs/cli" />}>
                  <span className="font-medium">CLI</span>
                  <span className="text-muted-foreground">Add components from the terminal.</span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink render={<Link href="/docs/components/button" />}>Components</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
