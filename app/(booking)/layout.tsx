import Link from "next/link";
import { MapPin, Phone } from "lucide-react";

export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">VE</span>
            <span className="hidden sm:inline">Villa El Dantess</span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-4 text-sm">
            <Link href="/rooms" className="hover:text-primary">Rooms</Link>
            <Link href="/book" className="hover:text-primary">Book</Link>
            <Link href="/my-bookings" className="hover:text-primary hidden sm:inline">My Bookings</Link>
            <Link href="/login" className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground text-xs sm:text-sm hover:bg-primary/90">
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t bg-muted/30 py-8 mt-16">
        <div className="container grid gap-6 md:grid-cols-3 text-sm">
          <div>
            <h3 className="font-semibold mb-2">Villa El Dantess</h3>
            <p className="text-muted-foreground">Your tropical escape in Palawan.</p>
          </div>
          <div>
            <h3 className="font-semibold mb-2 flex items-center gap-2"><MapPin className="h-4 w-4" />Location</h3>
            <p className="text-muted-foreground">Puerto Princesa City, Palawan, Philippines</p>
          </div>
          <div>
            <h3 className="font-semibold mb-2 flex items-center gap-2"><Phone className="h-4 w-4" />Contact</h3>
            <p className="text-muted-foreground">For inquiries, use the booking form or email us.</p>
          </div>
        </div>
        <div className="container mt-6 pt-6 border-t text-xs text-muted-foreground text-center">
          © {new Date().getFullYear()} Villa El Dantess. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
