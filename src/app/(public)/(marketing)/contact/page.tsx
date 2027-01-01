import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

import {
  ContactForm,
  PageHero,
  SectionHeading,
  SUPPORT_ADDRESS,
  SUPPORT_EMAIL,
  SUPPORT_HOURS,
  SUPPORT_PHONE,
} from "@/components/marketing";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the NestMate team for help with your account, listings, bookings or payments.",
};

const CONTACT_CARDS = [
  {
    icon: Mail,
    title: "Email us",
    value: SUPPORT_EMAIL,
    href: `mailto:${SUPPORT_EMAIL}`,
    description: "We usually reply within one business day.",
  },
  {
    icon: Phone,
    title: "Call us",
    value: SUPPORT_PHONE,
    description: "Available during support hours.",
  },
  {
    icon: MapPin,
    title: "Visit us",
    value: SUPPORT_ADDRESS,
    description: "Meetings by appointment only.",
  },
  {
    icon: Clock,
    title: "Support hours",
    value: SUPPORT_HOURS,
    description: "Closed on public holidays.",
  },
];

const FAQS = [
  {
    value: "free",
    question: "Is NestMate free to use?",
    answer:
      "Yes. Creating an account, browsing verified listings and messaging owners is free for seekers. Owners can publish their property after completing the owner verification process.",
  },
  {
    value: "verified",
    question: "How are listings verified?",
    answer:
      "Every property is submitted for review before it appears publicly. Our team checks the details, photos and owner information, and listings that do not meet the guidelines are sent back with feedback.",
  },
  {
    value: "booking",
    question: "How do bookings and payments work?",
    answer:
      "Once you and an owner agree on the details, send a booking request from the listing page. Approved bookings can be paid securely through NestMate, and every payment is recorded in your dashboard.",
  },
  {
    value: "owner",
    question: "How do I list my property?",
    answer:
      "Create an account, apply to become an owner, then add your property details and photos from the owner dashboard. Submit it for review and it will go live once approved.",
  },
  {
    value: "report",
    question: "How do I report a problem?",
    answer:
      "Use the report option on a listing, message or profile to flag it for our team. For urgent account or payment issues, email us directly and include as much detail as you can.",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact us"
        title="We would love to hear from you"
        description="Questions about your account, a listing or a booking? Reach out and the NestMate support team will help you find the answer."
      />

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <div>
            <SectionHeading
              eyebrow="Get in touch"
              title="Ways to reach us"
              description="Pick whichever channel is easiest. For account-specific issues, emailing from the address linked to your account helps us resolve things faster."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {CONTACT_CARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <Card
                    key={item.title}
                    className="h-full gap-3 rounded-2xl border border-[#dce5df] bg-white shadow-sm ring-0 [--card-spacing:--spacing(5)]"
                  >
                    <CardHeader className="gap-2.5">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <CardTitle className="text-sm font-semibold tracking-normal text-[#172a25] normal-case">
                        {item.title}
                      </CardTitle>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="text-sm font-medium break-words text-[#176b5b] underline-offset-4 hover:underline"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-sm font-medium break-words text-[#172a25]">
                          {item.value}
                        </p>
                      )}
                      <CardDescription className="text-xs leading-5">
                        {item.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </div>

          <Card className="gap-5 rounded-3xl border border-[#dce5df] bg-white shadow-sm ring-0 [--card-spacing:--spacing(7)]">
            <CardHeader className="gap-2">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
                <Mail aria-hidden="true" className="size-5" />
              </span>
              <CardTitle className="text-xl font-semibold tracking-normal text-[#172a25] normal-case [font-family:var(--font-display)]">
                Send us a message
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                Fill in the form and we will help you get to the right place.
              </CardDescription>
            </CardHeader>
            <div className="px-(--card-spacing)">
              <ContactForm />
            </div>
          </Card>
        </div>
      </section>

      <section className="border-t border-[#dce5df] bg-white">
        <div className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <SectionHeading
            eyebrow="FAQ"
            title="Frequently asked questions"
            description="Quick answers to the things people ask us most."
            align="center"
          />
          <div className="mt-8">
            <Accordion defaultValue={["free"]}>
              {FAQS.map((faq) => (
                <AccordionItem key={faq.value} value={faq.value}>
                  <AccordionTrigger className="text-[15px]">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-[15px]">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </>
  );
}
