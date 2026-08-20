import { ROOM_TYPE_LABELS, type Room } from "@/lib/types";

const ROOM_TYPES = Object.entries(ROOM_TYPE_LABELS);

export function RoomForm({
  room,
  action,
  error,
}: {
  room?: Room;
  action: (formData: FormData) => void;
  error?: string;
}) {
  return (
    <form action={action} className="flex flex-col gap-5 max-w-2xl">
      {error && (
        <div className="bg-error-container text-on-error-container font-body-sm text-body-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <label className="flex flex-col gap-2">
        <span className="font-label-md text-label-md text-on-surface-variant">Name</span>
        <input
          name="name"
          required
          defaultValue={room?.name}
          className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50"
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="font-label-md text-label-md text-on-surface-variant">Description</span>
        <textarea
          name="description"
          rows={3}
          defaultValue={room?.description ?? ""}
          className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50"
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-2">
          <span className="font-label-md text-label-md text-on-surface-variant">Building</span>
          <input
            name="building"
            defaultValue={room?.building ?? ""}
            className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-label-md text-label-md text-on-surface-variant">Capacity</span>
          <input
            name="capacity"
            type="number"
            min={1}
            required
            defaultValue={room?.capacity}
            className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-2">
          <span className="font-label-md text-label-md text-on-surface-variant">Room Type</span>
          <select
            name="room_type"
            defaultValue={room?.room_type ?? "meeting_room"}
            className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50"
          >
            {ROOM_TYPES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-label-md text-label-md text-on-surface-variant">Status</span>
          <select
            name="status"
            defaultValue={room?.status ?? "active"}
            className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50"
          >
            <option value="active">Active</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-2">
        <span className="font-label-md text-label-md text-on-surface-variant">
          Amenities (comma separated)
        </span>
        <input
          name="amenities"
          defaultValue={room?.amenities.join(", ") ?? ""}
          placeholder="WiFi, AV System, Whiteboard"
          className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50"
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="font-label-md text-label-md text-on-surface-variant">Image URL</span>
        <input
          name="image_url"
          defaultValue={room?.image_url ?? ""}
          placeholder="https://..."
          className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50"
        />
      </label>

      <button
        type="submit"
        className="self-start bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-lg hover:bg-navy-deep transition-all shadow-md active:scale-[0.98]"
      >
        {room ? "Save Changes" : "Create Room"}
      </button>
    </form>
  );
}
