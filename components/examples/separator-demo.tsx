import { Separator } from "@/components/ui/separator"

export default function SeparatorDemo() {
  return (
    <div className="flex max-w-sm flex-col gap-4 font-sans text-label">
      <div className="flex flex-col gap-1">
        <div className="font-medium text-foreground">YolkUI</div>
        <div className="text-muted-foreground">Components you copy into your project and own.</div>
      </div>
      <Separator />
      <div className="text-muted-foreground">Built on Base UI and Tailwind CSS v4.</div>
    </div>
  )
}
