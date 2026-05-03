"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPHP, calculateBookingTotal } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type Room = {
  id: string;
  name: string;
  description: string;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  pricePerNight: number;
  weekendPrice: number | null;
  extraPersonFee: number | null;
  maxExtraPersons: number;
  photos: string[];
  amenities: string[];
};

export default function BookingForm({ rooms, preselectedRoomId }: { rooms: Room[]; preselectedRoomId?: string }) {
  const router = useRouter();
  const [roomId, setRoomId] = useState(preselectedRoomId || rooms[0]?.id || "");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [numGuests, setNumGuests] = useState(2);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestAddress, setGuestAddress] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const room = useMemo(() => rooms.find((r) => r.id === roomId), [rooms, roomId]);
  const reservationPercent = Number(process.env.NEXT_PUBLIC_RESERVATION_FEE_PERCENT || "50");

  const pricing = useMemo(() => {
    if (!room || !checkIn || !checkOut) return null;
    const ci = new Date(checkIn);
    const co = new Date(checkOut);
    if (co <= ci) return null;
    const calc = calculateBookingTotal({
      checkIn: ci,
      checkOut: co,
      pricePerNight: room.pricePerNight,
      weekendPrice: room.weekendPrice,
      numGuests,
      capacity: room.capacity,
      extraPersonFee: room.extraPersonFee,
    });
    const reservationFee = (calc.total * reservationPercent) / 100;
    return { ...calc, reservationFee };
  }, [room, checkIn, checkOut, numGuests, reservationPercent]);

  const today = new Date().toISOString().slice(0, 10);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId, checkIn, checkOut,
          numGuests: Number(numGuests),
          guestName, guestEmail, guestPhone, guestAddress,
          specialRequests,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      router.push(`/booking/${data.referenceCode}`);
    } catch (e: any) {
      setError(e.message);
      setSubmitting(false);
    }
  }

  if (!room) return <p>No room selected.</p>;

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-3">
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardHeader><CardTitle>1. Choose Room</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2">
              {rooms.map((r) => (
                <label key={r.id} className={`cursor-pointer rounded-lg border-2 p-3 text-sm transition ${roomId === r.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                  <input type="radio" name="room" value={r.id} checked={roomId === r.id} onChange={() => setRoomId(r.id)} className="sr-only" />
                  <div className="font-medium">{r.name}</div>
                  <div className="text-xs text-muted-foreground">Max {r.capacity} pax · {formatPHP(r.pricePerNight)}/night</div>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>2. Dates & Guests</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="checkIn">Check-in</Label>
              <Input id="checkIn" type="date" min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="checkOut">Check-out</Label>
              <Input id="checkOut" type="date" min={checkIn || today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="numGuests">Number of Guests</Label>
              <Input id="numGuests" type="number" min={1} max={room.capacity + room.maxExtraPersons}
                value={numGuests} onChange={(e) => setNumGuests(Number(e.target.value))} required />
              <p className="text-xs text-muted-foreground mt-1">
                Max {room.capacity} included; up to {room.maxExtraPersons} extra @ {formatPHP(room.extraPersonFee || 0)}/night
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>3. Guest Details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="guestName">Full Name</Label>
              <Input id="guestName" value={guestName} onChange={(e) => setGuestName(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="guestEmail">Email</Label>
              <Input id="guestEmail" type="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="guestPhone">Phone / Viber</Label>
              <Input id="guestPhone" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} required placeholder="09XX XXX XXXX" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="guestAddress">Address (optional)</Label>
              <Input id="guestAddress" value={guestAddress} onChange={(e) => setGuestAddress(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="specialRequests">Special Requests (optional)</Label>
              <Textarea id="specialRequests" value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} rows={3} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <Card className="sticky top-20">
          <CardHeader><CardTitle>Booking Summary</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <div className="font-medium">{room.name}</div>
              <div className="text-muted-foreground text-xs">{room.capacity} pax max</div>
            </div>
            {pricing ? (
              <>
                <hr />
                <div className="flex justify-between"><span>{pricing.nights} night(s)</span><span>{formatPHP(pricing.subtotal)}</span></div>
                {pricing.extraFees > 0 && (
                  <div className="flex justify-between"><span>Extra person fees</span><span>{formatPHP(pricing.extraFees)}</span></div>
                )}
                <hr />
                <div className="flex justify-between font-semibold text-base"><span>Total</span><span>{formatPHP(pricing.total)}</span></div>
                <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-amber-900 text-xs">
                  <div className="font-semibold">Reservation Fee ({reservationPercent}%)</div>
                  <div className="text-lg font-bold">{formatPHP(pricing.reservationFee)}</div>
                  <div className="mt-1">Required para ma-confirm ang booking.</div>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground text-xs">Select dates to see price.</p>
            )}
            {error && <p className="text-destructive text-xs">{error}</p>}
            <Button type="submit" className="w-full" disabled={submitting || !pricing} size="lg">
              {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Submitting...</> : "Confirm Booking"}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Pagka-submit, makakatanggap ka ng email with payment instructions.
            </p>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
