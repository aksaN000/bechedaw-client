import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <div className="tag-shape flex items-center gap-3 bg-marigold py-3 pr-6 pl-10 text-marigold-foreground">
        <span className="font-heading text-5xl font-semibold">404</span>
      </div>
      <h1 className="mt-8 font-heading text-3xl font-semibold">This page has been sold</h1>
      <p className="mt-2 max-w-md text-muted-foreground">Just kidding. The page you are looking for does not exist, or it moved somewhere else.</p>
      <div className="mt-8 flex gap-3">
        <Button asChild>
          <Link href="/">Go home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/listings">Browse listings</Link>
        </Button>
      </div>
    </div>
  );
}
