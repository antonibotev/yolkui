import { BookOpen, LifeBuoy, Newspaper, Terminal } from "lucide-react"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

/**
 * Short links with an icon: one line each. A link in a panel stacks its children,
 * so `flex-row items-center gap-2` puts the icon beside the text.
 */
export default function NavigationMenuIcons() {
  return (
    <NavigationMenu aria-label="Secondary">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="w-48">
              <li>
                <NavigationMenuLink href="#guides" className="flex-row items-center gap-2">
                  <BookOpen />
                  Guides
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#api" className="flex-row items-center gap-2">
                  <Terminal />
                  API reference
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#changelog" className="flex-row items-center gap-2">
                  <Newspaper />
                  Changelog
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#support" className="flex-row items-center gap-2">
                  <LifeBuoy />
                  Support
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#blog">Blog</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
