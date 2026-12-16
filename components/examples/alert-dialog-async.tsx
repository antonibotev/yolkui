"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

/**
 * Work that takes time: an async onClick is all it needs. The alert stays open with
 * the action loading, Cancel and Escape off, and closes when the work is done.
 * Return false (or let it throw) to keep it open and show an error.
 */
export default function AlertDialogAsync() {
  async function remove() {
    await new Promise((resolve) => setTimeout(resolve, 1500)) // your request here
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Remove member</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove Ada Lovelace?</AlertDialogTitle>
          <AlertDialogDescription>Ada loses access to every project in this workspace.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" loadingText="Removing" onClick={remove}>
            Remove member
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
