"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const sizes = [
  { size: "xs", label: "xs · 28" },
  { size: "sm", label: "sm · 32" },
  { size: "default", label: "default · 36" },
  { size: "lg", label: "lg · 40" },
] as const

const languages = [
  { label: "English", value: "en" },
  { label: "German", value: "de" },
  { label: "French", value: "fr" },
]

/** Input's heights and pill; each item is 4px shorter than its field. */
export default function ComboboxSizes() {
  return (
    <div className="space-y-3">
      {sizes.map(({ size, label }) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{label}</span>
          {(["default", "pill"] as const).map((shape) => (
            <Combobox key={shape} items={languages}>
              <ComboboxInput
                size={size}
                shape={shape}
                placeholder="Language"
                aria-label={`Language, ${size}${shape === "pill" ? " pill" : ""}`}
                className="w-44"
              />
              <ComboboxContent>
                <ComboboxEmpty>No language found.</ComboboxEmpty>
                <ComboboxList>
                  {(item: (typeof languages)[number]) => (
                    <ComboboxItem key={item.value} value={item}>
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          ))}
        </div>
      ))}
    </div>
  )
}
