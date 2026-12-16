import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled section fades to 60% and does not open, but its heading keeps focus
 * (aria-disabled), so Tab still reaches it and a screen reader says it is dimmed. A
 * Tooltip around it says why, on hover and on focus.
 */
export default function AccordionDisabled() {
  return (
    <Accordion className="max-w-md">
      <AccordionItem value="plan">
        <AccordionTrigger>Plan and billing</AccordionTrigger>
        <AccordionContent>Pro plan, billed yearly. Next invoice on 1 March.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="sso" disabled>
        <Tooltip>
          <TooltipTrigger render={<AccordionTrigger />}>Single sign-on</TooltipTrigger>
          <TooltipContent>Available on the Business plan</TooltipContent>
        </Tooltip>
        <AccordionContent>Connect your identity provider with SAML.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="export">
        <AccordionTrigger>Export data</AccordionTrigger>
        <AccordionContent>Download every project as a ZIP of JSON files.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
