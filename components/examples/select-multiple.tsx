import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const languages = [
  { label: "JavaScript", value: "javascript" },
  { label: "TypeScript", value: "typescript" },
  { label: "Python", value: "python" },
  { label: "Rust", value: "rust" },
  { label: "Go", value: "go" },
]

/** With multiple, the trigger shows the first choice and how many more. */
export default function SelectMultiple() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Languages</FieldLabel>
      <Select items={languages} multiple defaultValue={["javascript", "typescript"]} name="languages">
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select languages" />
        </SelectTrigger>
        <SelectContent>
          {languages.map((language) => (
            <SelectItem key={language.value} value={language.value}>
              {language.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>Pick any you work in.</FieldDescription>
    </Field>
  )
}
