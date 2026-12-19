import { Kbd, KbdGroup } from "@/components/ui/kbd"

export default function KbdDemo() {
  return (
    <div className="flex flex-col items-start gap-4">
      <KbdGroup>
        <Kbd>
          <span aria-hidden="true">⌘</span>
          <span className="sr-only">Command</span>
        </Kbd>
        <Kbd>
          <span aria-hidden="true">⇧</span>
          <span className="sr-only">Shift</span>
        </Kbd>
        <Kbd>
          <span aria-hidden="true">⌥</span>
          <span className="sr-only">Option</span>
        </Kbd>
        <Kbd>
          <span aria-hidden="true">⌃</span>
          <span className="sr-only">Control</span>
        </Kbd>
      </KbdGroup>
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <span>+</span>
        <Kbd>B</Kbd>
      </KbdGroup>
    </div>
  )
}
