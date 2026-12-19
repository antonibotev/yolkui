import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/** The fields most people need show; the rest wait behind "Advanced settings". */
export default function CollapsibleSettings() {
  return (
    <form className="flex w-full max-w-sm flex-col gap-4">
      <Field>
        <FieldLabel htmlFor="collapsible-name">Project name</FieldLabel>
        <Input id="collapsible-name" defaultValue="Website redesign" />
      </Field>
      <Collapsible className="flex flex-col items-start gap-4">
        <CollapsibleTrigger render={<Button type="button" variant="ghost" size="sm" className="-ms-3.5" />}>
          Advanced settings
          <ChevronDown className="transition-transform duration-150 ease-out in-aria-expanded:rotate-180 motion-reduce:transition-none" />
        </CollapsibleTrigger>
        <CollapsibleContent className="w-full">
          <div className="flex flex-col gap-4">
            <Field>
              <FieldLabel htmlFor="collapsible-branch">Production branch</FieldLabel>
              <Input id="collapsible-branch" defaultValue="main" />
            </Field>
            <Field>
              <FieldLabel htmlFor="collapsible-command">Build command</FieldLabel>
              <Input id="collapsible-command" defaultValue="npm run build" className="font-mono" />
              <FieldDescription>Runs on every push to the production branch.</FieldDescription>
            </Field>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </form>
  )
}
