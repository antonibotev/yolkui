import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

/** position="top" puts the dot at the top corner, for unread activity. */
export default function AvatarNotification() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {(["sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <Avatar key={size} size={size} name="Alan Kay">
          <AvatarImage src="/avatars/alan.svg" />
          <AvatarFallback />
          <AvatarBadge tone="destructive" position="top" label="3 unread" />
        </Avatar>
      ))}
      <Avatar size="lg" shape="square" name="Yolk Team">
        <AvatarImage src="/avatars/team.svg" />
        <AvatarFallback />
        <AvatarBadge tone="destructive" position="top" label="New activity" />
      </Avatar>
    </div>
  )
}
