import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthShell title="Join Bechedaw" subtitle="One free account to buy, save and sell pre-owned things near you.">
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
