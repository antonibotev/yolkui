import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const members = [
  { name: "Ada Lovelace", email: "ada@yolkui.com", role: "Owner", photo: "/avatars/ada.svg", status: { tone: "success", label: "Online" } },
  { name: "Grace Hopper", email: "grace@yolkui.com", role: "Editor", status: { tone: "warning", label: "Away" } },
  { name: "Margaret Hamilton", email: "margaret@yolkui.com", role: "Viewer", photo: "/avatars/margaret.svg" },
] as const satisfies {
  name: string
  email: string
  role: string
  photo?: string
  status?: { tone: "success" | "warning"; label: string }
}[]

/**
 * The name is printed beside it, so the avatar is hidden from assistive technology.
 * On a card-colored surface the cutout ring takes that color (--avatar-cutout).
 */
export default function AvatarList() {
  return (
    <ul className="w-full max-w-md divide-y rounded-xl border bg-card [--avatar-cutout:var(--color-card)]">
      {members.map((member) => (
        <li key={member.email} className="flex items-center gap-3 px-4 py-3">
          <Avatar size="lg" name={member.name} aria-hidden="true">
            {"photo" in member ? <AvatarImage src={member.photo} /> : null}
            <AvatarFallback />
            {"status" in member ? <AvatarBadge tone={member.status.tone} label={member.status.label} /> : null}
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-body-sm font-medium">{member.name}</p>
            <p className="text-caption text-muted-foreground">
              {member.email}
              {"status" in member ? ` · ${member.status.label.toLowerCase()}` : ""}
            </p>
          </div>
          <span className="text-caption text-muted-foreground">{member.role}</span>
        </li>
      ))}
    </ul>
  )
}
