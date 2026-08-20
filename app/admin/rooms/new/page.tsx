import { RoomForm } from "@/components/room-form";
import { createRoom } from "@/app/admin/actions";

export default async function NewRoomPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <>
      <h1 className="font-heading text-headline-xl text-on-background">New Room</h1>
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-8">
        <RoomForm action={createRoom} error={error} />
      </div>
    </>
  );
}
