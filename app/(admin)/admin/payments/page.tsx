import { prisma } from "@/lib/db";
import { formatPHP, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import VerifyPaymentButton from "@/components/admin/VerifyPaymentButton";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const payments = await prisma.payment.findMany({
    include: { booking: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Payments</h1>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/30 text-xs uppercase">
              <tr>
                <th className="text-left p-3">Date</th>
                <th className="text-left p-3">Booking</th>
                <th className="text-left p-3">Method</th>
                <th className="text-right p-3">Amount</th>
                <th className="text-left p-3">Reference</th>
                <th className="text-left p-3">Proof</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 text-xs">{formatDate(p.createdAt)}</td>
                  <td className="p-3 font-mono text-xs">{p.booking.referenceCode}</td>
                  <td className="p-3">{p.method}</td>
                  <td className="p-3 text-right">{formatPHP(Number(p.amount))}</td>
                  <td className="p-3 text-xs">{p.referenceNo || "-"}</td>
                  <td className="p-3">{p.proofUrl ? <a className="text-primary underline text-xs" href={p.proofUrl} target="_blank">View</a> : "-"}</td>
                  <td className="p-3">
                    {p.verified ? <Badge variant="success">Verified</Badge> : <VerifyPaymentButton id={p.id} />}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No payments yet.</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
