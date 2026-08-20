import Link from "next/link";
import { StatCard } from "@/components/stat-card";
import { Icon } from "@/components/icon";
import { createClient } from "@/lib/supabase/server";
import { todayISO, hourLabel } from "@/lib/format";
import { ROOM_TYPE_LABELS, type Booking, type Room } from "@/lib/types";

const STATUS_BADGE: Record<string, string> = {
  active: "bg-status-available/20 text-status-available",
  maintenance: "bg-status-pending/20 text-status-pending",
  inactive: "bg-status-booked/20 text-status-booked",
};

export default async function AdminOverviewPage() {
  const supabase = await createClient();
  const today = todayISO();

  const [{ count: activeRoomsCount }, { data: todaysBookings }, { data: rooms }, { data: recent }] =
    await Promise.all([
      supabase.from("rooms").select("*", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("bookings").select("room_id").eq("booking_date", today).eq("status", "confirmed"),
      supabase.from("rooms").select("*").order("name", { ascending: true }).limit(6),
      supabase
        .from("bookings")
        .select("*, rooms(name), profiles(full_name, email)")
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

  const roomCounts = new Map<string, number>();
  for (const b of todaysBookings || []) {
    roomCounts.set(b.room_id, (roomCounts.get(b.room_id) || 0) + 1);
  }
  let mostBookedRoomId: string | null = null;
  let mostBookedCount = 0;
  for (const [roomId, count] of roomCounts) {
    if (count > mostBookedCount) {
      mostBookedCount = count;
      mostBookedRoomId = roomId;
    }
  }
  const mostBookedRoom = (rooms as Room[] | null)?.find((r) => r.id === mostBookedRoomId);

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-headline-xl text-on-background">Overview</h1>
        <Link
          href="/admin/rooms/new"
          className="bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-xl shadow-sm hover:shadow-md transition-shadow flex items-center gap-2"
        >
          <Icon name="add" /> New Room
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          label="Today's Bookings"
          value={todaysBookings?.length ?? 0}
          icon="calendar_today"
          tone="primary"
        />
        <StatCard
          label="Most Booked Today"
          value={mostBookedRoom?.name ?? "—"}
          icon="meeting_room"
          tone="secondary"
          hint={mostBookedRoom ? `${mostBookedCount} booking(s)` : "No bookings yet today"}
        />
        <StatCard
          label="Active Rooms"
          value={activeRoomsCount ?? 0}
          icon="check_circle"
          tone="available"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-5 flex items-center justify-between bg-surface-container">
              <h2 className="font-heading text-headline-md text-on-surface">
                Room Inventory
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant font-label-md text-label-md uppercase tracking-wider">
                    <th className="p-4 font-semibold">Room Details</th>
                    <th className="p-4 font-semibold">Capacity</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30 text-on-surface font-body-sm text-body-sm">
                  {(rooms as Room[] | null)?.map((room) => (
                    <tr key={room.id} className="hover:bg-surface-container-low/50 transition-colors group">
                      <td className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant overflow-hidden shrink-0">
                            {room.image_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={room.image_url} alt={room.name} className="w-full h-full object-cover" />
                            ) : (
                              <Icon name="meeting_room" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold">{room.name}</div>
                            <div className="text-on-surface-variant text-xs mt-1">
                              {ROOM_TYPE_LABELS[room.room_type]}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-on-surface-variant">{room.capacity} Seats</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${STATUS_BADGE[room.status]}`}>
                          {room.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <Link
                          href={`/admin/rooms/${room.id}/edit`}
                          className="text-on-surface-variant hover:text-primary p-2 rounded-full hover:bg-surface-variant transition-colors inline-flex"
                        >
                          <Icon name="edit" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-surface-container text-center">
              <Link href="/admin/rooms" className="text-primary font-label-md text-label-md hover:underline">
                View All Inventory
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-6 flex flex-col h-full">
            <h2 className="font-heading text-headline-md text-on-surface mb-4">Recent Activity</h2>
            <ul className="space-y-4">
              {((recent as unknown as Booking[]) || []).map((b) => (
                <li key={b.id} className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      b.status === "cancelled"
                        ? "bg-error-container text-on-error-container"
                        : "bg-secondary-container text-on-secondary-container"
                    }`}
                  >
                    <Icon name={b.status === "cancelled" ? "cancel" : "check_circle"} className="text-[16px]" />
                  </div>
                  <div>
                    <div className="font-body-sm text-body-sm text-on-surface">
                      <span className="font-semibold">
                        {b.profiles?.full_name || b.profiles?.email || "Someone"}
                      </span>{" "}
                      {b.status === "cancelled" ? "cancelled a booking for" : "booked"}{" "}
                      {b.rooms?.name}
                    </div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                      {b.booking_date} · {hourLabel(b.start_hour)}
                    </div>
                  </div>
                </li>
              ))}
              {(!recent || recent.length === 0) && (
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  No activity yet.
                </p>
              )}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
