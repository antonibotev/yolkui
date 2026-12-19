import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"

/** A drawer opened from a drawer: the first one steps back and dims, and comes forward again when the second closes. */
export default function DrawerNested() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Edit profile</DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Edit profile</DrawerTitle>
            <DrawerDescription>Change your name, your photo or your account.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <Drawer>
              <DrawerTrigger render={<Button variant="destructive" />}>Delete account</DrawerTrigger>
              <DrawerContent>
                <div className="mx-auto flex w-full max-w-sm flex-col">
                  <DrawerHeader>
                    <DrawerTitle>Delete your account?</DrawerTitle>
                    <DrawerDescription>Your projects and files go with it. You cannot undo this.</DrawerDescription>
                  </DrawerHeader>
                  <DrawerFooter>
                    <DrawerClose render={<Button variant="destructive" />}>Delete account</DrawerClose>
                    <DrawerClose render={<Button variant="outline" />}>Keep it</DrawerClose>
                  </DrawerFooter>
                </div>
              </DrawerContent>
            </Drawer>
            <DrawerClose render={<Button variant="outline" />}>Done</DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
