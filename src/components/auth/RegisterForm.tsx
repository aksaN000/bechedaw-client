"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, ShoppingBag, Store } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImagePicker } from "@/components/forms/ImagePicker";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { forgetToken } from "@/lib/api";
import { signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { GoogleButton } from "./GoogleButton";

const schema = z
  .object({
    name: z.string().trim().min(2, "Your name needs at least 2 characters").max(60, "Keep your name under 60 characters"),
    email: z.email("Enter a valid email address"),
    password: z
      .string()
      .min(6, "Use at least 6 characters")
      .regex(/[A-Z]/, "Add at least one uppercase letter")
      .regex(/[a-z]/, "Add at least one lowercase letter"),
    confirm: z.string().min(1, "Type the password again"),
    image: z.string().url("Add a profile photo"),
    accountType: z.enum(["buy", "sell"], { error: "Choose how you want to use Bechedaw" }),
  })
  .refine((values) => values.password === values.confirm, { message: "The passwords do not match", path: ["confirm"] });
type Values = z.infer<typeof schema>;

const CHOICES = [
  { value: "buy", title: "I want to buy", text: "Browse, save and buy from verified sellers. Ready right away.", icon: ShoppingBag },
  { value: "sell", title: "I want to sell", text: "List your things once an admin checks your seller details.", icon: Store },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", confirm: "", image: "", accountType: params.get("as") === "sell" ? "sell" : "buy" },
  });

  async function submit({ name, email, password, image, accountType }: Values) {
    const { error } = await signUp.email({ name, email, password, image, accountType });
    if (error) {
      const taken = error.code === "USER_ALREADY_EXISTS" || error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" || error.status === 422;
      const message = taken ? "An account with this email already exists. Try logging in." : (error.message ?? "Could not create the account. Please try again.");
      if (taken) form.setError("email", { message });
      toast.error(message);
      return;
    }
    forgetToken();
    if (accountType === "sell") {
      toast.success("Account created. Tell us about your shop so an admin can approve it.");
      router.push("/dashboard/seller");
    } else {
      toast.success("Welcome to Bechedaw. Your account is ready.");
      const redirect = params.get("redirect");
      router.push(redirect?.startsWith("/") ? redirect : "/dashboard/user");
    }
    router.refresh();
  }

  const { errors, isSubmitting } = form.formState;
  const choice = useWatch({ control: form.control, name: "accountType" });
  return (
    <>
      <form onSubmit={form.handleSubmit(submit)} noValidate>
        <FieldGroup>
          <Field data-invalid={Boolean(errors.accountType)}>
            <FieldLabel>How will you use Bechedaw?</FieldLabel>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup">
              {CHOICES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={choice === item.value}
                  onClick={() => form.setValue("accountType", item.value, { shouldValidate: true })}
                  className={cn("relative rounded-xl border p-4 text-left transition-colors hover:border-primary", choice === item.value && "border-primary bg-accent")}
                >
                  {choice === item.value && <Check className="absolute top-3 right-3 size-4 text-primary" />}
                  <item.icon className="mb-2 size-5 text-primary" />
                  <span className="block text-sm font-semibold">{item.title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{item.text}</span>
                </button>
              ))}
            </div>
            <FieldError errors={[errors.accountType]} />
          </Field>
          <Field data-invalid={Boolean(errors.image)}>
            <FieldLabel>Profile photo</FieldLabel>
            <Controller control={form.control} name="image" render={({ field }) => <ImagePicker round value={field.value ? [field.value] : []} onChange={(urls) => field.onChange(urls[0] ?? "")} invalid={Boolean(errors.image)} label="Upload" />} />
            <FieldError errors={[errors.image]} />
          </Field>
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input id="name" autoComplete="name" aria-invalid={Boolean(errors.name)} {...form.register("name")} />
            <FieldError errors={[errors.name]} />
          </Field>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...form.register("email")} />
            <FieldError errors={[errors.email]} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.password)}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input id="password" type="password" autoComplete="new-password" aria-invalid={Boolean(errors.password)} {...form.register("password")} />
              <FieldError errors={[errors.password]} />
            </Field>
            <Field data-invalid={Boolean(errors.confirm)}>
              <FieldLabel htmlFor="confirm">Confirm password</FieldLabel>
              <Input id="confirm" type="password" autoComplete="new-password" aria-invalid={Boolean(errors.confirm)} {...form.register("confirm")} />
              <FieldError errors={[errors.confirm]} />
            </Field>
          </div>
          <FieldDescription className="-mt-3">At least 6 characters, with an uppercase and a lowercase letter.</FieldDescription>
          <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" />} Create account
          </Button>
        </FieldGroup>
      </form>
      <GoogleButton redirect="/dashboard/user" />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
