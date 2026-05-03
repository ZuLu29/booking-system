import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  bookingId: z.string().uuid(),
  amount: z.number().positive(),
  method: z.enum(["GCASH", "BANK_TRANSFER", "CASH"]),
  referenceNo: z.string().optional(),
  proofUrl: z.string().url().optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.parse(body);

    const booking = await prisma.booking.findUnique({ where: { id: parsed.bookingId } });
    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

    await prisma.payment.create({
      data: {
        bookingId: parsed.bookingId,
        amount: parsed.amount,
        method: parsed.method,
        referenceNo: parsed.referenceNo,
        proofUrl: parsed.proofUrl || null,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
