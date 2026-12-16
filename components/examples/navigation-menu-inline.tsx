import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPanel,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

const audiences = [
  {
    value: "developers",
    label: "Developers",
    links: [
      { title: "API reference", description: "Every endpoint, with examples.", href: "#api-reference" },
      { title: "Docs", description: "Guides to build your first project.", href: "#guides-inline" },
      { title: "Changelog", description: "What shipped this week.", href: "#changelog-inline" },
    ],
  },
  {
    value: "design",
    label: "Design systems",
    links: [
      { title: "Tokens", description: "One source for color, type and space.", href: "#tokens-inline" },
      { title: "Theming", description: "Your brand on every component.", href: "#theming-inline" },
    ],
  },
  {
    value: "startups",
    label: "Startups",
    links: [
      { title: "Pricing", description: "Start free, grow when you do.", href: "#pricing-inline" },
      { title: "Templates", description: "A head start for common pages.", href: "#templates-inline" },
    ],
  },
]

/**
 * A second level that stays in the same panel: inline on the nested menu, a
 * NavigationMenuPanel after its list, and a defaultValue so one row is always chosen.
 * The rows sit beside their links from the md breakpoint up, and above them on a phone.
 */
export default function NavigationMenuInline() {
  return (
    <NavigationMenu aria-label="Site sections">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenu inline defaultValue="developers" className="md:w-[29rem]">
              <NavigationMenuList className="md:min-w-42">
                {audiences.map((audience) => (
                  <NavigationMenuItem key={audience.value} value={audience.value}>
                    <NavigationMenuTrigger>{audience.label}</NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <ul>
                        {audience.links.map((link) => (
                          <li key={link.title}>
                            <NavigationMenuLink href={link.href}>
                              <span className="font-medium">{link.title}</span>
                              <span className="text-muted-foreground">{link.description}</span>
                            </NavigationMenuLink>
                          </li>
                        ))}
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
              <NavigationMenuPanel />
            </NavigationMenu>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#pricing-top">Pricing</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
