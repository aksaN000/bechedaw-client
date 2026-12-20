"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, Clock, Loader2, Send, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImagePicker } from "@/components/forms/ImagePicker";
import { Panel } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { SellerApplication as Application } from "@/lib/types";
import { useApi } from "@/lib/use-api";

const schema = z.object({
  businessName: z.string().trim().min(2, "The shop name needs at least 2 characters").max(60),
  businessDescription: z.string().trim().min(30, "Describe what you sell in at least 30 characters").max(600),
  nidOrDocument: z.string().url("Upload a photo of your NID or another ID document"),
});
type Values = z.infer<typeof schema>;

export function SellerApplication({ approvedHref }: { approvedHref: string }) {
  const router = useRouter();
  const { data, error, loading, reload } = useApi<Application | null>("/seller-applications/mine");
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { businessName: "", businessDescription: "", nidOrDocument: "" } });
  const status = data?.status;

  useEffect(() => {
    if (status === "approved") router.replace(approvedHref);
  }, [status, approvedHref, router]);

  useEffect(() => {
    if (data?.status === "rejected") form.reset({ businessName: data.businessName, businessDescription: data.businessDescription, nidOrDocument: "" });
  }, [data, form]);

  async function submit(values: Values) {
    try {
      await api("/seller-applications", { method: "POST", body: values });
      toast.success("Application sent. We usually reply within two days.");
      reload();
      router.refresh();
    } catch (reason) {
      toast.error((reason as Error).message);
    }
  }

  if (error) return <p className="text-muted-foreground">{error}</p>;
  if (loading) return <Skeleton className="h-96 rounded-xl" />;

  if (data?.status === "pending")
    return (
      <Panel>
        <div className="flex flex-col items-center py-8 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-marigold/20 text-warning">
            <Clock className="size-8" />
          </span>
          <h2 className="mt-4 font-heading text-2xl font-semibold">Your application is being reviewed</h2>
          <p className="mt-2 max-w-md text-muted-foreground">
            We received the details for <span className="font-medium text-foreground">{data.businessName}</span> on {formatDate(data.createdAt)}. An admin checks every application, usually within two days. You will get a notification as soon as it is decided.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">Meanwhile you can keep browsing and buying as usual.</p>
          <Button variant="outline" className="mt-6" asChild>
            <Link href="/listings">Browse listings</Link>
          </Button>
        </div>
      </Panel>
    );

  if (data?.status === "approved")
    return (
      <Panel>
        <div className="flex flex-col items-center py-8 text-center">
          <BadgeCheck className="size-14 text-success" />
          <h2 className="mt-4 font-heading text-2xl font-semibold">You are an approved seller</h2>
          <Button className="mt-6" asChild>
            <Link href={approvedHref}>Open the seller dashboard</Link>
          </Button>
        </div>
      </Panel>
    );

  const { errors, isSubmitting } = form.formState;
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={form.handleSubmit(submit)} noValidate>
        <Panel title={data?.status === "rejected" ? "Send a new application" : "Tell us about your shop"}>
          {data?.status === "rejected" && (
            <p className="mb-5 flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              <XCircle className="mt-0.5 size-4 shrink-0" /> Your last application was not approved: {data.rejectionReason}
            </p>
          )}
          <FieldGroup>
            <Field data-invalid={Boolean(errors.businessName)}>
              <FieldLabel htmlFor="businessName">Shop name</FieldLabel>
              <Input id="businessName" placeholder="Mirpur Gadget Corner" aria-invalid={Boolean(errors.businessName)} {...form.register("businessName")} />
              <FieldError errors={[errors.businessName]} />
            </Field>
            <Field data-invalid={Boolean(errors.businessDescription)}>
              <FieldLabel htmlFor="businessDescription">What do you sell?</FieldLabel>
              <Textarea id="businessDescription" rows={4} placeholder="Second-hand phones and laptops, each one tested before listing." aria-invalid={Boolean(errors.businessDescription)} {...form.register("businessDescription")} />
              <FieldError errors={[errors.businessDescription]} />
            </Field>
            <Field data-invalid={Boolean(errors.nidOrDocument)}>
              <FieldLabel>NID or another ID document</FieldLabel>
              <Controller control={form.control} name="nidOrDocument" render={({ field }) => <ImagePicker value={field.value ? [field.value] : []} onChange={(urls) => field.onChange(urls[0] ?? "")} invalid={Boolean(errors.nidOrDocument)} label="Upload ID photo" />} />
              <FieldDescription>Only admins see this. It is used to confirm who you are.</FieldDescription>
              <FieldError errors={[errors.nidOrDocument]} />
            </Field>
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />} Send application
            </Button>
          </FieldGroup>
        </Panel>
      </form>
      <Panel title="What happens next" className="h-fit">
        <ol className="list-decimal space-y-3 pl-5 text-sm text-muted-foreground marker:font-semibold marker:text-primary">
          <li>An admin checks your shop details and ID, usually within two days.</li>
          <li>Once approved, your account becomes a seller account and you can create listings.</li>
          <li>Each listing is checked before it goes live, then buyers can pay you by card.</li>
        </ol>
      </Panel>
    </div>
  );
}
