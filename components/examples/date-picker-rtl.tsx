"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"
import { defaultDateLib } from "react-day-picker"
import { ar } from "react-day-picker/locale"

import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldLabel } from "@/components/ui/field"

/**
 * An Arabic page: the date starts on the right with the day, the calendar button sits
 * at the left end, and the calendar's week starts on the right (Base UI's
 * DirectionProvider). The field takes a language tag; the calendar takes the locale's
 * names from react-day-picker.
 */
export default function DatePickerRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        <Field>
          {/* "Start date" */}
          <FieldLabel>تاريخ البدء</FieldLabel>
          <DatePicker
            locale="ar-EG"
            defaultValue="2026-11-02"
            // "Choose a date"
            messages={{ open: "اختر تاريخًا" }}
            calendar={{
              locale: ar,
              formatters: { formatWeekdayName: (day, options, dateLib) => (dateLib ?? defaultDateLib).format(day, "EEEEE") },
            }}
          />
        </Field>
      </div>
    </DirectionProvider>
  )
}
