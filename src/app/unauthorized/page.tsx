import { ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Not allowed" };

export default function UnauthorizedPage() {
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-destructive/10 text-destructive">
        <ShieldAlert className="size-8" />
      </span>
      <h1 className="mt-6 font-heading text-3xl font-semibold">You do not have access to this page</h1>
      <p className="mt-2 max-w-md text-muted-foreground">This part of Bechedaw belongs to another kind of account. If you think this is a mistake, log in with the right account.</p>
      <div className="mt-8 flex gap-3">
        <Button asChild>
          <Link href="/">Go home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/login">Log in with another account</Link>
        </Button>
      </div>
    </div>
  );
}
