"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function BookingActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function update(newStatus: string) {
    setLoading(true);
    await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    router.refresh();
    setLoading(false);
  }

  return (
    <div className="flex gap-1">
      {status === "PENDING" && (
        <>
          <Button size="sm" variant="outline" disabled={loading} onClick={() => update("CONFIRMED")}>Confirm</Button>
          <Button size="sm" variant="ghost" disabled={loading} onClick={() => update("REJECTED")}>Reject</Button>
        </>
      )}
      {status === "CONFIRMED" && (
        <Button size="sm" variant="outline" disabled={loading} onClick={() => update("CHECKED_IN")}>Check-in</Button>
      )}
      {status === "CHECKED_IN" && (
        <Button size="sm" variant="outline" disabled={loading} onClick={() => update("CHECKED_OUT")}>Check-out</Button>
      )}
    </div>
  );
}
