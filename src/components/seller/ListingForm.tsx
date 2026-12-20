"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImagePicker } from "@/components/forms/ImagePicker";
import { Panel } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { useCategories } from "@/lib/categories";
import { CONDITION_LABEL, formatTaka } from "@/lib/format";
import type { Condition, Listing } from "@/lib/types";

const CONDITIONS = Object.keys(CONDITION_LABEL) as Condition[];

const schema = z.object({
  title: z.string().trim().min(5, "Give it a title of at least 5 characters").max(90, "Keep the title under 90 characters"),
  description: z.string().trim().min(30, "Describe it in at least 30 characters").max(2000, "Keep it under 2,000 characters"),
  categoryId: z.string().min(1, "Choose a category"),
  condition: z.enum(["new", "like-new", "used", "refurbished"], { error: "Choose the condition" }),
  price: z.coerce.number<string>({ error: "Enter a price" }).int("Use a whole number of taka").min(100, "The price must be at least 100 taka").max(10_000_000, "The price is too high"),
  location: z.string().trim().min(3, "Enter the area and city").max(80),
  images: z.array(z.string().url()).min(1, "Add at least one photo").max(6, "You can add up to 6 photos"),
});
type Input = z.input<typeof schema>;
type Values = z.output<typeof schema>;

const CONTENT: (keyof Values)[] = ["title", "description", "images", "categoryId", "condition"];

export function ListingForm({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const categories = useCategories();
  const form = useForm<Input, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: listing
      ? { title: listing.title, description: listing.description, categoryId: listing.categoryId, condition: listing.condition, price: String(listing.price), location: listing.location, images: listing.images }
      : { title: "", description: "", categoryId: "", condition: undefined, price: "", location: "", images: [] },
  });

  useEffect(() => {
    if (listing) form.reset({ title: listing.title, description: listing.description, categoryId: listing.categoryId, condition: listing.condition, price: String(listing.price), location: listing.location, images: listing.images });
  }, [listing, form]);

  async function submit(values: Values) {
    try {
      if (listing) {
        const dirty = form.formState.dirtyFields as Partial<Record<keyof Values, unknown>>;
        const changed = Object.fromEntries(Object.entries(values).filter(([key]) => dirty[key as keyof Values]));
        if (!Object.keys(changed).length) {
          toast.info("Nothing changed");
          return;
        }
        const { message } = await api(`/listings/${listing._id}`, { method: "PATCH", body: changed });
        toast.success(message);
      } else {
        const { message } = await api("/listings", { method: "POST", body: values });
        toast.success(message);
      }
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  const { errors, isSubmitting, dirtyFields } = form.formState;
  const contentDirty = listing && CONTENT.some((key) => (dirtyFields as Record<string, unknown>)[key]);
  const price = Number(useWatch({ control: form.control, name: "price" }));
  const priceDrop = listing && !contentDirty && price > 0 && price < listing.price && (listing.status === "approved" || listing.status === "active");

  return (
    <form onSubmit={form.handleSubmit(submit)} noValidate className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <Panel title="Photos">
          <Controller control={form.control} name="images" render={({ field }) => <ImagePicker value={field.value} onChange={field.onChange} max={6} invalid={Boolean(errors.images)} />} />
          <p className="mt-3 text-xs text-muted-foreground">Up to 6 clear photos. The first one is the cover. Show any marks honestly.</p>
          <FieldError errors={[errors.images as { message?: string } | undefined]} />
        </Panel>
        <Panel title="Details">
          <FieldGroup>
            <Field data-invalid={Boolean(errors.title)}>
              <FieldLabel htmlFor="title">Title</FieldLabel>
              <Input id="title" placeholder="Walton 2-door fridge, 180 litre" aria-invalid={Boolean(errors.title)} {...form.register("title")} />
              <FieldError errors={[errors.title]} />
            </Field>
            <Field data-invalid={Boolean(errors.description)}>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea id="description" rows={6} placeholder="How old is it, how was it used, what comes with it, and any marks or faults." aria-invalid={Boolean(errors.description)} {...form.register("description")} />
              <FieldError errors={[errors.description]} />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.categoryId)}>
                <FieldLabel>Category</FieldLabel>
                <Controller
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger aria-invalid={Boolean(errors.categoryId)} className="w-full">
                        <SelectValue placeholder="Choose a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories
                          .filter((category) => category.isActive)
                          .map((category) => (
                            <SelectItem key={category._id} value={category._id}>
                              {category.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.categoryId]} />
              </Field>
              <Field data-invalid={Boolean(errors.condition)}>
                <FieldLabel>Condition</FieldLabel>
                <Controller
                  control={form.control}
                  name="condition"
                  render={({ field }) => (
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <SelectTrigger aria-invalid={Boolean(errors.condition)} className="w-full">
                        <SelectValue placeholder="Choose the condition" />
                      </SelectTrigger>
                      <SelectContent>
                        {CONDITIONS.map((condition) => (
                          <SelectItem key={condition} value={condition}>
                            {CONDITION_LABEL[condition]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.condition]} />
              </Field>
              <Field data-invalid={Boolean(errors.price)}>
                <FieldLabel htmlFor="price">Price (taka)</FieldLabel>
                <Input id="price" inputMode="numeric" placeholder="12500" aria-invalid={Boolean(errors.price)} {...form.register("price")} />
                <FieldError errors={[errors.price]} />
              </Field>
              <Field data-invalid={Boolean(errors.location)}>
                <FieldLabel htmlFor="location">Location</FieldLabel>
                <Input id="location" placeholder="Mirpur, Dhaka" aria-invalid={Boolean(errors.location)} {...form.register("location")} />
                <FieldDescription>Area and city, so nearby buyers find it.</FieldDescription>
                <FieldError errors={[errors.location]} />
              </Field>
            </div>
          </FieldGroup>
        </Panel>
      </div>
      <div className="space-y-4">
        <Panel title={listing ? "Save changes" : "Send for review"} className="xl:sticky xl:top-24">
          {listing && contentDirty && (
            <p className="mb-4 flex items-start gap-2 rounded-lg bg-marigold/15 p-3 text-sm">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" /> Changing photos, title, description, category or condition sends the listing back for review.
            </p>
          )}
          {priceDrop && <p className="mb-4 rounded-lg bg-accent p-3 text-sm text-accent-foreground">A lower price keeps the listing live, and people who saved it are told it dropped to {formatTaka(price)}.</p>}
          {!listing && <p className="mb-4 text-sm text-muted-foreground">Our team checks every new listing, usually within a day. You get a notification when it goes live.</p>}
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />} {listing ? "Save changes" : "Submit listing"}
          </Button>
        </Panel>
      </div>
    </form>
  );
}
