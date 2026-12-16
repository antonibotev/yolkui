import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

/** Footer actions sit at the end: secondary first, primary last. */
export default function CardFooterExample() {
  return (
    <Card size="sm" className="w-full max-w-[300px]">
      <CardHeader>
        <CardTitle render={<h3 />}>Archive project</CardTitle>
        <CardDescription>It leaves your list. You can restore it at any time.</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button variant="outline" size="sm">
          Cancel
        </Button>
        <Button size="sm">Archive</Button>
      </CardFooter>
    </Card>
  )
}
