import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { bookingSchema } from "@/lib/validations";
import { generateReferenceCode, calculateBookingTotal } from "@/lib/utils";
import { sendBookingConfirmation } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bookingSchema.parse(body);

    const room = await prisma.room.findUnique({ where: { id: parsed.roomId } });
    if (!room || !room.isActive) {
      return NextResponse.json({ error: "Room not available" }, { status: 400 });
    }

    const checkIn = new Date(parsed.checkIn);
    const checkOut = new Date(parsed.checkOut);

    // Overlap check
    const overlapping = await prisma.booking.findFirst({
      where: {
        roomId: room.id,
        status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] },
        AND: [
          { checkIn: { lt: checkOut } },
          { checkOut: { gt: checkIn } },
        ],
      },
    });
    if (overlapping) {
      return NextResponse.json({ error: "Dates unavailable — please choose different dates." }, { status: 409 });
    }

    // Blocked dates check
    const blocked = await prisma.blockedDate.findFirst({
      where: {
        roomId: room.id,
        AND: [{ startDate: { lt: checkOut } }, { endDate: { gt: checkIn } }],
      },
    });
    if (blocked) {
      return NextResponse.json({ error: "Selected dates are not available." }, { status: 409 });
    }

    const pricing = calculateBookingTotal({
      checkIn, checkOut,
      pricePerNight: Number(room.pricePerNight),
      weekendPrice: room.weekendPrice ? Number(room.weekendPrice) : null,
      numGuests: parsed.numGuests,
      capacity: room.capacity,
      extraPersonFee: room.extraPersonFee ? Number(room.extraPersonFee) : null,
    });

    const reservationPercent = Number(process.env.NEXT_PUBLIC_RESERVATION_FEE_PERCENT || "50");
    const reservationFee = (pricing.total * reservationPercent) / 100;

    // Unique ref code
    let referenceCode = generateReferenceCode();
    for (let i = 0; i < 5; i++) {
      const exists = await prisma.booking.findUnique({ where: { referenceCode } });
      if (!exists) break;
      referenceCode = generateReferenceCode();
    }

    const booking = await prisma.booking.create({
      data: {
        referenceCode,
        roomId: room.id,
        guestName: parsed.guestName,
        guestEmail: parsed.guestEmail,
        guestPhone: parsed.guestPhone,
        guestAddress: parsed.guestAddress,
        numGuests: parsed.numGuests,
        specialRequests: parsed.specialRequests,
        checkIn,
        checkOut,
        nights: pricing.nights,
        subtotal: pricing.subtotal,
        extraFees: pricing.extraFees,
        totalAmount: pricing.total,
        reservationFee,
      },
    });

    await sendBookingConfirmation({
      to: booking.guestEmail,
      guestName: booking.guestName,
      referenceCode: booking.referenceCode,
      roomName: room.name,
      checkIn: checkIn.toLocaleDateString("en-PH"),
      checkOut: checkOut.toLocaleDateString("en-PH"),
      nights: pricing.nights,
      totalAmount: pricing.total,
      reservationFee,
    });

    return NextResponse.json({ referenceCode: booking.referenceCode, id: booking.id });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message || "Booking failed" }, { status: 400 });
  }
}
