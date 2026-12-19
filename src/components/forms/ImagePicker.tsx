"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

type Props = {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  round?: boolean;
  label?: string;
  invalid?: boolean;
};

export function ImagePicker({ value, onChange, max = 1, round = false, label = "Add a photo", invalid }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);

  async function pick(files: FileList | null) {
    if (!files?.length) return;
    const room = max - value.length;
    const chosen = Array.from(files).slice(0, room);
    if (files.length > room) toast.info(`Only ${max} photo${max === 1 ? "" : "s"} can be added`);
    setBusy(chosen.length);
    const urls: string[] = [];
    for (const file of chosen) {
      try {
        urls.push(await uploadImage(file));
      } catch (error) {
        toast.error((error as Error).message);
      }
      setBusy((count) => count - 1);
    }
    onChange(max === 1 ? urls.slice(0, 1) : [...value, ...urls]);
    if (input.current) input.current.value = "";
  }

  const size = round ? "size-24 rounded-full" : "aspect-square w-full rounded-lg";
  return (
    <div className={cn(round ? "flex items-center gap-4" : "grid grid-cols-3 gap-3 sm:grid-cols-4")}>
      {value.map((url, index) => (
        <div key={url} className={cn("relative overflow-hidden border bg-muted", size)}>
          <Image src={url} alt={`Photo ${index + 1}`} fill sizes="160px" className="object-cover" />
          <button type="button" onClick={() => onChange(value.filter((item) => item !== url))} className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-background/90 shadow" aria-label="Remove photo">
            <X className="size-3.5" />
          </button>
          {!round && index === 0 && max > 1 && <span className="absolute bottom-1 left-1 rounded bg-background/90 px-1.5 text-[11px] font-medium">Cover</span>}
        </div>
      ))}
      {Array.from({ length: busy }).map((_, index) => (
        <div key={`busy-${index}`} className={cn("grid place-items-center border bg-muted", size)}>
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      ))}
      {value.length + busy < max && (
        <button
          type="button"
          onClick={() => input.current?.click()}
          data-invalid={invalid || undefined}
          className={cn("grid place-items-center border-2 border-dashed text-muted-foreground transition-colors hover:border-primary hover:text-primary data-invalid:border-destructive", size)}
        >
          <span className="flex flex-col items-center gap-1 px-2 text-center text-xs">
            <ImagePlus className="size-5" />
            {label}
          </span>
        </button>
      )}
      {round && value.length === 0 && !busy && <p className="text-sm text-muted-foreground">JPG, PNG or WebP, up to 12 MB.</p>}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={max > 1} hidden onChange={(event) => pick(event.target.files)} />
    </div>
  );
}
