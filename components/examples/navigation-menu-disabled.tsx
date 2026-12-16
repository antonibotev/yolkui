import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled trigger fades to 60% and opens nothing, but stays focusable, so a
 * tooltip can say why, on hover and on focus. Phones never see a tooltip, so keep
 * the reason short and not essential.
 */
export default function NavigationMenuDisabled() {
  return (
    <NavigationMenu aria-label="Workspace">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink href="#projects">Projects</NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <Tooltip>
            <TooltipTrigger render={<NavigationMenuTrigger disabled />}>Reports</TooltipTrigger>
            <TooltipContent>Available on the Business plan</TooltipContent>
          </Tooltip>
          <NavigationMenuContent>
            <ul className="w-48">
              <li>
                <NavigationMenuLink href="#usage">Usage</NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#settings">Settings</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
