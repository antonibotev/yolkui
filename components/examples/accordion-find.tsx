import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

/**
 * hiddenUntilFound keeps closed sections in the page as hidden="until-found": the
 * browser's find (Ctrl+F or Cmd+F) searches them and opens the one that matches, and
 * search engines index them. Try "restocking".
 */
export default function AccordionFind() {
  return (
    <Accordion hiddenUntilFound className="max-w-md">
      <AccordionItem value="exchange">
        <AccordionTrigger>Can I exchange an item?</AccordionTrigger>
        <AccordionContent>Yes, for another size or color within 30 days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="fees">
        <AccordionTrigger>Are there any fees?</AccordionTrigger>
        <AccordionContent>Returns are free. Large items carry a restocking fee of 10%.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
