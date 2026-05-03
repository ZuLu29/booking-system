import { prisma } from "@/lib/db";
import { formatPHP } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [totalBookings, pendingBookings, confirmedBookings, rooms] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.booking.count({ where: { status: "CONFIRMED" } }),
    prisma.room.count({ where: { isActive: true } }),
  ]);

  const revenue = await prisma.booking.aggregate({
    _sum: { totalAmount: true },
    where: { paymentStatus: "PAID" },
  });

  const upcoming = await prisma.booking.findMany({
    where: { status: { in: ["PENDING", "CONFIRMED"] }, checkIn: { gte: new Date() } },
    include: { room: true },
    orderBy: { checkIn: "asc" },
    take: 5,
  });

  const stats = [
    { label: "Total Bookings", value: totalBookings },
    { label: "Pending", value: pendingBookings },
    { label: "Confirmed", value: confirmedBookings },
    { label: "Active Rooms", value: rooms },
    { label: "Revenue (Paid)", value: formatPHP(Number(revenue._sum.totalAmount || 0)) },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground">{s.label}</div>
              <div className="text-2xl font-bold mt-1">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>Upcoming Bookings</CardTitle></CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming bookings.</p>
          ) : (
            <div className="divide-y text-sm">
              {upcoming.map((b) => (
                <div key={b.id} className="flex justify-between py-3">
                  <div>
                    <div className="font-medium">{b.guestName} · {b.room.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(b.checkIn).toLocaleDateString("en-PH")} → {new Date(b.checkOut).toLocaleDateString("en-PH")} · {b.nights} nights
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs">{b.status}</div>
                    <div className="font-semibold">{formatPHP(Number(b.totalAmount))}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
