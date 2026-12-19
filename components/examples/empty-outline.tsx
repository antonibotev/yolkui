import { CloudUpload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

/** `border` draws the dashed edge: the look of a place where you can drop or add something. */
export default function EmptyOutline() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CloudUpload />
        </EmptyMedia>
        <EmptyTitle render={<h3 />}>No files uploaded</EmptyTitle>
        <EmptyDescription>Upload a file to share it with your team. PDF, PNG and CSV up to 20 MB.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm">
          Upload a file
        </Button>
      </EmptyContent>
    </Empty>
  )
}
