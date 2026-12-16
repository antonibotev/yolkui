"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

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

/**
 * Right to left: the × moves to the top left and the footer's actions to the left,
 * on their own (logical properties). dir and lang go on the content too, since it
 * is portaled out of the RTL box; an RTL app sets them once on <html>.
 */
export default function DialogRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        <Dialog>
          {/* Open the dialog */}
          <DialogTrigger render={<Button variant="outline" />}>فتح الحوار</DialogTrigger>
          {/* Leave the project? / You lose access to its pages until someone invites you again. / Cancel · Leave */}
          <DialogContent dir="rtl" lang="ar" closeLabel="إغلاق">
            <DialogHeader>
              <DialogTitle>مغادرة المشروع؟</DialogTitle>
              <DialogDescription>ستفقد الوصول إلى صفحاته حتى يدعوك أحد مرة أخرى.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>إلغاء</DialogClose>
              <DialogClose render={<Button />}>مغادرة</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DirectionProvider>
  )
}
