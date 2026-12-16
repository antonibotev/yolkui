import { Rocket } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/** icon replaces the tone's icon; icon={false} leaves it out. */
export default function AlertIcon() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert tone="info" icon={<Rocket />}>
        <AlertTitle>Dark mode is here</AlertTitle>
        <AlertDescription>Turn it on under your profile settings.</AlertDescription>
      </Alert>
      <Alert icon={false}>
        <AlertTitle>You are viewing an archived project</AlertTitle>
        <AlertDescription>Nothing here can be changed.</AlertDescription>
      </Alert>
    </div>
  )
}
