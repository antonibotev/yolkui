import type { ComponentProps, ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

const country = (look: Pick<ComponentProps<typeof NativeSelect>, "variant" | "size" | "shape" | "aria-invalid">) => (
  <NativeSelect {...look} defaultValue="ch" aria-label="Country" className="w-70">
    <NativeSelectOption value="ch">Switzerland</NativeSelectOption>
  </NativeSelect>
)

const samples: Record<string, ReactNode> = {
  soft: country({}),
  outline: country({ variant: "outline" }),
  secondary: country({ variant: "secondary" }),
  placeholder: (
    // Elyx doesn't see that the disabled option is chosen, so the muted color is set here.
    <NativeSelect defaultValue="" aria-label="Time zone" className="w-70 [&_select]:text-muted-foreground">
      <NativeSelectOption value="" disabled>
        Select a timezone
      </NativeSelectOption>
    </NativeSelect>
  ),
  xs: country({ size: "xs" }),
  sm: country({ size: "sm" }),
  lg: country({ size: "lg" }),
  pill: country({ shape: "pill" }),
  "soft-invalid": country({ "aria-invalid": true }),
  "outline-invalid": country({ variant: "outline", "aria-invalid": true }),
  "secondary-invalid": country({ variant: "secondary", "aria-invalid": true }),
  "group-soft": (
    <ButtonGroup aria-label="Amount" className="w-70">
      <NativeSelect aria-label="Currency" defaultValue="EUR">
        <NativeSelectOption value="EUR">EUR</NativeSelectOption>
      </NativeSelect>
      <Input defaultValue="100.00" aria-label="Amount" />
    </ButtonGroup>
  ),
  "group-outline": (
    <ButtonGroup aria-label="Export">
      <NativeSelect variant="outline" aria-label="Format" defaultValue="csv">
        <NativeSelectOption value="csv">CSV</NativeSelectOption>
      </NativeSelect>
      <Button variant="outline">Export</Button>
    </ButtonGroup>
  ),
}

export function NativeSelectSample({ sample = "soft" }: { sample?: string }) {
  return samples[sample]
}
