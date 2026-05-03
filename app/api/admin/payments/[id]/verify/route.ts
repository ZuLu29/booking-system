import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdmin();
    const payment = await prisma.payment.update({
      where: { id: params.id },
      data: { verified: true, verifiedAt: new Date(), verifiedBy: admin.id },
      include: { booking: true },
    });

    // Recalc booking payment status
    const allPayments = await prisma.payment.findMany({ where: { bookingId: payment.bookingId, verified: true } });
    const totalPaid = allPayments.reduce((sum, p) => sum + Number(p.amount), 0);
    const booking = payment.booking;

    let paymentStatus: "UNPAID" | "PARTIAL" | "PAID" = "UNPAID";
    if (totalPaid >= Number(booking.totalAmount)) paymentStatus = "PAID";
    else if (totalPaid >= Number(booking.reservationFee)) paymentStatus = "PARTIAL";

    await prisma.booking.update({
      where: { id: payment.bookingId },
      data: {
        paymentStatus,
        ...(paymentStatus !== "UNPAID" && booking.status === "PENDING" ? { status: "CONFIRMED" } : {}),
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: admin.id,
        action: "VERIFY_PAYMENT",
        entity: "Payment",
        entityId: params.id,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
