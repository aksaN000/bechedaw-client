"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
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
import type { UserProfile } from "@/lib/types";
import { useApi } from "@/lib/use-api";

const schema = z.object({
  name: z.string().trim().min(2, "Your name needs at least 2 characters").max(60),
  profileImage: z.string(),
  phone: z
    .string()
    .trim()
    .regex(/^((\+?88)?01[3-9]\d{8})?$/, "Use a Bangladeshi mobile number, like 01712345678"),
  address: z.string().trim().max(200, "Keep the address under 200 characters"),
  businessName: z.string().trim().max(60),
  businessDescription: z.string().trim().max(600, "Keep it under 600 characters"),
});
type Values = z.infer<typeof schema>;

export function ProfileForm({ seller = false }: { seller?: boolean }) {
  const router = useRouter();
  const { data: me, setData } = useApi<UserProfile>("/users/me");
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", profileImage: "", phone: "", address: "", businessName: "", businessDescription: "" } });

  useEffect(() => {
    if (me) form.reset({ name: me.name, profileImage: me.profileImage ?? "", phone: me.phone ?? "", address: me.address ?? "", businessName: me.businessName ?? "", businessDescription: me.businessDescription ?? "" });
  }, [me, form]);

  async function save(values: Values) {
    if (seller && values.businessName.length < 2) {
      form.setError("businessName", { message: "The business name needs at least 2 characters" });
      return;
    }
    const body = {
      name: values.name,
      profileImage: values.profileImage || null,
      phone: values.phone,
      address: values.address,
      ...(seller ? { businessName: values.businessName, businessDescription: values.businessDescription } : {}),
    };
    try {
      const { data } = await api<UserProfile>("/users/me", { method: "PATCH", body });
      setData(data);
      toast.success("Profile saved");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  if (!me) return <Skeleton className="h-[520px] rounded-xl" />;
  const { errors, isSubmitting, isDirty } = form.formState;
  return (
    <form onSubmit={form.handleSubmit(save)} noValidate className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Panel title="Personal details">
          <FieldGroup>
            <Field>
              <FieldLabel>Profile photo</FieldLabel>
              <Controller control={form.control} name="profileImage" render={({ field }) => <ImagePicker round value={field.value ? [field.value] : []} onChange={(urls) => field.onChange(urls[0] ?? "")} label="Change" />} />
            </Field>
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="name">Full name</FieldLabel>
              <Input id="name" aria-invalid={Boolean(errors.name)} {...form.register("name")} />
              <FieldError errors={[errors.name]} />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" value={me.email} disabled />
                <FieldDescription>Your login email cannot be changed here.</FieldDescription>
              </Field>
              <Field data-invalid={Boolean(errors.phone)}>
                <FieldLabel htmlFor="phone">Mobile number</FieldLabel>
                <Input id="phone" inputMode="tel" placeholder="01712345678" aria-invalid={Boolean(errors.phone)} {...form.register("phone")} />
                <FieldError errors={[errors.phone]} />
              </Field>
            </div>
            <Field data-invalid={Boolean(errors.address)}>
              <FieldLabel htmlFor="address">Address</FieldLabel>
              <Textarea id="address" rows={2} placeholder="House 12, Road 4, Dhanmondi, Dhaka" aria-invalid={Boolean(errors.address)} {...form.register("address")} />
              <FieldDescription>Used to fill in checkout. End it with your city.</FieldDescription>
              <FieldError errors={[errors.address]} />
            </Field>
          </FieldGroup>
        </Panel>
        {seller && (
          <Panel title="Business details">
            <FieldGroup>
              <Field data-invalid={Boolean(errors.businessName)}>
                <FieldLabel htmlFor="businessName">Shop name</FieldLabel>
                <Input id="businessName" aria-invalid={Boolean(errors.businessName)} {...form.register("businessName")} />
                <FieldError errors={[errors.businessName]} />
              </Field>
              <Field data-invalid={Boolean(errors.businessDescription)}>
                <FieldLabel htmlFor="businessDescription">About your shop</FieldLabel>
                <Textarea id="businessDescription" rows={4} aria-invalid={Boolean(errors.businessDescription)} {...form.register("businessDescription")} />
                <FieldDescription>Shown on your shop page and listings.</FieldDescription>
                <FieldError errors={[errors.businessDescription]} />
              </Field>
            </FieldGroup>
          </Panel>
        )}
        <Button type="submit" size="lg" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />} Save changes
        </Button>
      </div>
      <Panel title="Account" className="h-fit">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Account type</dt>
            <dd className="font-medium capitalize">{me.role === "user" ? "Buyer" : me.role}</dd>
          </div>
          {me.role === "seller" && (
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Seller status</dt>
              <dd className="font-medium capitalize">{me.sellerSuspended ? "Suspended" : me.sellerStatus}</dd>
            </div>
          )}
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Member since</dt>
            <dd className="font-medium">{formatDate(me.createdAt)}</dd>
          </div>
        </dl>
      </Panel>
    </form>
  );
}
