import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const members = [
  { name: "Ada Lovelace", email: "ada@yolkui.com", role: "Owner", photo: "/avatars/ada.svg" },
  { name: "Grace Hopper", email: "grace@yolkui.com", role: "Editor" },
]

/** Header with an action, content, and a footer; the heading level is the page's. */
export default function CardDemo() {
  return (
    <Card className="w-full max-w-[420px]">
      <CardHeader>
        <CardTitle render={<h3 />}>Invite your team</CardTitle>
        <CardDescription>Everyone you invite can edit this workspace.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">
            Copy link
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex gap-2">
          <Input aria-label="Email" type="email" placeholder="name@company.com" className="flex-1" />
          <Button>Invite</Button>
        </div>
        <ul className="space-y-3">
          {members.map((member) => (
            <li key={member.email} className="flex items-center gap-3">
              <Avatar name={member.name} aria-hidden>
                {member.photo ? <AvatarImage src={member.photo} /> : null}
                <AvatarFallback />
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-body-sm font-medium">{member.name}</p>
                <p className="text-caption text-muted-foreground">{member.email}</p>
              </div>
              <span className="text-muted-foreground">{member.role}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="justify-between border-t">
        <span className="text-muted-foreground">2 of 5 seats used</span>
        <Button variant="ghost" size="sm">
          Manage seats
        </Button>
      </CardFooter>
    </Card>
  )
}
