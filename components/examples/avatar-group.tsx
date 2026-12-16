import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar"

/** Name the group; the count says how many more, in words for a screen reader. */
export default function AvatarGroupExample() {
  return (
    <div className="flex flex-wrap items-center gap-10">
      {(["sm", "default", "lg"] as const).map((size) => (
        <AvatarGroup key={size} aria-label={`Shared with 7 people (${size})`}>
          <Avatar size={size} name="Ada Lovelace">
            <AvatarImage src="/avatars/ada.svg" />
            <AvatarFallback />
          </Avatar>
          <Avatar size={size} name="Grace Hopper">
            <AvatarFallback />
          </Avatar>
          <Avatar size={size} name="Margaret Hamilton">
            <AvatarImage src="/avatars/grace.svg" />
            <AvatarFallback />
          </Avatar>
          <Avatar size={size} name="Alan Kay">
            <AvatarImage src="/avatars/alan.svg" />
            <AvatarFallback />
          </Avatar>
          <AvatarGroupCount label="3 more people">+3</AvatarGroupCount>
        </AvatarGroup>
      ))}
    </div>
  )
}
