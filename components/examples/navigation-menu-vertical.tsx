import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

/**
 * A column, for a sidebar: the panel opens beside the item, the chevrons point
 * there, and the arrow keys go up and down.
 */
export default function NavigationMenuVertical() {
  return (
    <NavigationMenu orientation="vertical" aria-label="Sidebar" className="w-44 max-w-none">
      <NavigationMenuList className="w-full">
        <NavigationMenuItem>
          <NavigationMenuLink href="#overview" active>
            Overview
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Projects</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="w-48">
              <li>
                <NavigationMenuLink href="#atlas">Atlas</NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#beacon">Beacon</NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#all">All projects</NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Team</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="w-48">
              <li>
                <NavigationMenuLink href="#members">Members</NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#roles">Roles</NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
