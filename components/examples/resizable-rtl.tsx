import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

/** Under dir="rtl" the first panel sits on the right. The arrow keys move the line the way they point. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function ResizableRtl() {
  return (
    <div dir="rtl" lang="ar" className="h-48 w-full max-w-xl overflow-hidden rounded-lg border border-border">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="30%" minSize="20%">
          {/* "Sidebar" */}
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">الشريط الجانبي</div>
        </ResizablePanel>
        {/* "Resize sidebar" */}
        <ResizableHandle withHandle aria-label="تغيير حجم الشريط الجانبي" />
        <ResizablePanel minSize="30%">
          {/* "Content" */}
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">المحتوى</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
