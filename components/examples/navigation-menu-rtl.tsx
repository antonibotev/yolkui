"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

/**
 * In a right-to-left page the row starts at the right, the panel opens from the
 * item's right edge and the arrow keys turn around. The app sets dir="rtl" and
 * wraps its root in DirectionProvider, which also turns the panel (it is drawn
 * outside this box). The text is Arabic; lang is repeated on the panel's list.
 */
export default function NavigationMenuRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        {/* Main: Product (Analytics, Automations), Pricing, Docs */}
        <NavigationMenu aria-label="التنقل الرئيسي">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>المنتج</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul lang="ar" className="w-72">
                  <li>
                    <NavigationMenuLink href="#analytics-ar">
                      <span className="font-medium">التحليلات</span>
                      <span className="text-muted-foreground">اعرف من يزور موقعك وماذا يفعل.</span>
                    </NavigationMenuLink>
                  </li>
                  <li>
                    <NavigationMenuLink href="#automations-ar">
                      <span className="font-medium">الأتمتة</span>
                      <span className="text-muted-foreground">دع العمل المتكرر يعمل وحده.</span>
                    </NavigationMenuLink>
                  </li>
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#pricing-ar" active>
                الأسعار
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#docs-ar">المستندات</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </DirectionProvider>
  )
}
