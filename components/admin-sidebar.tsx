"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icon";

const NAV = [
  { href: "/admin", label: "Overview", icon: "dashboard" },
  { href: "/admin/rooms", label: "Rooms", icon: "meeting_room" },
  { href: "/admin/users", label: "Users", icon: "group" },
  { href: "/admin/reports", label: "Reports", icon: "analytics" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const active =
    NAV.slice()
      .reverse()
      .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
      ?.href || "/admin";

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-surface shadow-[1px_0_0_0_rgba(0,0,0,0.05)] z-50 flex flex-col pt-6">
      <Link href="/" className="px-8 mb-10 flex items-center gap-3">
        <Image
          src="/logo.jpg"
          alt="Logo"
          width={32}
          height={32}
          className="h-8 w-8 rounded-md object-cover"
        />
        <span className="font-heading text-headline-md text-primary">
          CF Admin
        </span>
      </Link>
      <nav className="flex-1 px-4 space-y-1">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={
              active === item.href
                ? "flex items-center px-4 py-3 rounded-xl bg-primary-container text-on-primary-container font-semibold shadow-sm"
                : "flex items-center px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container-high transition-all"
            }
          >
            <Icon name={item.icon} className="mr-3" />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-outline-variant">
        <Link
          href="/rooms"
          className="flex items-center px-4 py-3 rounded-xl text-on-surface-variant hover:text-secondary"
        >
          <Icon name="arrow_back" className="mr-3" />
          Exit Admin
        </Link>
      </div>
    </aside>
  );
}
