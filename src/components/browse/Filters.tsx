"use client";

import { MapPin, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCategories } from "@/lib/categories";
import { CONDITION_LABEL } from "@/lib/format";
import { cn } from "@/lib/utils";

export type FilterValues = { category: string; condition: string; minPrice: string; maxPrice: string; location: string; featured: string };

const ANYWHERE = "anywhere";
const CITIES = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Cumilla", "Mymensingh", "Rangpur"];

export function Filters({ values, onChange, onReset }: { values: FilterValues; onChange: (patch: Partial<FilterValues>) => void; onReset: () => void }) {
  const categories = useCategories();
  const [min, setMin] = useState(values.minPrice);
  const [max, setMax] = useState(values.maxPrice);
  const chip = (active: boolean) => cn("rounded-full border px-3 py-1.5 text-sm transition-colors hover:border-primary", active && "border-primary bg-accent font-medium text-accent-foreground");

  return (
    <div className="space-y-7">
      <section>
        <h3 className="mb-3 text-sm font-semibold">Category</h3>
        <div className="flex flex-col gap-0.5">
          <button type="button" onClick={() => onChange({ category: "" })} className={cn("flex justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-muted", !values.category && "bg-accent font-medium text-accent-foreground")}>
            All categories
          </button>
          {categories.map((category) => (
            <button key={category._id} type="button" onClick={() => onChange({ category: category.slug })} className={cn("flex justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-muted", values.category === category.slug && "bg-accent font-medium text-accent-foreground")}>
              <span>{category.name}</span>
              <span className="text-xs text-muted-foreground">{category.listingCount ?? 0}</span>
            </button>
          ))}
        </div>
      </section>
      <section>
        <h3 className="mb-3 text-sm font-semibold">Condition</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={chip(!values.condition)} onClick={() => onChange({ condition: "" })}>
            Any
          </button>
          {Object.entries(CONDITION_LABEL).map(([value, label]) => (
            <button key={value} type="button" className={chip(values.condition === value)} onClick={() => onChange({ condition: value })}>
              {label}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h3 className="mb-3 text-sm font-semibold">Price (taka)</h3>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            onChange({ minPrice: min, maxPrice: max });
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="min" className="sr-only">
                Lowest price
              </Label>
              <Input id="min" inputMode="numeric" placeholder="Min" value={min} onChange={(event) => setMin(event.target.value.replace(/\D/g, ""))} />
            </div>
            <div>
              <Label htmlFor="max" className="sr-only">
                Highest price
              </Label>
              <Input id="max" inputMode="numeric" placeholder="Max" value={max} onChange={(event) => setMax(event.target.value.replace(/\D/g, ""))} />
            </div>
          </div>
          <Button type="submit" variant="outline" size="sm" className="w-full">
            Apply price
          </Button>
        </form>
      </section>
      <section>
        <h3 className="mb-3 text-sm font-semibold">Location</h3>
        <Select value={values.location || ANYWHERE} onValueChange={(value) => onChange({ location: value === ANYWHERE ? "" : value })}>
          <SelectTrigger className="w-full" aria-label="Location">
            <MapPin className="size-4 text-muted-foreground" aria-hidden />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANYWHERE}>Anywhere in Bangladesh</SelectItem>
            {CITIES.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>
      <section>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-primary" checked={values.featured === "true"} onChange={(event) => onChange({ featured: event.target.checked ? "true" : "" })} />
          Featured listings only
        </label>
      </section>
      <Button variant="ghost" size="sm" onClick={onReset} className="text-muted-foreground">
        <RotateCcw /> Clear all filters
      </Button>
    </div>
  );
}
