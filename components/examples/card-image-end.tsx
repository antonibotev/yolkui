import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

/** An image placed last drops the bottom padding and takes the bottom corners. */
export default function CardImageEnd() {
  return (
    <Card className="w-full max-w-[340px]">
      <CardHeader>
        <CardTitle render={<h3 />}>Venue</CardTitle>
        <CardDescription>Moscone Center, Hall 2</CardDescription>
      </CardHeader>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/cards/meetup.svg" alt="" width={680} height={340} className="aspect-2/1 w-full object-cover" />
    </Card>
  )
}
