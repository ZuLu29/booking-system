import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPHP } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Bed, Bath } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function RoomsPage() {
  const rooms = await prisma.room.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  }).catch(() => []);

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Rooms & Villas</h1>
        <p className="text-muted-foreground mt-1">Browse our accommodations and book your stay.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rooms.map((room) => (
          <Card key={room.id} className="overflow-hidden">
            <div className="aspect-video bg-muted bg-cover bg-center" style={{ backgroundImage: `url(${room.photos[0] || ""})` }} />
            <CardContent className="p-5">
              <h3 className="font-semibold text-lg mb-1">{room.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{room.description}</p>
              <div className="flex gap-3 text-xs text-muted-foreground mb-3">
                <span className="flex items-center gap-1"><Users className="h-3 w-3" />{room.capacity} pax</span>
                <span className="flex items-center gap-1"><Bed className="h-3 w-3" />{room.bedrooms} BR</span>
                <span className="flex items-center gap-1"><Bath className="h-3 w-3" />{room.bathrooms} BA</span>
              </div>
              <div className="flex flex-wrap gap-1 mb-4">
                {room.amenities.slice(0, 4).map((a) => (
                  <span key={a} className="text-xs bg-muted rounded-full px-2 py-0.5">{a}</span>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xl font-bold text-primary">{formatPHP(Number(room.pricePerNight))}</div>
                  <div className="text-xs text-muted-foreground">per night</div>
                </div>
                <Button asChild size="sm"><Link href={`/book?room=${room.id}`}>Book Now</Link></Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {rooms.length === 0 && (
          <div className="col-span-full rounded-lg border-2 border-dashed p-12 text-center text-muted-foreground">
            No rooms available.
          </div>
        )}
      </div>
    </div>
  );
}
