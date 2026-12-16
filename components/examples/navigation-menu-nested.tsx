import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

/**
 * A second level: a NavigationMenu inside a panel. Its items are rows of the panel,
 * and a trigger among them opens its own panel beside it.
 */
export default function NavigationMenuNested() {
  return (
    <NavigationMenu aria-label="Help">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Handbook</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenu className="w-56">
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuLink href="#welcome">Welcome</NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>Styling</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="w-48">
                      <li>
                        <NavigationMenuLink href="#tokens">Tokens</NavigationMenuLink>
                      </li>
                      <li>
                        <NavigationMenuLink href="#dark-mode">Dark mode</NavigationMenuLink>
                      </li>
                      <li>
                        <NavigationMenuLink href="#radius">Radius</NavigationMenuLink>
                      </li>
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>Accessibility</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="w-48">
                      <li>
                        <NavigationMenuLink href="#keyboard">Keyboard</NavigationMenuLink>
                      </li>
                      <li>
                        <NavigationMenuLink href="#screen-readers">Screen readers</NavigationMenuLink>
                      </li>
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#changelog">Changelog</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
