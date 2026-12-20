"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.email("Enter a valid email address"),
  subject: z.string().trim().min(3, "Add a short subject"),
  message: z.string().trim().min(15, "Tell us a little more, at least 15 characters").max(1000),
});
type Values = z.infer<typeof schema>;

export function ContactForm() {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", subject: "", message: "" } });
  const { errors, isSubmitting } = form.formState;

  async function submit(values: Values) {
    const body = `${values.message}\n\n${values.name} (${values.email})`;
    window.location.assign(`mailto:hello@bechedaw.com?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(body)}`);
    toast.success("Your email app is opening with the message ready to send.");
    form.reset();
  }

  return (
    <form onSubmit={form.handleSubmit(submit)} noValidate className="rounded-xl border bg-card p-6 shadow-card">
      <FieldGroup>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="name">Name</FieldLabel>
            <Input id="name" aria-invalid={Boolean(errors.name)} {...form.register("name")} />
            <FieldError errors={[errors.name]} />
          </Field>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" type="email" aria-invalid={Boolean(errors.email)} {...form.register("email")} />
            <FieldError errors={[errors.email]} />
          </Field>
        </div>
        <Field data-invalid={Boolean(errors.subject)}>
          <FieldLabel htmlFor="subject">Subject</FieldLabel>
          <Input id="subject" aria-invalid={Boolean(errors.subject)} {...form.register("subject")} />
          <FieldError errors={[errors.subject]} />
        </Field>
        <Field data-invalid={Boolean(errors.message)}>
          <FieldLabel htmlFor="message">Message</FieldLabel>
          <Textarea id="message" rows={6} aria-invalid={Boolean(errors.message)} {...form.register("message")} />
          <FieldError errors={[errors.message]} />
        </Field>
        <Button type="submit" className="h-11" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />} Send message
        </Button>
      </FieldGroup>
    </form>
  );
}
