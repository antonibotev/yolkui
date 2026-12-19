import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

/** showCloseButton={false} drops the × in the corner. The footer then holds the way out. */
export default function SheetNoCloseButton() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Review terms</SheetTrigger>
      <SheetContent showCloseButton={false}>
        <SheetHeader>
          <SheetTitle>Terms of service</SheetTitle>
          <SheetDescription>Read them, then accept or decline to go on.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose render={<Button />}>Accept</SheetClose>
          <SheetClose render={<Button variant="outline" />}>Decline</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
