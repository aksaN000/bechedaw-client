"use client";

import { Loader2, Truck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ShipDialog({ onShip }: { onShip: (note: string) => Promise<unknown> }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Truck /> Mark as shipped
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mark this order as shipped</DialogTitle>
          <DialogDescription>Add the courier and tracking number so the buyer can follow it. This is optional.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="ship-note">Courier and tracking</Label>
          <Input id="ship-note" maxLength={200} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Pathao Courier, tracking 482913" />
        </div>
        <DialogFooter>
          <Button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onShip(note.trim());
                setOpen(false);
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy && <Loader2 className="animate-spin" />} Confirm shipped
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
