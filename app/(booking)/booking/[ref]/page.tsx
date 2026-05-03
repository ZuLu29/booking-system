import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { formatPHP, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PaymentUpload from "@/components/booking/PaymentUpload";
import { CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BookingDetailPage({ params }: { params: { ref: string } }) {
  const booking = await prisma.booking.findUnique({
    where: { referenceCode: params.ref.toUpperCase() },
    include: { room: true, payments: true },
  });

  if (!booking) notFound();

  const gcash = process.env.NEXT_PUBLIC_GCASH_NUMBER || "09XX-XXX-XXXX";
  const gcashName = process.env.NEXT_PUBLIC_GCASH_NAME || "-";
  const bank = process.env.NEXT_PUBLIC_BANK_NAME || "-";
  const bankAcct = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER || "-";
  const bankName = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME || "-";

  return (
    <div className="container py-10 max-w-3xl space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h1 className="text-3xl font-bold">Booking Received!</h1>
        <p className="text-muted-foreground">Reference code: <code className="font-mono font-semibold">{booking.referenceCode}</code></p>
        <Badge variant={booking.status === "CONFIRMED" ? "success" : booking.status === "PENDING" ? "warning" : "secondary"}>
          {booking.status}
        </Badge>
      </div>

      <Card>
        <CardHeader><CardTitle>Booking Details</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4 text-sm">
          <div><div className="text-muted-foreground">Guest</div><div className="font-medium">{booking.guestName}</div></div>
          <div><div className="text-muted-foreground">Room</div><div className="font-medium">{booking.room.name}</div></div>
          <div><div className="text-muted-foreground">Check-in</div><div className="font-medium">{formatDate(booking.checkIn)}</div></div>
          <div><div className="text-muted-foreground">Check-out</div><div className="font-medium">{formatDate(booking.checkOut)}</div></div>
          <div><div className="text-muted-foreground">Guests</div><div className="font-medium">{booking.numGuests}</div></div>
          <div><div className="text-muted-foreground">Nights</div><div className="font-medium">{booking.nights}</div></div>
          <div className="sm:col-span-2 border-t pt-3 flex justify-between">
            <span className="text-muted-foreground">Total Amount</span>
            <span className="font-semibold text-lg">{formatPHP(Number(booking.totalAmount))}</span>
          </div>
          <div className="sm:col-span-2 flex justify-between text-amber-700">
            <span>Reservation Fee Due</span>
            <span className="font-bold">{formatPHP(Number(booking.reservationFee))}</span>
          </div>
        </CardContent>
      </Card>

      {booking.paymentStatus !== "PAID" && (
        <Card>
          <CardHeader><CardTitle>Payment Instructions</CardTitle></CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-lg border p-4 bg-muted/30">
              <div className="font-semibold mb-2">Option 1: GCash</div>
              <div>Number: <span className="font-mono">{gcash}</span></div>
              <div>Name: {gcashName}</div>
            </div>
            <div className="rounded-lg border p-4 bg-muted/30">
              <div className="font-semibold mb-2">Option 2: Bank Transfer</div>
              <div>Bank: {bank}</div>
              <div>Account Name: {bankName}</div>
              <div>Account Number: <span className="font-mono">{bankAcct}</span></div>
            </div>
            <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-amber-900">
              Pakisabi na ilagay sa reference/note: <b>{booking.referenceCode}</b>
            </div>
            <PaymentUpload bookingId={booking.id} referenceCode={booking.referenceCode} amount={Number(booking.reservationFee)} />
          </CardContent>
        </Card>
      )}

      {booking.payments.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Payment History</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {booking.payments.map((p) => (
              <div key={p.id} className="flex justify-between border-b pb-2">
                <div>
                  <div className="font-medium">{p.method} — {formatPHP(Number(p.amount))}</div>
                  <div className="text-xs text-muted-foreground">{p.referenceNo || "-"} · {formatDate(p.createdAt)}</div>
                </div>
                <Badge variant={p.verified ? "success" : "warning"}>{p.verified ? "Verified" : "Pending"}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
