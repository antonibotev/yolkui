import { ArrowUpRight, FolderOpen } from "lucide-react"

import { Button, ButtonLink } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export default function EmptyDemo() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderOpen />
        </EmptyMedia>
        <EmptyTitle render={<h3 />}>No projects yet</EmptyTitle>
        <EmptyDescription>You have not created a project. Start with a new one or bring one in from a file.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex flex-wrap justify-center gap-3">
          <Button>Create project</Button>
          <Button variant="outline">Import project</Button>
        </div>
        <ButtonLink href="#" variant="link" size="sm">
          Learn more <ArrowUpRight />
        </ButtonLink>
      </EmptyContent>
    </Empty>
  )
}
