import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

/** A broken photo ends in initials, from the name or your own text. */
export default function AvatarFallbackExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Avatar size="lg" name="Alan Turing">
        <AvatarImage src="/avatars/missing.png" />
        <AvatarFallback />
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src="/avatars/missing.png" alt="" />
        <AvatarFallback>CN</AvatarFallback>
      </Avatar>
    </div>
  )
}
