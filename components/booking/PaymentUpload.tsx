"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload } from "lucide-react";
import { formatPHP } from "@/lib/utils";

export default function PaymentUpload({ bookingId, referenceCode, amount }: { bookingId: string; referenceCode: string; amount: number }) {
  const router = useRouter();
  const [method, setMethod] = useState("GCASH");
  const [referenceNo, setReferenceNo] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, amount, method, referenceNo, proofUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit payment");
      router.refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border p-4 bg-background space-y-3">
      <div className="font-semibold flex items-center gap-2"><Upload className="h-4 w-4" />Submit Proof of Payment</div>
      <p className="text-xs text-muted-foreground">Reservation fee: <b>{formatPHP(amount)}</b></p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>Payment Method</Label>
          <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="GCASH">GCash</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="CASH">Cash</option>
          </select>
        </div>
        <div>
          <Label>Reference / Transaction No.</Label>
          <Input value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} required />
        </div>
        <div className="sm:col-span-2">
          <Label>Proof of Payment URL</Label>
          <Input value={proofUrl} onChange={(e) => setProofUrl(e.target.value)} placeholder="Paste image link (Imgur, Drive, etc.)" />
          <p className="text-xs text-muted-foreground mt-1">
            Setup Supabase Storage para sa direct upload. Pansamantala, paste image link.
          </p>
        </div>
      </div>

      {error && <p className="text-destructive text-xs">{error}</p>}

      <Button type="submit" disabled={submitting}>
        {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Submitting...</> : "Submit Payment"}
      </Button>
    </form>
  );
}
