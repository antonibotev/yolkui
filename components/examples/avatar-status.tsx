import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

/** The status words are read with the name: "Ada Lovelace (Online)". */
export default function AvatarStatus() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Avatar size="lg" name="Ada Lovelace">
        <AvatarImage src="/avatars/ada.svg" />
        <AvatarFallback />
        <AvatarBadge tone="success" label="Online" />
      </Avatar>
      <Avatar size="lg" name="Grace Hopper">
        <AvatarFallback />
        <AvatarBadge tone="warning" label="Away" />
      </Avatar>
      <Avatar size="lg" name="Margaret Hamilton">
        <AvatarImage src="/avatars/grace.svg" />
        <AvatarFallback />
        <AvatarBadge tone="destructive" label="Busy" />
      </Avatar>
      <Avatar size="lg" name="Mary Shelley">
        <AvatarFallback />
        <AvatarBadge tone="neutral" label="Offline" />
      </Avatar>
      <Avatar size="lg" name="Alan Kay">
        <AvatarImage src="/avatars/alan.svg" />
        <AvatarFallback />
        <AvatarBadge label="Verified">
          {/* Lucide's check, drawn at 10px: a 3.6 stroke on its 24 grid keeps the line at 1.5px. */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </AvatarBadge>
      </Avatar>
    </div>
  )
}
