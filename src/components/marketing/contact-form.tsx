"use client";

import { Send } from "lucide-react";
import { useState } from "react";

import { SUPPORT_EMAIL } from "@/components/marketing/marketing.shared";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

const inputClassName =
  "h-12 rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] placeholder:text-[#a0ada6] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";
const labelClassName = "text-[13px] font-semibold text-[#263b35]";

interface ContactValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactValues, string>>;

const INITIAL_VALUES: ContactValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function validate(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (!values.name.trim()) {
    errors.name = "Please enter your name.";
  }
  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (values.message.trim().length < 10) {
    errors.message = "Please write a message of at least 10 characters.";
  }
  return errors;
}

/**
 * Contact form: validates locally, then opens the visitor's email client
 * with the message prefilled to the NestMate support inbox.
 */
export function ContactForm() {
  const [values, setValues] = useState<ContactValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactErrors>({});

  function updateField(field: keyof ContactValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const subject = values.subject.trim() || `Hello from ${values.name.trim()}`;
    const body = `${values.message.trim()}\n\n— ${values.name.trim()}\n${values.email.trim()}`;
    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;

    toast.add({
      title: "Opening your email app",
      description: "Your message is ready to send from your email client.",
      type: "info",
    });
    window.location.href = mailto;
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Alert variant="info" className="rounded-xl">
        <AlertTitle>How this form works</AlertTitle>
        <AlertDescription>
          We do not store messages on this page. Submitting opens your email app
          with the message addressed to {SUPPORT_EMAIL}.
        </AlertDescription>
      </Alert>

      <FieldGroup className="gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel className={labelClassName} htmlFor="contact-name">
              Full name
            </FieldLabel>
            <Input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={Boolean(errors.name)}
              className={inputClassName}
            />
            {errors.name && <FieldError errors={[{ message: errors.name }]} />}
          </Field>

          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel className={labelClassName} htmlFor="contact-email">
              Email address
            </FieldLabel>
            <Input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              className={inputClassName}
            />
            {errors.email && (
              <FieldError errors={[{ message: errors.email }]} />
            )}
          </Field>
        </div>

        <Field>
          <FieldLabel className={labelClassName} htmlFor="contact-subject">
            Subject
          </FieldLabel>
          <Input
            id="contact-subject"
            name="subject"
            type="text"
            placeholder="How can we help?"
            value={values.subject}
            onChange={(event) => updateField("subject", event.target.value)}
            className={inputClassName}
          />
        </Field>

        <Field data-invalid={Boolean(errors.message)}>
          <FieldLabel className={labelClassName} htmlFor="contact-message">
            Message
          </FieldLabel>
          <Textarea
            id="contact-message"
            name="message"
            rows={6}
            placeholder="Tell us a little about what you need..."
            value={values.message}
            onChange={(event) => updateField("message", event.target.value)}
            aria-invalid={Boolean(errors.message)}
            className={`${inputClassName} min-h-36 py-3`}
          />
          {errors.message && (
            <FieldError errors={[{ message: errors.message }]} />
          )}
        </Field>
      </FieldGroup>

      <Button type="submit" size="lg" className="w-full rounded-xl sm:w-auto">
        <Send aria-hidden="true" className="size-4" />
        Send message
      </Button>
    </form>
  );
}
