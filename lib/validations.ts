import { z } from "zod";

export const bookingSchema = z.object({
  roomId: z.string().uuid(),
  guestName: z.string().min(2, "Pakilagay ang inyong pangalan"),
  guestEmail: z.string().email("Invalid email"),
  guestPhone: z.string().min(7, "Invalid phone number"),
  guestAddress: z.string().optional(),
  numGuests: z.number().int().min(1).max(30),
  checkIn: z.string().refine((s) => !isNaN(Date.parse(s)), "Invalid check-in date"),
  checkOut: z.string().refine((s) => !isNaN(Date.parse(s)), "Invalid check-out date"),
  specialRequests: z.string().max(500).optional(),
}).refine((data) => new Date(data.checkOut) > new Date(data.checkIn), {
  message: "Check-out dapat after ng check-in",
  path: ["checkOut"],
});

export type BookingInput = z.infer<typeof bookingSchema>;

export const roomSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, dashes lang"),
  description: z.string().min(10),
  capacity: z.number().int().min(1),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().int().min(0),
  pricePerNight: z.number().min(0),
  weekendPrice: z.number().min(0).optional().nullable(),
  extraPersonFee: z.number().min(0).optional().nullable(),
  maxExtraPersons: z.number().int().min(0),
  amenities: z.array(z.string()),
  photos: z.array(z.string().url()),
  isActive: z.boolean().default(true),
});

export type RoomInput = z.infer<typeof roomSchema>;
