import { prisma } from "@/lib/db";
import BookingForm from "@/components/booking/BookingForm";

export const dynamic = "force-dynamic";

export default async function BookPage({ searchParams }: { searchParams: { room?: string } }) {
  const rooms = await prisma.room.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  }).catch(() => []);

  const plainRooms = rooms.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    capacity: r.capacity,
    bedrooms: r.bedrooms,
    bathrooms: r.bathrooms,
    pricePerNight: Number(r.pricePerNight),
    weekendPrice: r.weekendPrice ? Number(r.weekendPrice) : null,
    extraPersonFee: r.extraPersonFee ? Number(r.extraPersonFee) : null,
    maxExtraPersons: r.maxExtraPersons,
    photos: r.photos,
    amenities: r.amenities,
  }));

  return (
    <div className="container py-10 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Book Your Stay</h1>
        <p className="text-muted-foreground mt-1">Fill out the form below. Kami ang mag-confirm after ng proof of payment.</p>
      </div>

      {plainRooms.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed p-12 text-center text-muted-foreground">
          No rooms available to book.
        </div>
      ) : (
        <BookingForm rooms={plainRooms} preselectedRoomId={searchParams.room} />
      )}
    </div>
  );
}
