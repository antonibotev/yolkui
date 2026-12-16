import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

/** In a Card it has no box of its own, so the card's edge is the only one. */
export default function AccordionCard() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle render={<h3 />}>Frequently asked</CardTitle>
        <CardDescription>About your subscription.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion defaultValue={["trial"]}>
          <AccordionItem value="trial">
            <AccordionTrigger headingLevel={4}>Is there a free trial?</AccordionTrigger>
            <AccordionContent>Fourteen days on any plan, no card needed.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="upgrade">
            <AccordionTrigger headingLevel={4}>Can I upgrade later?</AccordionTrigger>
            <AccordionContent>Any time. You pay the difference for the rest of the billing period.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  )
}
