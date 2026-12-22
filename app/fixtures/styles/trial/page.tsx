import { Button as YolkButton } from "@/components/ui/button"
import { Button } from "@/components/styles/trial/button"
import "@/components/styles/trial/tokens.css"

const variants = ["default", "secondary", "outline", "soft", "ghost", "destructive"] as const

// The trial style beside Yolk's own file. The tokens belong to the page, so both read them.
export default function Page() {
  return (
    <div data-style="trial" className="grid gap-6">
      {([["trial", Button], ["yolk", YolkButton]] as const).map(([name, Part]) => (
        <section key={name} aria-label={name} className="flex flex-wrap gap-3">
          {variants.map((variant) => (
            <Part key={variant} variant={variant}>
              {variant}
            </Part>
          ))}
          <Part size="xs">xs</Part>
          <Part disabled>disabled</Part>
          <Part className="rounded-full bg-destructive">own class</Part>
        </section>
      ))}
    </div>
  )
}
