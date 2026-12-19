"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"

const snapPoints = ["12rem", 1]

/**
 * A drawer that rests 192px tall, and a pull takes it to the full height. The
 * buttons do the same for someone who cannot swipe.
 */
export default function DrawerSnapPoints() {
  const [snapPoint, setSnapPoint] = React.useState<string | number | null>(snapPoints[0])
  const expanded = snapPoint === 1

  return (
    <Drawer snapPoints={snapPoints} snapPoint={snapPoint} onSnapPointChange={setSnapPoint}>
      <DrawerTrigger render={<Button variant="outline" />}>Show the route</DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Route to the office</DrawerTitle>
            <DrawerDescription>25 minutes by bike, 4.2 miles.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <Button variant="outline" onClick={() => setSnapPoint(expanded ? snapPoints[0] : 1)}>
              {expanded ? "Show less" : "Show every step"}
            </Button>
            <DrawerClose render={<Button variant="ghost" />}>Close</DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
