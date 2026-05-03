import { prisma } from "@/lib/db";
import { formatPHP, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import BookingActions from "@/components/admin/BookingActions";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const bookings = await prisma.booking.findMany({
    include: { room: true, payments: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Bookings</h1>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/30 text-xs uppercase">
              <tr>
                <th className="text-left p-3">Ref</th>
                <th className="text-left p-3">Guest</th>
                <th className="text-left p-3">Room</th>
                <th className="text-left p-3">Dates</th>
                <th className="text-right p-3">Total</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Payment</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="p-3 font-mono text-xs">{b.referenceCode}</td>
                  <td className="p-3">
                    <div className="font-medium">{b.guestName}</div>
                    <div className="text-xs text-muted-foreground">{b.guestEmail}</div>
                  </td>
                  <td className="p-3">{b.room.name}</td>
                  <td className="p-3 text-xs">
                    {formatDate(b.checkIn)}<br />→ {formatDate(b.checkOut)}
                  </td>
                  <td className="p-3 text-right font-semibold">{formatPHP(Number(b.totalAmount))}</td>
                  <td className="p-3"><Badge variant={b.status === "CONFIRMED" ? "success" : b.status === "PENDING" ? "warning" : "secondary"}>{b.status}</Badge></td>
                  <td className="p-3"><Badge variant={b.paymentStatus === "PAID" ? "success" : "outline"}>{b.paymentStatus}</Badge></td>
                  <td className="p-3"><BookingActions id={b.id} status={b.status} /></td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No bookings yet.</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
