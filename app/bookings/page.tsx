import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Icon } from "@/components/icon";
import { createClient } from "@/lib/supabase/server";
import { hourLabel, relativeDayLabel, todayISO } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { cancelBooking } from "@/app/bookings/actions";

const STATUS_STYLE: Record<string, string> = {
  confirmed: "bg-status-available/10 text-status-available",
  cancelled: "bg-status-booked/10 text-status-booked",
  completed: "bg-surface-container-high text-on-surface-variant",
};

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ booked?: string }>;
}) {
  const { booked } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: allBookings } = await supabase
    .from("bookings")
    .select("*, rooms(*)")
    .eq("user_id", user!.id)
    .order("booking_date", { ascending: true })
    .order("start_hour", { ascending: true });

  const today = todayISO();
  const bookings = (allBookings || []) as Booking[];
  const upcoming = bookings.filter(
    (b) => b.status === "confirmed" && b.booking_date >= today,
  );
  const history = bookings
    .filter((b) => b.status !== "confirmed" || b.booking_date < today)
    .sort((a, b) => (a.booking_date < b.booking_date ? 1 : -1));

  return (
    <>
      <SiteHeader active="/bookings" />
      <main className="pt-16 min-h-screen bg-background flex-1">
        <div className="max-w-container-max mx-auto px-margin-mobile lg:px-margin-desktop py-margin-desktop flex flex-col gap-margin-desktop">
          {booked && (
            <div className="bg-status-available/10 text-status-available font-body-sm text-body-sm px-4 py-3 rounded-lg flex items-center gap-2">
              <Icon name="check_circle" className="text-[18px]" />
              Booking confirmed.
            </div>
          )}

          <div className="flex items-center gap-3">
            <Icon name="calendar_month" className="text-primary text-4xl" filled />
            <h1 className="font-heading text-headline-xl text-on-surface">
              Your Bookings
            </h1>
          </div>

          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <h2 className="font-heading text-headline-lg text-on-surface">
                Upcoming Bookings
              </h2>
              <div className="h-px bg-surface-variant flex-grow" />
            </div>
            {upcoming.length === 0 ? (
              <p className="font-body-md text-body-md text-on-surface-variant">
                No upcoming bookings.{" "}
                <a href="/rooms" className="text-primary hover:underline">
                  Find a room
                </a>
                .
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcoming.map((b) => (
                  <div
                    key={b.id}
                    className="bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 p-6 flex flex-col gap-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col gap-1">
                        <span className="font-label-md text-label-md text-primary uppercase tracking-wider">
                          {relativeDayLabel(b.booking_date)}
                        </span>
                        <h3 className="font-heading text-headline-md text-on-surface">
                          {b.rooms?.name}
                          {b.rooms?.building ? `, ${b.rooms.building}` : ""}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded font-label-sm text-label-sm uppercase tracking-wide ${STATUS_STYLE[b.status]}`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-on-surface-variant">
                        <Icon name="schedule" className="text-sm" />
                        <span className="font-body-md text-body-md">
                          {hourLabel(b.start_hour)} - {hourLabel(b.end_hour)}
                        </span>
                      </div>
                      {b.rooms && (
                        <div className="flex items-center gap-2 text-on-surface-variant">
                          <Icon name="group" className="text-sm" />
                          <span className="font-body-md text-body-md">
                            Capacity: {b.rooms.capacity}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="mt-2 pt-4 border-t border-surface-variant flex justify-end gap-3">
                      <form action={cancelBooking.bind(null, b.id)}>
                        <button
                          type="submit"
                          className="text-on-surface-variant hover:text-error font-label-md text-label-md px-4 py-2 rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <h2 className="font-heading text-headline-lg text-on-surface">
                Booking History
              </h2>
              <div className="h-px bg-surface-variant flex-grow" />
            </div>
            {history.length === 0 ? (
              <p className="font-body-md text-body-md text-on-surface-variant">
                No past bookings yet.
              </p>
            ) : (
              <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
                <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-surface-container-low font-label-md text-label-md text-on-surface-variant uppercase tracking-wider border-b border-surface-variant">
                  <div className="col-span-6">Room</div>
                  <div className="col-span-4">Date &amp; Time</div>
                  <div className="col-span-2">Status</div>
                </div>
                <div className="flex flex-col">
                  {history.map((b) => (
                    <div
                      key={b.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center border-b border-surface-variant last:border-b-0"
                    >
                      <div className="md:col-span-6 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant shrink-0">
                          <Icon name="meeting_room" />
                        </div>
                        <span className="font-body-md text-body-md text-on-surface font-medium">
                          {b.rooms?.name}
                          {b.rooms?.building ? `, ${b.rooms.building}` : ""}
                        </span>
                      </div>
                      <div className="md:col-span-4 flex flex-col md:flex-row md:items-center gap-1 md:gap-3 text-on-surface-variant">
                        <span className="font-body-sm text-body-sm">
                          {relativeDayLabel(b.booking_date)}
                        </span>
                        <span className="hidden md:inline font-body-sm text-body-sm">
                          •
                        </span>
                        <span className="font-body-sm text-body-sm">
                          {hourLabel(b.start_hour)}
                        </span>
                      </div>
                      <div className="md:col-span-2">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded font-label-sm text-label-sm uppercase tracking-wide ${STATUS_STYLE[b.status]}`}
                        >
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
