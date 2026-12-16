import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

/** Questions and answers: one section open at a time, the first open to start with. */
export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["shipping"]} className="max-w-md">
      <AccordionItem value="shipping">
        <AccordionTrigger>How long does shipping take?</AccordionTrigger>
        <AccordionContent>
          Orders leave our warehouse the next working day and arrive in three to five working days.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>What is your return policy?</AccordionTrigger>
        <AccordionContent>
          Send anything back within 30 days of delivery, unused and in its box, for a full refund.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="support">
        <AccordionTrigger>How do I reach support?</AccordionTrigger>
        <AccordionContent>
          Write to us from the Help page in your account. We answer within one working day.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
