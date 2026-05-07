"use client";

import { useState } from "react";
import { HelpCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "How do I add a lead?",
    answer:
      'Navigate to Leads from the sidebar and click "Add Lead". Fill in the contact details, property interest, budget range, and source. You can also assign the lead to a specific agent or let the system auto-assign via round robin.',
  },
  {
    question: "How do I assign agents to leads?",
    answer:
      "You can assign agents when creating a lead, or from the lead detail page using the Assignment section. Only owners and admins can reassign leads. The system also supports automatic round-robin assignment.",
  },
  {
    question: "How do I upgrade my plan?",
    answer:
      'Go to Settings > Billing to view your current plan and usage. Click "Upgrade Now" to compare plans and choose a higher tier. Payments are processed securely through Razorpay in INR.',
  },
  {
    question: "How do I export my data?",
    answer:
      'Go to Settings > Profile and scroll to the "Danger Zone" section. Click "Export My Data" to download all your personal data as a JSON file. For lead exports, use the Reports > Export feature.',
  },
  {
    question: "How do I invite team members?",
    answer:
      "Go to Settings > Team and click \"Invite Member\". Enter their email and select a role (Admin or Agent). They'll receive an email invitation that's valid for 7 days.",
  },
  {
    question: "How does the Kanban board work?",
    answer:
      "The Kanban board shows your leads organized by pipeline stage. Drag and drop leads between columns to update their stage. The stages are: New, Contacted, Qualified, Proposal, Negotiation, Converted, and Lost.",
  },
];

export function HelpButton() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size="icon"
          variant="secondary"
          className="fixed bottom-6 right-6 z-50 h-12 w-12 rounded-full shadow-lg"
        >
          <HelpCircle className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Help Center</DialogTitle>
        </DialogHeader>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left text-sm">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-4 rounded-lg border p-4 text-center">
          <p className="text-sm text-muted-foreground mb-2">
            Still need help?
          </p>
          <a
            href="mailto:support@brokerhub.app"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <Mail className="h-4 w-4" />
            support@brokerhub.app
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
