import { Input, PasswordInput, SearchInput } from "@/components/ui/input"

/** A search field with a clear button, a password with a show/hide toggle, a unit. */
export default function InputAddons() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <SearchInput placeholder="Search components" aria-label="Search components" defaultValue="Button group" className="w-60" />
      <PasswordInput autoComplete="current-password" defaultValue="correct horse" aria-label="Password" className="w-60" />
      <Input
        type="number"
        defaultValue={72}
        aria-label="Weight"
        className="w-36"
        trailing={<span className="font-mono text-body-sm text-muted-foreground">kg</span>}
      />
    </div>
  )
}
