"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

/**
 * Right to left: align="start" lines the popover up with the trigger's right edge and
 * the labels sit on the right, on their own (DirectionProvider and logical
 * properties). dir and lang go on the content too, since it is portaled out of the
 * RTL box; an RTL app sets them once on <html>.
 */
export default function PopoverRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        <Popover>
          {/* Dimensions */}
          <PopoverTrigger render={<Button variant="outline" />}>الأبعاد</PopoverTrigger>
          {/* Dimensions / Set the size of the layer. / Width · Height */}
          <PopoverContent align="start" dir="rtl" lang="ar">
            <PopoverHeader>
              <PopoverTitle>الأبعاد</PopoverTitle>
              <PopoverDescription>اضبط حجم الطبقة.</PopoverDescription>
            </PopoverHeader>
            <div className="flex flex-col gap-3">
              <Field orientation="horizontal" className="items-center *:data-[slot=field-label]:flex-none">
                <FieldLabel htmlFor="popover-rtl-width" className="w-24">
                  العرض
                </FieldLabel>
                <Input id="popover-rtl-width" size="sm" defaultValue="100%" dir="ltr" />
              </Field>
              <Field orientation="horizontal" className="items-center *:data-[slot=field-label]:flex-none">
                <FieldLabel htmlFor="popover-rtl-height" className="w-24">
                  الارتفاع
                </FieldLabel>
                <Input id="popover-rtl-height" size="sm" defaultValue="25px" dir="ltr" />
              </Field>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </DirectionProvider>
  )
}
