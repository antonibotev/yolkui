import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

const product = [
  { title: "Analytics", description: "See who visits and what they do.", href: "#analytics" },
  { title: "Automations", description: "Run the repeated work by itself.", href: "#automations" },
  { title: "Integrations", description: "Connect the tools you already use.", href: "#integrations" },
  { title: "Security", description: "Sign-in, roles and an audit log.", href: "#security" },
]

const solutions = [
  { title: "For startups", description: "Start free, grow when you do.", href: "#startups" },
  { title: "For enterprise", description: "Security and support at scale.", href: "#enterprise" },
]

/**
 * Two items that open a panel and two plain links. One panel serves both items: it
 * moves and resizes as the pointer goes from one to the other. `active` marks the
 * page you are on.
 */
export default function NavigationMenuDemo() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-72 sm:w-[32.5rem] sm:grid-cols-2">
              {product.map((link) => (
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
        <NavigationMenuItem>
          <NavigationMenuTrigger>Solutions</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="w-72">
              {solutions.map((link) => (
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
        <NavigationMenuItem>
          <NavigationMenuLink href="#pricing" active>
            Pricing
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#docs">Docs</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
