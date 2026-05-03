import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPHP(amount: number | string): string {
  const n = typeof amount === "string" ? parseFloat(amount) : amount;
  return `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function diffInNights(checkIn: Date, checkOut: Date): number {
  const ms = checkOut.getTime() - checkIn.getTime();
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
}

export function isWeekend(d: Date): boolean {
  const day = d.getDay();
  return day === 0 || day === 6; // Sun or Sat
}

export function generateReferenceCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "VED-";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function calculateBookingTotal(params: {
  checkIn: Date;
  checkOut: Date;
  pricePerNight: number;
  weekendPrice?: number | null;
  numGuests: number;
  capacity: number;
  extraPersonFee?: number | null;
}): { nights: number; subtotal: number; extraFees: number; total: number } {
  const nights = diffInNights(params.checkIn, params.checkOut);
  let subtotal = 0;
  const d = new Date(params.checkIn);
  for (let i = 0; i < nights; i++) {
    const rate = isWeekend(d) && params.weekendPrice ? params.weekendPrice : params.pricePerNight;
    subtotal += rate;
    d.setDate(d.getDate() + 1);
  }
  const extraPersons = Math.max(0, params.numGuests - params.capacity);
  const extraFees = extraPersons * (params.extraPersonFee || 0) * nights;
  return { nights, subtotal, extraFees, total: subtotal + extraFees };
}
