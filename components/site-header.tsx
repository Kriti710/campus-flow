import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { Icon } from "@/components/icon";

const NAV_LINKS = [
  { href: "/rooms", label: "Find a Room" },
  { href: "/bookings", label: "My Bookings" },
];

export async function SiteHeader({ active }: { active?: string }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  let displayName: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", user.id)
      .single();
    isAdmin = profile?.role === "admin";
    displayName = profile?.full_name || user.email || null;
  }

  const links = isAdmin
    ? [...NAV_LINKS, { href: "/admin", label: "Admin Dashboard" }]
    : NAV_LINKS;

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-md border-b border-outline-variant">
      <div className="h-16 max-w-container-max mx-auto px-margin-mobile lg:px-margin-desktop flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <Image
            src="/logo.jpg"
            alt="CampusFlow logo"
            width={32}
            height={32}
            className="h-8 w-8 rounded-md object-cover"
          />
          <span className="font-heading text-headline-md text-primary tracking-tight">
            CampusFlow
          </span>
        </Link>

        {user && (
          <nav className="hidden md:flex items-center gap-gutter">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={
                  active === link.href
                    ? "font-label-md text-label-md text-secondary font-semibold transition-colors"
                    : "font-label-md text-label-md text-on-surface-variant hover:text-secondary transition-colors"
                }
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline font-body-sm text-body-sm text-on-surface-variant max-w-[160px] truncate">
                {displayName}
              </span>
              <form action={signOut}>
                <button
                  type="submit"
                  className="flex items-center gap-1 p-2 text-on-surface-variant hover:text-error hover:bg-surface-container rounded-full transition-colors"
                  aria-label="Log out"
                  title="Log out"
                >
                  <Icon name="logout" />
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="bg-primary hover:bg-navy-deep text-on-primary font-label-md text-label-md px-5 py-2.5 rounded-lg shadow-sm transition-colors"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
