import { notFound } from "next/navigation";
import { RoomForm } from "@/components/room-form";
import { createClient } from "@/lib/supabase/server";
import { updateRoom } from "@/app/admin/actions";

export default async function EditRoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: room } = await supabase.from("rooms").select("*").eq("id", id).single();

  if (!room) notFound();

  return (
    <>
      <h1 className="font-heading text-headline-xl text-on-background">Edit Room</h1>
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-8">
        <RoomForm room={room} action={updateRoom.bind(null, id)} error={error} />
      </div>
    </>
  );
}
