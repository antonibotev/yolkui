import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

/** A line under the header is opt-in: className="border-b". */
export default function CardDivider() {
  return (
    <Card className="w-full max-w-[420px]">
      <CardHeader className="border-b">
        <CardTitle render={<h3 />}>Notifications</CardTitle>
        <CardDescription>Choose what reaches your inbox.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          <li className="flex items-center justify-between">
            <span>Comments and mentions</span>
            <Badge tone="success">On</Badge>
          </li>
          <li className="flex items-center justify-between">
            <span>Weekly summary</span>
            <Badge>Off</Badge>
          </li>
        </ul>
      </CardContent>
    </Card>
  )
}
