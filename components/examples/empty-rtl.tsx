import { FolderOpen } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

/** Everything is centred, so right to left changes only the order of the buttons. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function EmptyRtl() {
  return (
    <Empty dir="rtl" lang="ar">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderOpen />
        </EmptyMedia>
        {/* "No projects yet" */}
        <EmptyTitle render={<h3 />}>لا توجد مشاريع بعد</EmptyTitle>
        {/* "You have not created a project. Start with a new one." */}
        <EmptyDescription>لم تنشئ أي مشروع حتى الآن. ابدأ بمشروع جديد.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex flex-wrap justify-center gap-3">
          {/* "Create project" · "Import project" */}
          <Button>إنشاء مشروع</Button>
          <Button variant="outline">استيراد مشروع</Button>
        </div>
      </EmptyContent>
    </Empty>
  )
}
