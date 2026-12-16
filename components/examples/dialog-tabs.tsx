"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/** Tabs in a dialog keep the tallest panel's height, so the dialog never jumps. */
export default function DialogTabs() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Settings</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Changes apply to every project.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="account">
          <TabsList aria-label="Settings sections">
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>
          <TabsContent value="account" className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input defaultValue="Ada Lovelace" />
            </Field>
          </TabsContent>
          <TabsContent value="notifications" className="flex flex-col gap-4">
            <Field>
              <FieldLabel>
                <Switch name="comments" defaultChecked />
                Comments
              </FieldLabel>
            </Field>
            <Field>
              <FieldLabel>
                <Switch name="mentions" defaultChecked />
                Mentions
              </FieldLabel>
            </Field>
            <Field>
              <FieldLabel>
                <Switch name="digest" />
                Weekly digest
              </FieldLabel>
              <FieldDescription>A summary of the week, every Monday.</FieldDescription>
            </Field>
          </TabsContent>
          <TabsContent value="security" className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Password</FieldLabel>
              <Input type="password" defaultValue="correct horse" />
            </Field>
            <Field>
              <FieldLabel>
                <Switch name="two-factor" />
                Two-factor authentication
              </FieldLabel>
            </Field>
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
