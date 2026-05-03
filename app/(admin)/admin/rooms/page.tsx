import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPHP } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminRoomsPage() {
  const rooms = await prisma.room.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Rooms</h1>
        <Button asChild><Link href="/admin/rooms/new">New Room</Link></Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rooms.map((r) => (
          <Card key={r.id}>
            <div className="aspect-video bg-muted bg-cover bg-center" style={{ backgroundImage: `url(${r.photos[0] || ""})` }} />
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-semibold">{r.name}</div>
                  <div className="text-xs text-muted-foreground">{r.capacity} pax · {r.bedrooms} BR</div>
                </div>
                <Badge variant={r.isActive ? "success" : "secondary"}>{r.isActive ? "Active" : "Hidden"}</Badge>
              </div>
              <div className="text-lg font-bold text-primary mb-3">{formatPHP(Number(r.pricePerNight))}<span className="text-xs font-normal text-muted-foreground">/night</span></div>
              <Button asChild size="sm" variant="outline" className="w-full"><Link href={`/admin/rooms/${r.id}`}>Edit</Link></Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
