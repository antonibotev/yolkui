"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList } from "@/components/ui/autocomplete"
import { Field, FieldLabel } from "@/components/ui/field"

// "Cairo", "Dubai", "Riyadh", "Amman", "Beirut", "Tunis"
const cities = ["القاهرة", "دبي", "الرياض", "عمّان", "بيروت", "تونس"]

/**
 * Inside a DirectionProvider the × sits at the left end of the field and the list
 * lines up with the field's right edge. The text is Arabic (lang="ar"), as in a
 * real RTL app.
 */
export default function AutocompleteRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar" className="w-full max-w-xs">
        <Field>
          {/* "City" */}
          <FieldLabel>المدينة</FieldLabel>
          <Autocomplete items={cities}>
            {/* "Start typing…" */}
            <AutocompleteInput placeholder="ابدأ الكتابة…" />
            <AutocompleteContent dir="rtl" lang="ar">
              {/* "No city matches." */}
              <AutocompleteEmpty>لا توجد مدينة مطابقة.</AutocompleteEmpty>
              <AutocompleteList>
                {(city: string) => (
                  <AutocompleteItem key={city} value={city}>
                    {city}
                  </AutocompleteItem>
                )}
              </AutocompleteList>
            </AutocompleteContent>
          </Autocomplete>
        </Field>
      </div>
    </DirectionProvider>
  )
}
