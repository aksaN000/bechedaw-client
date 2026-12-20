"use client";

import { Ban, Check, ClipboardList, ExternalLink, PauseCircle, PlayCircle, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { PageTitle, TableShell, TableSkeleton, ToneBadge } from "@/components/dashboard/ui";
import { UserAvatar } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type Page, query } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { SellerApplication, UserProfile } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { useAdminAction } from "./useAdminAction";

const STATUSES = [
  { value: "", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

function Tabs({ items, value, onChange }: { items: { value: string; label: string }[]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex w-fit gap-1 rounded-lg bg-muted p-1">
      {items.map((item) => (
        <button key={item.label} type="button" onClick={() => onChange(item.value)} className={cn("rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground", value === item.value && "bg-card text-foreground shadow-sm")}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function SellersAdmin() {
  const params = useSearchParams();
  const router = useRouter();
  const tab = params.get("tab") === "applications" ? "applications" : "sellers";
  return (
    <>
      <PageTitle title="Sellers" text="Review applications, and suspend or ban sellers who break the rules." />
      <div className="mb-5">
        <Tabs
          items={[
            { value: "sellers", label: "Seller accounts" },
            { value: "applications", label: "Applications" },
          ]}
          value={tab}
          onChange={(value) => router.replace(value === "applications" ? "?tab=applications" : "?", { scroll: false })}
        />
      </div>
      {tab === "sellers" ? <SellerAccounts /> : <Applications />}
    </>
  );
}

function SellerAccounts() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Page<UserProfile>>(`/users${query({ role: "seller", sellerStatus: status, page, limit: 12 })}`);
  const act = useAdminAction(reload);

  return (
    <div className="space-y-4">
      <Tabs items={STATUSES} value={status} onChange={(value) => (setStatus(value), setPage(1))} />
      {error ? (
        <EmptyState title="Sellers could not load" text={error} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.items.length === 0 ? (
        <EmptyState title="No sellers here" />
      ) : (
        <>
          <TableShell>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Seller</TableHead>
                  <TableHead>Shop</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((seller) => (
                  <TableRow key={seller._id}>
                    <TableCell>
                      <Link href={`/dashboard/admin/users/${seller._id}`} className="flex items-center gap-3 hover:text-primary">
                        <UserAvatar name={seller.name} image={seller.profileImage} className="size-9" />
                        <span>
                          <span className="block font-medium">{seller.name}</span>
                          <span className="block text-xs text-muted-foreground">{seller.email}</span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm">{seller.businessName ?? <span className="text-muted-foreground">Not set</span>}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <ToneBadge tone={seller.sellerStatus === "approved" ? "good" : seller.sellerStatus === "pending" ? "warn" : "bad"}>{seller.sellerStatus}</ToneBadge>
                        {seller.sellerSuspended && <ToneBadge tone="warn">Suspended</ToneBadge>}
                        {seller.isBanned && <ToneBadge tone="bad">Banned</ToneBadge>}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(seller.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1.5">
                        <Button variant="ghost" size="icon-sm" asChild aria-label="Listings">
                          <Link href={`/dashboard/admin/listings?seller=${seller._id}`}>
                            <ClipboardList />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon-sm" asChild aria-label="Details and sales">
                          <Link href={`/dashboard/admin/users/${seller._id}`}>
                            <ExternalLink />
                          </Link>
                        </Button>
                        {seller.sellerStatus === "approved" &&
                          !seller.isBanned &&
                          (seller.sellerSuspended ? (
                            <ConfirmDialog
                              trigger={
                                <Button variant="outline" size="sm">
                                  <PlayCircle /> Restore
                                </Button>
                              }
                              title={`Reopen ${seller.businessName ?? seller.name}?`}
                              description="Their listings come back and they can list again."
                              confirmLabel="Reopen shop"
                              onConfirm={() => act(`/users/${seller._id}/suspend`, "PATCH", { suspended: false }, "Shop reopened")}
                            />
                          ) : (
                            <ConfirmDialog
                              trigger={
                                <Button variant="outline" size="sm">
                                  <PauseCircle /> Suspend
                                </Button>
                              }
                              title={`Suspend ${seller.businessName ?? seller.name}?`}
                              description="Their listings are hidden and they cannot add or edit listings. They can still log in, buy, and ship orders already paid."
                              confirmLabel="Suspend shop"
                              destructive
                              reason={{ label: "Reason shown to the seller", min: 5, placeholder: "Several buyers reported items not as described." }}
                              onConfirm={(reason) => act(`/users/${seller._id}/suspend`, "PATCH", { suspended: true, reason }, "Shop suspended")}
                            />
                          ))}
                        {!seller.isBanned ? (
                          <ConfirmDialog
                            trigger={
                              <Button variant="destructive" size="sm">
                                <Ban /> Ban
                              </Button>
                            }
                            title={`Ban ${seller.name}?`}
                            description="They cannot log in and all their listings are hidden. Past orders are kept."
                            confirmLabel="Ban account"
                            destructive
                            onConfirm={() => act(`/users/${seller._id}/ban`, "PATCH", { isBanned: true }, "Banned")}
                          />
                        ) : (
                          <ConfirmDialog
                            trigger={<Button variant="outline" size="sm">Unban</Button>}
                            title={`Unban ${seller.name}?`}
                            description="They can log in again and their listings come back."
                            confirmLabel="Unban"
                            onConfirm={() => act(`/users/${seller._id}/ban`, "PATCH", { isBanned: false }, "Unbanned")}
                          />
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableShell>
          <Pagination page={page} totalPages={data.meta.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function Applications() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Page<SellerApplication>>(`/seller-applications${query({ status, page, limit: 10 })}`);
  const act = useAdminAction(reload);

  return (
    <div className="space-y-4">
      <Tabs items={[STATUSES[2], STATUSES[1], STATUSES[3], STATUSES[0]]} value={status} onChange={(value) => (setStatus(value), setPage(1))} />
      {error ? (
        <EmptyState title="Applications could not load" text={error} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.items.length === 0 ? (
        <EmptyState title={status === "pending" ? "No applications waiting" : "Nothing here"} text={status === "pending" ? "New seller applications show up here." : undefined} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {data.items.map((application) => {
              const isLink = application.nidOrDocument.startsWith("http");
              return (
                <article key={application._id} className="flex flex-col rounded-xl border bg-card p-5 shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{application.businessName}</h3>
                      <p className="text-sm text-muted-foreground">
                        {application.applicant.name}, {application.applicant.email}
                      </p>
                    </div>
                    <ToneBadge tone={application.status === "approved" ? "good" : application.status === "pending" ? "warn" : "bad"}>{application.status}</ToneBadge>
                  </div>
                  <p className="mt-3 flex-1 text-sm">{application.businessDescription}</p>
                  <dl className="mt-4 space-y-1 border-t pt-3 text-sm">
                    <div className="flex gap-2">
                      <dt className="text-muted-foreground">ID document:</dt>
                      <dd>
                        {isLink ? (
                          <a href={application.nidOrDocument} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                            View upload
                          </a>
                        ) : (
                          application.nidOrDocument || <span className="text-destructive">None attached</span>
                        )}
                      </dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="text-muted-foreground">Applied:</dt>
                      <dd>{formatDate(application.createdAt)}</dd>
                    </div>
                    {application.rejectionReason && (
                      <div className="flex gap-2">
                        <dt className="text-muted-foreground">Reason:</dt>
                        <dd>{application.rejectionReason}</dd>
                      </div>
                    )}
                  </dl>
                  {application.status === "pending" && (
                    <div className="mt-4 flex gap-2">
                      <ConfirmDialog
                        trigger={
                          <Button size="sm">
                            <Check /> Approve
                          </Button>
                        }
                        title={`Approve ${application.businessName}?`}
                        description="The account becomes an approved seller and can start listing. They get a notification."
                        confirmLabel="Approve"
                        onConfirm={() => act(`/seller-applications/${application._id}/review`, "PATCH", { decision: "approve" }, "Approved")}
                      />
                      <ConfirmDialog
                        trigger={
                          <Button size="sm" variant="destructive">
                            <X /> Reject
                          </Button>
                        }
                        title={`Reject ${application.businessName}?`}
                        description="The applicant is told why and can apply again."
                        confirmLabel="Reject"
                        destructive
                        reason={{ label: "Reason shown to the applicant", min: 10, placeholder: "The ID photo is blurry. Please upload a clearer one." }}
                        onConfirm={(reason) => act(`/seller-applications/${application._id}/review`, "PATCH", { decision: "reject", reason }, "Rejected")}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <Pagination page={page} totalPages={data.meta.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
