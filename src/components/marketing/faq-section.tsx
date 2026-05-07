import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What is BrokerHub?",
    answer:
      "BrokerHub is a CRM built specifically for Indian property brokers and brokerages. It helps you manage leads, track properties, assign agents, monitor commissions, and grow your business.",
  },
  {
    question: "Is there a free plan?",
    answer:
      "Yes! Our Free plan includes up to 3 agents, 100 leads, and 250 MB of storage. No credit card required.",
  },
  {
    question: "Can I upgrade or downgrade at any time?",
    answer:
      "Absolutely. You can upgrade your plan instantly or schedule a downgrade at the end of your billing period.",
  },
  {
    question: "How does the 14-day Pro trial work?",
    answer:
      "Every new organization gets a 14-day Pro trial with full access to all Pro features. No credit card required. After the trial, you'll automatically move to the Free plan unless you subscribe.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes. We use Supabase with PostgreSQL and Row Level Security. Your data is encrypted at rest and in transit. Each organization's data is completely isolated.",
  },
  {
    question: "Can I import my existing leads?",
    answer:
      "Yes. BrokerHub supports CSV import with automatic column mapping. You can import up to 500 leads at once.",
  },
];

export function FAQSection() {
  return (
    <section className="relative py-20 md:py-28 bg-muted/30">
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="container relative px-4">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            FAQ
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Everything you need to know about BrokerHub
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-3xl">
          <Accordion type="single" collapsible className="w-full space-y-3">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="rounded-lg border bg-card px-6 transition-shadow hover:shadow-soft data-[state=open]:shadow-soft"
              >
                <AccordionTrigger className="py-5 text-left text-base font-medium hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
