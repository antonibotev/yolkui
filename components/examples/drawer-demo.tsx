"use client"

import * as React from "react"
import { Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"

/** A bottom sheet with a small task in it: a number to set, then Save or Cancel. */
export default function DrawerDemo() {
  const [goal, setGoal] = React.useState(350)

  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Set a goal</DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Move goal</DrawerTitle>
            <DrawerDescription>Set your daily activity goal.</DrawerDescription>
          </DrawerHeader>
          <div className="flex items-center justify-center gap-6 p-4">
            <Button variant="outline" size="icon" shape="pill" aria-label="Lower the goal by 10" disabled={goal <= 200} onClick={() => setGoal(goal - 10)}>
              <Minus />
            </Button>
            <div className="text-center" aria-live="polite">
              <div className="font-mono text-display font-semibold tracking-tight text-foreground">{goal}</div>
              <div className="text-caption text-muted-foreground uppercase">Calories a day</div>
            </div>
            <Button variant="outline" size="icon" shape="pill" aria-label="Raise the goal by 10" disabled={goal >= 400} onClick={() => setGoal(goal + 10)}>
              <Plus />
            </Button>
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Save</DrawerClose>
            <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
