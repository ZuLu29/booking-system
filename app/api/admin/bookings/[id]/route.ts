import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { sendBookingStatusUpdate } from "@/lib/email";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const { status, paymentStatus } = body;

    const before = await prisma.booking.findUnique({ where: { id: params.id }, include: { room: true } });
    if (!before) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const updated = await prisma.booking.update({
      where: { id: params.id },
      data: {
        ...(status && { status }),
        ...(paymentStatus && { paymentStatus }),
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: admin.id,
        action: "UPDATE_BOOKING",
        entity: "Booking",
        entityId: params.id,
        metadata: { before: { status: before.status, paymentStatus: before.paymentStatus }, after: { status, paymentStatus } },
      },
    });

    if (status && status !== before.status) {
      await sendBookingStatusUpdate({
        to: before.guestEmail,
        guestName: before.guestName,
        referenceCode: before.referenceCode,
        status,
      });
    }

    return NextResponse.json(updated);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
