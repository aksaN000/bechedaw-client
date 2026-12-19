"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl border bg-muted">
        {images[active] && <Image src={images[active]} alt={title} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {images.map((url, index) => (
            <button key={url} type="button" onClick={() => setActive(index)} aria-label={`Show photo ${index + 1}`} className={cn("relative aspect-square overflow-hidden rounded-lg border-2", index === active ? "border-primary" : "border-transparent opacity-75 hover:opacity-100")}>
              <Image src={url} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
