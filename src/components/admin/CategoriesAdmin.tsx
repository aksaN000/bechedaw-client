"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { EmptyState } from "@/components/common/EmptyState";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { PageTitle, TableShell, TableSkeleton, ToneBadge } from "@/components/dashboard/ui";
import { ImagePicker } from "@/components/forms/ImagePicker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Category } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useAdminAction } from "./useAdminAction";

const schema = z.object({
  name: z.string().trim().min(2, "The name needs at least 2 characters").max(40),
  description: z.string().trim().max(240, "Keep it under 240 characters"),
  image: z.string(),
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;

export function CategoriesAdmin() {
  const { data, error, reload } = useApi<Category[]>("/categories?all=true");
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const act = useAdminAction(reload);

  return (
    <>
      <PageTitle
        title="Categories"
        text="Add, rename or hide categories. A category that still has listings cannot be deleted; hide it instead."
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus /> New category
          </Button>
        }
      />
      {error ? (
        <EmptyState title="Categories could not load" text={error} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.length === 0 ? (
        <EmptyState title="No categories yet" action={<Button onClick={() => setEditing("new")}>Add the first one</Button>} />
      ) : (
        <TableShell>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Live listings</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((category) => (
                <TableRow key={category._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">{category.image && <Image src={category.image} alt="" fill sizes="40px" className="object-cover" />}</div>
                      <span className="font-medium">{category.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-80 truncate text-sm text-muted-foreground">{category.description}</TableCell>
                  <TableCell className="text-right tabular-nums">{category.listingCount ?? 0}</TableCell>
                  <TableCell>{category.isActive ? <ToneBadge tone="good">Active</ToneBadge> : <ToneBadge tone="muted">Hidden</ToneBadge>}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(category.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label="Edit" onClick={() => setEditing(category)}>
                        <Pencil />
                      </Button>
                      <ConfirmDialog
                        trigger={
                          <Button variant="ghost" size="icon-sm" aria-label="Delete" className="text-destructive">
                            <Trash2 />
                          </Button>
                        }
                        title={`Delete ${category.name}?`}
                        description="This only works when no listings use the category. Otherwise, hide it instead."
                        confirmLabel="Delete"
                        destructive
                        onConfirm={() => act(`/categories/${category._id}`, "DELETE", undefined, "Deleted")}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableShell>
      )}
      <CategoryDialog
        key={editing === "new" ? "new" : (editing?._id ?? "closed")}
        category={editing === "new" ? null : editing}
        open={editing !== null}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          reload();
        }}
      />
    </>
  );
}

function CategoryDialog({ category, open, onClose, onSaved }: { category: Category | null; open: boolean; onClose: () => void; onSaved: () => void }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: category?.name ?? "", description: category?.description ?? "", image: category?.image ?? "", isActive: category?.isActive ?? true },
  });
  const { errors, isSubmitting } = form.formState;

  async function save(values: Values) {
    try {
      const { message } = await api(category ? `/categories/${category._id}` : "/categories", { method: category ? "PATCH" : "POST", body: values });
      toast.success(message);
      onSaved();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{category ? `Edit ${category.name}` : "New category"}</DialogTitle>
          <DialogDescription>Shown in the navbar search, on the categories page and in the listing form.</DialogDescription>
        </DialogHeader>
        <form id="category-form" onSubmit={form.handleSubmit(save)} noValidate>
          <FieldGroup>
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="cat-name">Name</FieldLabel>
              <Input id="cat-name" aria-invalid={Boolean(errors.name)} {...form.register("name")} />
              <FieldError errors={[errors.name]} />
            </Field>
            <Field data-invalid={Boolean(errors.description)}>
              <FieldLabel htmlFor="cat-description">Description</FieldLabel>
              <Textarea id="cat-description" rows={3} aria-invalid={Boolean(errors.description)} {...form.register("description")} />
              <FieldError errors={[errors.description]} />
            </Field>
            <Field>
              <FieldLabel>Image</FieldLabel>
              <div className="w-32">
                <Controller control={form.control} name="image" render={({ field }) => <ImagePicker value={field.value ? [field.value] : []} onChange={(urls) => field.onChange(urls[0] ?? "")} />} />
              </div>
            </Field>
            <Controller
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <label className="flex items-center gap-3 text-sm">
                  <Switch checked={field.value} onCheckedChange={field.onChange} /> Active and visible to buyers and sellers
                </label>
              )}
            />
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button type="submit" form="category-form" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" />} Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
