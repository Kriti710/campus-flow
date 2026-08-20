import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RoomCard } from "@/components/room-card";
import { Icon } from "@/components/icon";
import { createClient } from "@/lib/supabase/server";
import type { Room } from "@/lib/types";

export default async function LandingPage() {
  const supabase = await createClient();
  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(3);

  return (
    <>
      <SiteHeader active="/" />
      <main className="pt-16 min-h-screen bg-background flex-1">
        <section className="relative w-full min-h-[560px] flex items-center justify-center overflow-hidden bg-surface-container">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary rounded-full blur-[120px] opacity-10" />
          <div className="relative z-10 w-full max-w-container-max mx-auto px-margin-mobile lg:px-margin-desktop text-center flex flex-col items-center py-20">
            <span className="font-label-md text-label-md text-secondary tracking-widest uppercase mb-6 bg-surface px-4 py-2 rounded-full shadow-sm">
              Modern Law College Room Booking
            </span>
            <h1 className="font-heading text-headline-lg-mobile lg:text-headline-xl text-on-surface mb-6 max-w-3xl leading-tight">
              Reserve Your Space for{" "}
              <span className="text-primary">Success</span>
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mb-10">
              Streamlined scheduling for students, faculty, and administration.
              Secure your ideal environment for study, collaboration, and
              practice.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <Link
                href="/rooms"
                className="bg-primary hover:bg-navy-deep text-on-primary font-label-md text-label-md px-8 py-4 rounded-xl shadow-md transition-transform hover:-translate-y-1 active:translate-y-0 flex items-center gap-2 group"
              >
                Find a Room
                <Icon
                  name="arrow_forward"
                  className="text-[20px] group-hover:translate-x-1 transition-transform"
                />
              </Link>
              <Link
                href="/signup"
                className="bg-surface hover:bg-surface-variant text-primary font-label-md text-label-md px-8 py-4 rounded-xl shadow-sm transition-transform hover:-translate-y-1 active:translate-y-0"
              >
                Create an account
              </Link>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-4 opacity-80">
              Seamless booking using your institutional credentials.
            </p>
          </div>
        </section>

        <section className="relative z-20 w-full max-w-container-max mx-auto px-margin-mobile lg:px-margin-desktop -mt-16 mb-24">
          <div className="bg-surface rounded-2xl shadow-xl p-8 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="w-full md:w-1/3">
              <h2 className="font-heading text-headline-lg text-on-surface mb-2">
                How it Works
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Three simple steps to secure your space on campus.
              </p>
            </div>
            <div className="w-full md:w-2/3 flex flex-col sm:flex-row gap-6">
              {[
                {
                  n: 1,
                  title: "Search",
                  body: "Filter by capacity, amenities, or specific room types across campus.",
                },
                {
                  n: 2,
                  title: "Select",
                  body: "View availability in real-time and choose a time slot that fits your schedule.",
                },
                {
                  n: 3,
                  title: "Book",
                  body: "Confirm instantly with a single click — no waiting on approval.",
                },
              ].map((step) => (
                <div key={step.n} className="flex-1 flex flex-col">
                  <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center mb-4 font-heading text-headline-md shadow-sm">
                    {step.n}
                  </div>
                  <h3 className="font-heading text-headline-md text-on-surface text-[20px] mb-2">
                    {step.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="w-full max-w-container-max mx-auto px-margin-mobile lg:px-margin-desktop py-12 mb-24">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="font-heading text-headline-lg text-on-surface mb-2">
                Featured Rooms
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Premium spaces available for academic excellence.
              </p>
            </div>
            <Link
              href="/rooms"
              className="hidden sm:flex items-center gap-2 text-primary font-label-md text-label-md hover:text-secondary transition-colors"
            >
              View All Spaces
              <Icon name="arrow_forward" className="text-[18px]" />
            </Link>
          </div>
          {rooms && rooms.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
              {(rooms as Room[]).map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  statusLabel="Available Now"
                  statusTone="available"
                  href={`/rooms/${room.id}`}
                />
              ))}
            </div>
          ) : (
            <p className="font-body-md text-body-md text-on-surface-variant">
              Rooms will appear here once the catalog is set up.
            </p>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
