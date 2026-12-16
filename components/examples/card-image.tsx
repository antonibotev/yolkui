import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

/** An image placed first drops the top padding and takes the card's corners. */
export default function CardImage() {
  return (
    <Card className="w-full max-w-[340px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/cards/meetup.svg" alt="" width={680} height={340} className="aspect-2/1 w-full object-cover" />
      <CardHeader>
        <CardTitle render={<h3 />}>Design systems meetup</CardTitle>
        <CardDescription>Thursday, 14 November · San Francisco</CardDescription>
        <CardAction>
          <Badge>Featured</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter>
        <Button className="w-full">View event</Button>
      </CardFooter>
    </Card>
  )
}
