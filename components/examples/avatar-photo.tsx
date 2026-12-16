import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

/** A real photo, with a notification at the top and presence at the bottom. */
export default function AvatarPhoto() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-6">
        {(["sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
          <Avatar key={size} size={size} name="Yolk Profile">
            <AvatarImage src="/me.png" />
            <AvatarFallback />
            <AvatarBadge tone="destructive" position="top" label="3 unread" />
          </Avatar>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-6">
        {(["sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
          <Avatar key={size} size={size} name="Yolk Profile">
            <AvatarImage src="/me.png" />
            <AvatarFallback />
            <AvatarBadge tone="success" label="Online" />
          </Avatar>
        ))}
        <Avatar size="2xl" shape="square" name="Yolk Profile">
          <AvatarImage src="/me.png" />
          <AvatarFallback />
          <AvatarBadge tone="destructive" position="top" label="3 unread" />
        </Avatar>
      </div>
    </div>
  )
}
