import { Field, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const timezones = [
  "Africa/Cairo", "Africa/Lagos", "America/Chicago", "America/Los_Angeles", "America/New_York",
  "America/Sao_Paulo", "Asia/Dubai", "Asia/Kolkata", "Asia/Shanghai", "Asia/Singapore", "Asia/Tokyo",
  "Australia/Sydney", "Europe/Berlin", "Europe/London", "Europe/Madrid", "Europe/Paris",
  "Pacific/Auckland",
].map((zone) => ({ label: zone.replace("_", " "), value: zone }))

/** A list taller than the screen scrolls; with a mouse, arrows at the ends scroll it on hover. */
export default function SelectScrollable() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Timezone</FieldLabel>
      <Select items={timezones} defaultValue="Europe/London">
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {timezones.map((zone) => (
            <SelectItem key={zone.value} value={zone.value}>
              {zone.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}
