import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM = process.env.RESEND_FROM_EMAIL || "Villa El Dantess <onboarding@resend.dev>";

export async function sendBookingConfirmation(params: {
  to: string;
  guestName: string;
  referenceCode: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalAmount: number;
  reservationFee: number;
}) {
  if (!resend) {
    console.warn("[email] RESEND_API_KEY not set — skipping email send");
    return;
  }

  const peso = (n: number) => `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

  const html = `
    <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: auto; padding: 24px;">
      <h2 style="color:#0f766e;">Booking Received — Villa El Dantess</h2>
      <p>Hi ${params.guestName},</p>
      <p>Salamat sa iyong booking! Narito ang iyong booking details:</p>
      <table style="width:100%; border-collapse:collapse; margin: 16px 0;">
        <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Reference</b></td><td style="padding:8px; border-bottom:1px solid #eee;">${params.referenceCode}</td></tr>
        <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Room</b></td><td style="padding:8px; border-bottom:1px solid #eee;">${params.roomName}</td></tr>
        <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Check-in</b></td><td style="padding:8px; border-bottom:1px solid #eee;">${params.checkIn}</td></tr>
        <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Check-out</b></td><td style="padding:8px; border-bottom:1px solid #eee;">${params.checkOut}</td></tr>
        <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Nights</b></td><td style="padding:8px; border-bottom:1px solid #eee;">${params.nights}</td></tr>
        <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Total</b></td><td style="padding:8px; border-bottom:1px solid #eee;">${peso(params.totalAmount)}</td></tr>
        <tr><td style="padding:8px;"><b>Reservation Fee Due</b></td><td style="padding:8px; color:#b91c1c;"><b>${peso(params.reservationFee)}</b></td></tr>
      </table>
      <p>Para kumpirmahin ang booking, mag-send po kayo ng reservation fee via GCash o bank transfer at i-upload ang proof of payment sa aming website.</p>
      <p>Status: <b>PENDING PAYMENT</b></p>
      <hr style="margin:24px 0; border:none; border-top:1px solid #e5e7eb;"/>
      <p style="color:#6b7280; font-size: 14px;">Villa El Dantess · Puerto Princesa City, Palawan</p>
    </div>
  `;

  try {
    await resend.emails.send({
      from: FROM,
      to: params.to,
      subject: `Booking Received — ${params.referenceCode}`,
      html,
    });
  } catch (e) {
    console.error("[email] send failed", e);
  }
}

export async function sendBookingStatusUpdate(params: {
  to: string;
  guestName: string;
  referenceCode: string;
  status: string;
  message?: string;
}) {
  if (!resend) return;
  try {
    await resend.emails.send({
      from: FROM,
      to: params.to,
      subject: `Booking ${params.status} — ${params.referenceCode}`,
      html: `<div style="font-family: system-ui; padding: 24px; max-width:600px; margin:auto;">
        <h2>Booking ${params.status}</h2>
        <p>Hi ${params.guestName},</p>
        <p>Your booking <b>${params.referenceCode}</b> status is now: <b>${params.status}</b>.</p>
        ${params.message ? `<p>${params.message}</p>` : ""}
        <p style="color:#6b7280; font-size: 14px; margin-top:24px;">Villa El Dantess · Puerto Princesa City</p>
      </div>`,
    });
  } catch (e) {
    console.error("[email] send failed", e);
  }
}
