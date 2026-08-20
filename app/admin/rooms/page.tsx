import Link from "next/link";
import { Icon } from "@/components/icon";
import { createClient } from "@/lib/supabase/server";
import { ROOM_TYPE_LABELS, type Room } from "@/lib/types";
import { deleteRoom } from "@/app/admin/actions";

const STATUS_BADGE: Record<string, string> = {
  active: "bg-status-available/20 text-status-available",
  maintenance: "bg-status-pending/20 text-status-pending",
  inactive: "bg-status-booked/20 text-status-booked",
};

export default async function AdminRoomsPage() {
  const supabase = await createClient();
  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .order("name", { ascending: true });

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-headline-xl text-on-background">Rooms</h1>
        <Link
          href="/admin/rooms/new"
          className="bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-xl shadow-sm hover:shadow-md transition-shadow flex items-center gap-2"
        >
          <Icon name="add" /> New Room
        </Link>
      </div>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant font-label-md text-label-md uppercase tracking-wider">
                <th className="p-4 font-semibold">Room Details</th>
                <th className="p-4 font-semibold">Type</th>
                <th className="p-4 font-semibold">Capacity</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 text-on-surface font-body-sm text-body-sm">
              {(rooms as Room[] | null)?.map((room) => (
                <tr key={room.id} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="p-4 font-semibold">{room.name}</td>
                  <td className="p-4 text-on-surface-variant">{ROOM_TYPE_LABELS[room.room_type]}</td>
                  <td className="p-4 text-on-surface-variant">{room.capacity} Seats</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${STATUS_BADGE[room.status]}`}>
                      {room.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/rooms/${room.id}/edit`}
                        className="text-on-surface-variant hover:text-primary p-2 rounded-full hover:bg-surface-variant transition-colors"
                      >
                        <Icon name="edit" />
                      </Link>
                      <form action={deleteRoom.bind(null, room.id)}>
                        <button
                          type="submit"
                          className="text-on-surface-variant hover:text-error p-2 rounded-full hover:bg-surface-variant transition-colors"
                        >
                          <Icon name="delete" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {(!rooms || rooms.length === 0) && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-on-surface-variant">
                    No rooms yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
