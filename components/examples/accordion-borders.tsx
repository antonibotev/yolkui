import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

/** A box around it, for a busy page: a border and radius on the Accordion, padding inside. */
export default function AccordionBorders() {
  return (
    <Accordion defaultValue={["billing"]} className="max-w-md rounded-lg border border-border px-4">
      <AccordionItem value="billing">
        <AccordionTrigger>How does billing work?</AccordionTrigger>
        <AccordionContent>You are billed at the start of each month for the seats in your workspace.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="seats">
        <AccordionTrigger>Can I change the number of seats?</AccordionTrigger>
        <AccordionContent>Yes. Added seats are charged for the rest of the month; removed ones are credited.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="cancel">
        <AccordionTrigger>How do I cancel?</AccordionTrigger>
        <AccordionContent>From Settings, Billing. Your workspace stays open until the end of the paid month.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
