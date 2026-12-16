import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const sizes = [
  { size: "sm", label: "sm · 24" },
  { size: "default", label: "default · 32" },
  { size: "lg", label: "lg · 40" },
  { size: "xl", label: "xl · 48" },
  { size: "2xl", label: "2xl · 64" },
] as const

/** A photo, initials from the name, a blank fallback, and the square shape. */
export default function AvatarSizes() {
  return (
    <div className="space-y-4">
      {sizes.map(({ size, label }) => (
        <div key={size} className="flex flex-wrap items-center gap-6">
          <span className="w-24 shrink-0 font-mono text-caption text-muted-foreground">{label}</span>
          <Avatar size={size} name="Ada Lovelace">
            <AvatarImage src="/avatars/ada.svg" />
            <AvatarFallback />
          </Avatar>
          <Avatar size={size} name="Ada Lovelace">
            <AvatarFallback />
          </Avatar>
          <Avatar size={size}>
            <AvatarFallback />
          </Avatar>
          <Avatar size={size} shape="square" name="Yolk Team">
            <AvatarImage src="/avatars/team.svg" />
            <AvatarFallback />
          </Avatar>
          <Avatar size={size} shape="square" name="Yolk Kit">
            <AvatarFallback />
          </Avatar>
        </div>
      ))}
    </div>
  )
}
