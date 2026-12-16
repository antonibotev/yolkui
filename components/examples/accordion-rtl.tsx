import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

/** Right to left: the heading starts on the right and the chevron sits on the left, on their own (logical properties). */
export default function AccordionRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar" className="w-full max-w-md">
        <Accordion defaultValue={["shipping"]}>
          <AccordionItem value="shipping">
            {/* How long does shipping take? / Three to five working days. */}
            <AccordionTrigger>كم يستغرق الشحن؟</AccordionTrigger>
            <AccordionContent>من ثلاثة إلى خمسة أيام عمل.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="returns">
            {/* What is your return policy? / Within 30 days, for a full refund. */}
            <AccordionTrigger>ما هي سياسة الإرجاع؟</AccordionTrigger>
            <AccordionContent>خلال 30 يومًا من الاستلام، مع استرداد كامل المبلغ.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </DirectionProvider>
  )
}
