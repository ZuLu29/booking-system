import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPHP } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Bed, Bath, MapPin, Star } from "lucide-react";

export default async function LandingPage() {
  const rooms = await prisma.room.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    take: 3,
  }).catch(() => []);

  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1600')] bg-cover bg-center opacity-30" />
        <div className="container relative py-20 sm:py-32">
          <div className="max-w-2xl">
            <Badge variant="secondary" className="mb-4"><MapPin className="h-3 w-3 mr-1" />Puerto Princesa, Palawan</Badge>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight mb-4">
              Your Private Paradise in Palawan
            </h1>
            <p className="text-lg sm:text-xl text-white/90 mb-8">
              Villa El Dantess offers a tranquil escape with beachside views, lush gardens, and unforgettable Palawan hospitality.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-amber-500 text-black hover:bg-amber-400">
                <Link href="/book">Book Your Stay</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20">
                <Link href="/rooms">View Rooms</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="container py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold">Our Accommodations</h2>
            <p className="text-muted-foreground mt-2">Choose your perfect villa experience.</p>
          </div>
          <Button asChild variant="outline" className="hidden sm:inline-flex"><Link href="/rooms">View All</Link></Button>
        </div>

        {rooms.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed p-12 text-center text-muted-foreground">
            <p>No rooms available yet. Run <code className="bg-muted px-2 py-1 rounded">npm run db:seed</code> to add sample rooms.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <Card key={room.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-muted bg-cover bg-center" style={{ backgroundImage: `url(${room.photos[0] || ""})` }} />
                <CardContent className="p-5">
                  <h3 className="font-semibold text-lg mb-1">{room.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{room.description}</p>
                  <div className="flex gap-3 text-xs text-muted-foreground mb-4">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{room.capacity}</span>
                    <span className="flex items-center gap-1"><Bed className="h-3 w-3" />{room.bedrooms}</span>
                    <span className="flex items-center gap-1"><Bath className="h-3 w-3" />{room.bathrooms}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xl font-bold text-primary">{formatPHP(Number(room.pricePerNight))}</div>
                      <div className="text-xs text-muted-foreground">per night</div>
                    </div>
                    <Button asChild size="sm"><Link href={`/book?room=${room.id}`}>Book</Link></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Features */}
      <section className="bg-muted/30 py-16">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-10">Why Choose Villa El Dantess?</h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              { icon: Star, title: "5-Star Experience", desc: "Exceptional service and spotlessly clean accommodations." },
              { icon: MapPin, title: "Prime Location", desc: "Minutes from Puerto Princesa's top attractions." },
              { icon: Users, title: "Perfect for Groups", desc: "From couples to large families — we have the right space." },
            ].map((f, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
