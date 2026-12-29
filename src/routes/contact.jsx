import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormError } from "@/components/common/FormError";
import { FormField } from "@/components/common/FormField";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SiteLayout } from "@/layouts/SiteLayout";
import { pageHead } from "@/lib/pageHead";
import { contactSchema } from "@/lib/validation";
import { contactService } from "@/services/contactService";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact", "Send the PrepMate team a question, correction or suggestion."),
  component: ContactPage,
});

function ContactPage() {
  const [failure, setFailure] = useState(null);
  const [sent, setSent] = useState(false);
  const form = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    setFailure(null);
    setSent(false);
    try {
      await contactService.sendMessage(values);
      setSent(true);
      form.reset();
    } catch (error) {
      setFailure(error);
    }
  });

  return (
    <SiteLayout>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Tell us what to fix or add
          </h1>
          <p className="mt-4 max-w-md text-lg text-pretty text-muted-foreground">
            Found a wrong answer, want another company covered, or have a question about PrepMate?
            Write to the team.
          </p>
        </div>
        <Card className="p-6 sm:p-8">
          <form onSubmit={submit} noValidate className="space-y-5">
            <FormField label="Name" error={errors.name?.message}>
              {(aria) => <Input {...aria} autoComplete="name" {...form.register("name")} />}
            </FormField>
            <FormField label="Email" error={errors.email?.message}>
              {(aria) => (
                <Input {...aria} type="email" autoComplete="email" {...form.register("email")} />
              )}
            </FormField>
            <FormField label="Message" error={errors.message?.message}>
              {(aria) => <Textarea {...aria} rows={6} {...form.register("message")} />}
            </FormField>
            {failure && (
              <FormError title="Your message was not sent">
                {failure.code === "BACKEND_NOT_CONNECTED"
                  ? "The contact form isn't switched on yet. Your text is still here, so you can copy it."
                  : failure.message}
              </FormError>
            )}
            {sent && (
              <p
                role="status"
                className="rounded-lg bg-success-soft p-4 text-sm font-medium text-success"
              >
                Your message was sent. Thank you.
              </p>
            )}
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? "Sending…" : "Send message"}
            </Button>
          </form>
        </Card>
      </div>
    </SiteLayout>
  );
}
