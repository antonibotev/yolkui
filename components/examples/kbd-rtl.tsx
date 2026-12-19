import { Kbd, KbdGroup } from "@/components/ui/kbd"

/**
 * Key names stay as the keyboard prints them, and a group marked dir="ltr" keeps
 * Ctrl before K inside right-to-left text. The text is Arabic (lang="ar"), as in
 * a real RTL app.
 */
export default function KbdRtl() {
  return (
    // "Press Ctrl + K to open search."
    <p dir="rtl" lang="ar" className="font-sans text-body-sm text-muted-foreground">
      اضغط{" "}
      <KbdGroup dir="ltr" lang="en">
        <Kbd>Ctrl</Kbd>
        <span>+</span>
        <Kbd>K</Kbd>
      </KbdGroup>{" "}
      لفتح البحث.
    </p>
  )
}
