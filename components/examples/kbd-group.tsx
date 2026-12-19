import { Kbd, KbdGroup } from "@/components/ui/kbd"

/** A key combination inside a sentence: the group keeps its keys on one line. */
export default function KbdGroupExample() {
  return (
    <p className="font-sans text-body-sm text-muted-foreground">
      Press{" "}
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <span>+</span>
        <Kbd>K</Kbd>
      </KbdGroup>{" "}
      to open search, then{" "}
      <KbdGroup>
        <Kbd>G</Kbd>
        <Kbd>S</Kbd>
      </KbdGroup>{" "}
      to go to Settings.
    </p>
  )
}
