"use client"

import * as React from "react"

import { Menubar, MenubarContent, MenubarItem, MenubarLabel, MenubarMenu, MenubarRadioGroup, MenubarRadioItem, MenubarSeparator, MenubarTrigger } from "@/components/ui/menubar"

/** Radio items pick one of a set: here which profile the window uses. */
export default function MenubarRadio() {
  const [profile, setProfile] = React.useState("work")

  return (
    <Menubar aria-label="Window">
      <MenubarMenu>
        <MenubarTrigger>Profiles</MenubarTrigger>
        <MenubarContent className="w-48">
          <MenubarRadioGroup value={profile} onValueChange={setProfile}>
            <MenubarLabel>Use as</MenubarLabel>
            <MenubarRadioItem value="personal">Personal</MenubarRadioItem>
            <MenubarRadioItem value="work">Work</MenubarRadioItem>
            <MenubarRadioItem value="guest">Guest</MenubarRadioItem>
          </MenubarRadioGroup>
          <MenubarSeparator />
          <MenubarItem inset>Edit profiles</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Help</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Keyboard shortcuts</MenubarItem>
          <MenubarItem>Contact support</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
