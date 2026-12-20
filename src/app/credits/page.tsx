import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/common/PageHeader";
import { PHOTO_CREDITS } from "@/lib/photos";

export const metadata: Metadata = { title: "Photo credits" };

export default function CreditsPage() {
  return (
    <>
      <PageHeader eyebrow="Credits" title="Photo credits" text="The sample listings use freely licensed photos from Wikimedia Commons. Thank you to every photographer below. Each photo links to its source page and licence." />
      <div className="container-page py-12">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PHOTO_CREDITS.map((photo) => (
            <li key={photo.image} className="flex gap-3 rounded-lg border bg-card p-3">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-muted">
                <Image src={photo.image} alt="" fill sizes="64px" className="object-cover" />
              </div>
              <div className="min-w-0 text-sm">
                <p className="truncate font-medium">{photo.title}</p>
                <p className="truncate text-muted-foreground">by {photo.author}</p>
                <a href={photo.sourcePage} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">
                  {photo.license}, source
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
