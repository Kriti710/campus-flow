import { StatCard } from "@/components/stat-card";
import { createClient } from "@/lib/supabase/server";
import type { Booking, Room } from "@/lib/types";

export default async function AdminReportsPage() {
  const supabase = await createClient();
  const [{ data: bookings }, { data: rooms }] = await Promise.all([
    supabase.from("bookings").select("room_id, status"),
    supabase.from("rooms").select("*"),
  ]);

  const all = (bookings as Pick<Booking, "room_id" | "status">[]) || [];
  const confirmed = all.filter((b) => b.status === "confirmed" || b.status === "completed");
  const cancelled = all.filter((b) => b.status === "cancelled");

  const perRoom = new Map<string, number>();
  for (const b of confirmed) {
    perRoom.set(b.room_id, (perRoom.get(b.room_id) || 0) + 1);
  }

  const rows = ((rooms as Room[]) || [])
    .map((room) => ({
      room,
      count: perRoom.get(room.id) || 0,
    }))
    .sort((a, b) => b.count - a.count);

  const maxCount = Math.max(1, ...rows.map((r) => r.count));

  return (
    <>
      <h1 className="font-heading text-headline-xl text-on-background">Reports</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Total Bookings" value={all.length} icon="event" tone="primary" />
        <StatCard label="Cancelled" value={cancelled.length} icon="cancel" tone="error" />
        <StatCard label="Rooms Tracked" value={rows.length} icon="meeting_room" tone="secondary" />
      </div>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-6">
        <h2 className="font-heading text-headline-md text-on-surface mb-6">
          Bookings by Room
        </h2>
        <div className="flex flex-col gap-4">
          {rows.map(({ room, count }) => (
            <div key={room.id} className="flex items-center gap-4">
              <span className="font-body-sm text-body-sm text-on-surface w-48 shrink-0 truncate">
                {room.name}
              </span>
              <div className="flex-1 h-3 bg-surface-container-high rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full"
                  style={{ width: `${(count / maxCount) * 100}%` }}
                />
              </div>
              <span className="font-label-md text-label-md text-on-surface-variant w-10 text-right">
                {count}
              </span>
            </div>
          ))}
          {rows.length === 0 && (
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              No data yet.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
