"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CreditCard, Loader2, Lock, Timer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { EmptyState } from "@/components/common/EmptyState";
import { ConditionBadge } from "@/components/listing/ConditionBadge";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError } from "@/lib/api";
import { formatTaka } from "@/lib/format";
import type { ListingDetail, UserProfile } from "@/lib/types";

const schema = z.object({
  name: z.string().trim().min(2, "Enter the receiver's name").max(60),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?88)?01[3-9]\d{8}$/, "Use a Bangladeshi mobile number, like 01712345678"),
  address: z.string().trim().min(8, "Write the full address with house and road").max(200),
  city: z.string().trim().min(2, "Enter the city").max(40),
});
type Values = z.infer<typeof schema>;

export function CheckoutView({ listingId }: { listingId: string }) {
  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", phone: "", address: "", city: "" } });

  useEffect(() => {
    Promise.all([api<ListingDetail>(`/listings/${listingId}`), api<UserProfile>("/users/me")])
      .then(([{ data }, { data: me }]) => {
        setListing(data);
        if (data.status === "sold") setProblem("Sorry, this item has already been sold.");
        else if (data.status !== "approved" && data.status !== "active") setProblem("This listing is not available to buy.");
        else if (data.sellerId === me._id) setProblem("You cannot buy your own listing.");
        else if (me.role === "admin") setProblem("Admin accounts cannot buy.");
        const parts = (me.address ?? "").split(",").map((part) => part.trim());
        form.reset({ name: me.name, phone: me.phone ?? "", address: parts.length > 1 ? parts.slice(0, -1).join(", ") : (me.address ?? ""), city: parts.length > 1 ? parts.at(-1)! : "" });
      })
      .catch((error: ApiError) => setProblem(error.status === 404 ? "This listing could not be found." : error.message));
  }, [listingId, form]);

  async function pay(values: Values) {
    try {
      const { data } = await api<{ url: string }>("/orders/checkout", { method: "POST", body: { listingId, shippingAddress: values } });
      toast.success("Taking you to the secure payment page");
      window.location.assign(data.url);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  if (problem)
    return (
      <div className="container-page py-16">
        <EmptyState title="Checkout is not available" text={problem} action={<Button asChild><Link href="/listings">Browse other listings</Link></Button>} />
      </div>
    );

  const { errors, isSubmitting } = form.formState;
  return (
    <div className="container-page py-10">
      <h1 className="font-heading text-3xl font-semibold md:text-4xl">Checkout</h1>
      <p className="mt-2 text-muted-foreground">Confirm where it should go, then pay by card on Stripe&apos;s secure page.</p>
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
        <form onSubmit={form.handleSubmit(pay)} noValidate className="rounded-xl border bg-card p-6">
          <h2 className="mb-5 text-lg font-semibold">Shipping details</h2>
          <FieldGroup>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="name">Receiver&apos;s name</FieldLabel>
                <Input id="name" aria-invalid={Boolean(errors.name)} {...form.register("name")} />
                <FieldError errors={[errors.name]} />
              </Field>
              <Field data-invalid={Boolean(errors.phone)}>
                <FieldLabel htmlFor="phone">Mobile number</FieldLabel>
                <Input id="phone" inputMode="tel" placeholder="01712345678" aria-invalid={Boolean(errors.phone)} {...form.register("phone")} />
                <FieldError errors={[errors.phone]} />
              </Field>
            </div>
            <Field data-invalid={Boolean(errors.address)}>
              <FieldLabel htmlFor="address">Address</FieldLabel>
              <Textarea id="address" rows={3} placeholder="House 12, Road 4, Dhanmondi" aria-invalid={Boolean(errors.address)} {...form.register("address")} />
              <FieldError errors={[errors.address]} />
            </Field>
            <Field data-invalid={Boolean(errors.city)}>
              <FieldLabel htmlFor="city">City</FieldLabel>
              <Input id="city" placeholder="Dhaka" aria-invalid={Boolean(errors.city)} {...form.register("city")} />
              <FieldError errors={[errors.city]} />
            </Field>
          </FieldGroup>
          <div className="mt-6 space-y-3 border-t pt-6">
            <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={!listing || isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : <CreditCard />} Pay {listing ? formatTaka(listing.price) : ""} by card
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" /> Secured by Stripe. Bechedaw never sees your card number.
            </p>
          </div>
        </form>
        <aside className="h-fit space-y-4 rounded-xl border bg-card p-6 lg:sticky lg:top-24">
          <h2 className="font-semibold">Order summary</h2>
          {listing ? (
            <>
              <div className="flex gap-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">{listing.images[0] && <Image src={listing.images[0]} alt="" fill sizes="80px" className="object-cover" />}</div>
                <div className="min-w-0">
                  <p className="line-clamp-2 font-medium">{listing.title}</p>
                  <ConditionBadge condition={listing.condition} className="mt-1" />
                  <p className="mt-1 text-xs text-muted-foreground">from {listing.sellerInfo?.businessName ?? listing.seller.name}</p>
                </div>
              </div>
              <dl className="space-y-2 border-t pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Item</dt>
                  <dd>{formatTaka(listing.price)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Delivery</dt>
                  <dd>Arranged by the seller</dd>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-semibold">
                  <dt>Total</dt>
                  <dd>{formatTaka(listing.price)}</dd>
                </div>
              </dl>
            </>
          ) : (
            <Skeleton className="h-32 w-full" />
          )}
          <p className="flex items-start gap-2 rounded-lg bg-accent/60 p-3 text-xs text-accent-foreground">
            <Timer className="mt-0.5 size-4 shrink-0" /> When you continue, the item is held for you for 30 minutes so nobody else can buy it while you pay.
          </p>
        </aside>
      </div>
    </div>
  );
}
