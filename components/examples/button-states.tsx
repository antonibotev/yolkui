import { ChevronRight, Plus } from "lucide-react"
import { Button, ButtonLink } from "@/components/ui/button"

export default function ButtonStates() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading loadingText="Saving changes">Save changes</Button>
      <Button variant="destructive" loading loadingText="Deleting project">
        Delete project
      </Button>
      <Button variant="outline" loading loadingText="Adding item">
        <Plus />
        Add item
        <ChevronRight />
      </Button>
      <Button variant="outline">Delete {3} files</Button>
      <Button disabled>Can&rsquo;t publish yet</Button>
      <Button variant="outline" disabled>Disabled, still focusable</Button>
      <Button variant="outline" aria-invalid>Invalid outline</Button>
      <Button variant="soft" aria-invalid>Invalid soft</Button>
      <Button aria-invalid>Invalid</Button>
      <Button className="w-full">Full width — className, not a prop</Button>
      <ButtonLink href="#installation" variant="outline">
        <Plus />
        Link, not a button
      </ButtonLink>
    </div>
  )
}
