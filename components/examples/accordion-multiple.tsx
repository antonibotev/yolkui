import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

/** With multiple, opening one section leaves the others as they are. */
export default function AccordionMultiple() {
  return (
    <Accordion multiple defaultValue={["notifications", "privacy"]} className="max-w-md">
      <AccordionItem value="notifications">
        <AccordionTrigger>Email and push</AccordionTrigger>
        <AccordionContent>
          <p>Email for mentions and replies, a weekly summary on Mondays.</p>
          <p>Push notifications are off on this device.</p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="privacy">
        <AccordionTrigger>Privacy</AccordionTrigger>
        <AccordionContent>Your profile is visible to members of your workspace only.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="sessions">
        <AccordionTrigger>Signed-in devices</AccordionTrigger>
        <AccordionContent>MacBook Pro, Safari, last active today. iPhone 15, last active yesterday.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
