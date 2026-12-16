"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

function Trash() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5" />
    </svg>
  )
}

function Case({
  label,
  title,
  cancel = "Cancel",
  action = "Delete",
  media,
  ...props
}: {
  label: string
  title: string
  cancel?: string
  action?: string
  media?: boolean
} & React.ComponentProps<typeof AlertDialogContent>) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>{label}</AlertDialogTrigger>
      <AlertDialogContent {...props}>
        <AlertDialogHeader>
          {media ? (
            <AlertDialogMedia tone="destructive">
              <Trash />
            </AlertDialogMedia>
          ) : null}
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>Its pages and files are removed for everyone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancel}</AlertDialogCancel>
          <AlertDialogAction variant="destructive">{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/**
 * A button behind the alert that counts its clicks (a click that reaches it got
 * through the backdrop), and one alert per layout and size the browser measures.
 */
export function AlertDialogFixture() {
  const [clicks, setClicks] = React.useState(0)
  return (
    <div className="flex flex-col items-start gap-6">
      <Button variant="outline" onClick={() => setClicks((n) => n + 1)}>
        Behind
      </Button>
      <output aria-label="Clicks behind">{clicks}</output>
      <Case label="Start" title="Delete project?" />
      <Case label="Start with icon" title="Delete project with icon?" media />
      <Case label="Center" title="Delete centred project?" layout="center" media />
      <Case label="Small" title="Delete small project?" size="sm" />
      <Case
        label="Long labels"
        title="Leave without saving?"
        layout="center"
        cancel="Keep editing the draft"
        action="Discard every change"
      />
      <Case label="فتح التنبيه" title="حذف المشروع؟" cancel="إلغاء" action="حذف" dir="rtl" lang="ar" />
    </div>
  )
}
