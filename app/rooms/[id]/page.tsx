import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SlotPicker } from "@/components/slot-picker";
import { Icon } from "@/components/icon";
import { createClient } from "@/lib/supabase/server";
import { todayISO, dateLabel } from "@/lib/format";
import { ROOM_TYPE_LABELS, type Room } from "@/lib/types";
import { bookRoom } from "@/app/rooms/actions";

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ date?: string; error?: string }>;
}) {
  const { id } = await params;
  const { date: dateParam, error } = await searchParams;
  const date = dateParam || todayISO();

  const supabase = await createClient();
  const { data: roomData } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", id)
    .single();

  if (!roomData) notFound();
  const room = roomData as Room;

  const { data: bookings } = await supabase
    .from("bookings")
    .select("start_hour, end_hour")
    .eq("room_id", id)
    .eq("booking_date", date)
    .eq("status", "confirmed");

  const bookedHours: number[] = [];
  for (const b of bookings || []) {
    for (let h = b.start_hour; h < b.end_hour; h++) bookedHours.push(h);
  }

  const action = bookRoom.bind(null, id);

  return (
    <>
      <SiteHeader active="/rooms" />
      <main className="pt-16 min-h-screen bg-background flex-1">
        <div className="max-w-container-max mx-auto px-margin-mobile lg:px-margin-desktop py-10">
          <Link
            href="/rooms"
            className="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary font-label-md text-label-md mb-6 transition-colors"
          >
            <Icon name="arrow_back" className="text-[18px]" />
            Back to search
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-gutter">
            <div className="lg:col-span-3 flex flex-col gap-6">
              <div className="h-72 w-full rounded-xl overflow-hidden bg-surface-container">
                {room.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={room.image_url}
                    alt={room.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-on-surface-variant">
                    <Icon name="meeting_room" className="text-6xl" />
                  </div>
                )}
              </div>

              <div>
                <p className="font-label-sm text-label-sm text-secondary uppercase tracking-wide mb-1">
                  {ROOM_TYPE_LABELS[room.room_type]}
                  {room.building ? ` · ${room.building}` : ""}
                </p>
                <h1 className="font-heading text-headline-lg text-on-surface mb-3">
                  {room.name}
                </h1>
                {room.description && (
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {room.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 text-on-surface-variant">
                <Icon name="groups" className="text-primary" />
                <span className="font-body-md text-body-md">
                  Capacity: up to {room.capacity}
                </span>
              </div>

              {room.amenities.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {room.amenities.map((a) => (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1 bg-surface-container text-on-surface font-label-sm text-label-sm px-3 py-1.5 rounded-md"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-2">
              <div className="bg-surface-container-lowest rounded-xl shadow-md p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-heading text-headline-md text-on-surface">
                    Book This Room
                  </h2>
                </div>
                <div className="mb-6">
                  <label className="font-label-md text-label-md text-on-surface-variant mb-2 block uppercase tracking-wider">
                    Date
                  </label>
                  <form method="get" className="flex gap-2">
                    <input
                      type="date"
                      name="date"
                      defaultValue={date}
                      className="flex-1 bg-surface-container-low text-on-surface font-body-sm text-body-sm px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-secondary"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors"
                    >
                      Go
                    </button>
                  </form>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                    {dateLabel(date)}
                  </p>
                </div>

                {error && (
                  <div className="mb-4 bg-error-container text-on-error-container font-body-sm text-body-sm px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}

                {room.status !== "active" ? (
                  <p className="font-body-md text-body-md text-status-booked">
                    This room is currently unavailable for booking.
                  </p>
                ) : (
                  <SlotPicker bookedHours={bookedHours} action={action} date={date} />
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
