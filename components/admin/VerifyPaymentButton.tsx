"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function VerifyPaymentButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function verify() {
    setLoading(true);
    await fetch(`/api/admin/payments/${id}/verify`, { method: "POST" });
    router.refresh();
    setLoading(false);
  }

  return <Button size="sm" disabled={loading} onClick={verify}>{loading ? "..." : "Verify"}</Button>;
}
