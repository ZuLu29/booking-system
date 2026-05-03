import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LayoutDashboard, CalendarDays, Home, CreditCard, LogOut } from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/");

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
    { href: "/admin/rooms", label: "Rooms", icon: Home },
    { href: "/admin/payments", label: "Payments", icon: CreditCard },
  ];

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 border-r bg-muted/30 hidden md:flex flex-col">
        <div className="p-4 border-b">
          <div className="font-bold">Villa El Dantess</div>
          <div className="text-xs text-muted-foreground">Admin Panel</div>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-accent">
              <l.icon className="h-4 w-4" />{l.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t text-xs">
          <div className="font-medium truncate">{user.name}</div>
          <div className="text-muted-foreground truncate">{user.email}</div>
          <form action="/api/auth/signout" method="post" className="mt-2">
            <button className="flex items-center gap-1 text-muted-foreground hover:text-foreground">
              <LogOut className="h-3 w-3" />Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden border-b w-full fixed top-0 bg-background z-40">
        <div className="flex items-center justify-between p-3">
          <div className="font-bold">VE Admin</div>
          <nav className="flex gap-3 text-xs">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-muted-foreground hover:text-foreground">{l.label}</Link>
            ))}
          </nav>
        </div>
      </div>

      <main className="flex-1 md:ml-0 mt-14 md:mt-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
