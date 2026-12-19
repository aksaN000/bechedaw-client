"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { forgetToken } from "@/lib/api";
import { signIn } from "@/lib/auth-client";
import { dashboardHome } from "@/lib/roles";
import { GoogleButton } from "./GoogleButton";

const schema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
type Values = z.infer<typeof schema>;

const DEMO = [
  { label: "Buyer", email: "buyer@bechedaw.demo" },
  { label: "Seller", email: "seller@bechedaw.demo" },
  { label: "Pending seller", email: "pending@bechedaw.demo" },
];

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect");
  const [show, setShow] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  async function submit(values: Values) {
    const { data, error } = await signIn.email(values);
    if (error) {
      const message = error.status === 401 ? "That email and password do not match an account" : (error.message ?? "Could not log in. Please try again.");
      form.setError("password", { message });
      toast.error(message);
      return;
    }
    forgetToken();
    toast.success(`Welcome back, ${data.user.name.split(" ")[0]}`);
    router.push(redirect?.startsWith("/") ? redirect : dashboardHome(data.user as { role?: string }));
    router.refresh();
  }

  const { errors, isSubmitting } = form.formState;
  return (
    <>
      <form onSubmit={form.handleSubmit(submit)} noValidate>
        <FieldGroup>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...form.register("email")} />
            <FieldError errors={[errors.email]} />
          </Field>
          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <div className="relative">
              <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" className="pr-10" aria-invalid={Boolean(errors.password)} {...form.register("password")} />
              <button type="button" onClick={() => setShow((value) => !value)} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground" aria-label={show ? "Hide password" : "Show password"}>
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <FieldError errors={[errors.password]} />
          </Field>
          <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" />} Log in
          </Button>
        </FieldGroup>
      </form>
      <GoogleButton redirect={redirect ?? "/dashboard/user"} />
      <div className="mt-6 rounded-xl border border-dashed bg-muted/50 p-4">
        <p className="text-sm font-medium">Try a demo account</p>
        <p className="mb-3 text-xs text-muted-foreground">Fills the form with a sample account so you can look around.</p>
        <div className="flex flex-wrap gap-2">
          {DEMO.map((account) => (
            <Button
              key={account.email}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                form.setValue("email", account.email, { shouldValidate: true });
                form.setValue("password", "Demo@1234", { shouldValidate: true });
              }}
            >
              {account.label}
            </Button>
          ))}
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Bechedaw?{" "}
        <Link href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"} className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
