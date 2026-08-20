import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FiltersSidebar } from "@/components/filters-sidebar";
import { RoomCard } from "@/components/room-card";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/format";
import type { Room, RoomType } from "@/lib/types";

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; type?: string; capacity?: string }>;
}) {
  const params = await searchParams;
  const date = params.date || todayISO();
  const types = (params.type ? params.type.split(",") : []) as RoomType[];
  const capacity = params.capacity ? Number(params.capacity) : 0;

  const supabase = await createClient();
  let query = supabase.from("rooms").select("*").eq("status", "active");
  if (types.length > 0) query = query.in("room_type", types);
  if (capacity > 0) query = query.gte("capacity", capacity);
  const { data: rooms } = await query.order("name", { ascending: true });

  return (
    <>
      <SiteHeader active="/rooms" />
      <main className="pt-16 min-h-screen bg-background flex-1">
        <div className="flex flex-col lg:flex-row max-w-container-max w-full mx-auto px-margin-mobile lg:px-margin-desktop gap-gutter mt-8 pb-16">
          <aside className="w-full lg:w-72 shrink-0">
            <FiltersSidebar
              initialDate={date}
              initialTypes={types}
              initialCapacity={capacity}
            />
          </aside>

          <div className="flex-1 flex flex-col min-w-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div>
                <h1 className="font-heading text-headline-lg text-on-surface">
                  Available Rooms
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                  {rooms?.length ?? 0} space{rooms?.length === 1 ? "" : "s"}{" "}
                  matching your criteria
                </p>
              </div>
            </div>

            {rooms && rooms.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(rooms as Room[]).map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    statusLabel="Available"
                    statusTone="available"
                    href={`/rooms/${room.id}?date=${date}`}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-surface-container-lowest rounded-xl shadow-sm p-12 text-center">
                <p className="font-body-md text-body-md text-on-surface-variant">
                  No rooms match your filters. Try widening your search.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
