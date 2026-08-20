import Link from "next/link";
import { Icon } from "@/components/icon";
import { ROOM_TYPE_LABELS, type Room } from "@/lib/types";

const AMENITY_ICONS: Record<string, string> = {
  wifi: "wifi",
  "a/v": "videocam",
  av: "videocam",
  projector: "cast",
  "smart board": "edit_note",
  mic: "mic",
  "pa system": "mic",
  soundproof: "volume_off",
  accessible: "wheelchair_pickup",
};

function amenityIcon(a: string) {
  return AMENITY_ICONS[a.toLowerCase()] || "check_circle";
}

export function RoomCard({
  room,
  statusLabel,
  statusTone = "available",
  href,
}: {
  room: Room;
  statusLabel?: string;
  statusTone?: "available" | "pending" | "booked";
  href: string;
}) {
  const toneClass =
    statusTone === "available"
      ? "bg-status-available text-white"
      : statusTone === "pending"
        ? "bg-status-pending text-white"
        : "bg-status-booked text-white";

  return (
    <div className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full">
      <div className="relative h-48 w-full overflow-hidden bg-surface-container">
        {room.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={room.image_url}
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-on-surface-variant">
            <Icon name="meeting_room" className="text-5xl" />
          </div>
        )}
        {statusLabel && (
          <div
            className={`absolute top-4 left-4 ${toneClass} font-label-sm text-label-sm px-2 py-1 rounded-md shadow-sm uppercase tracking-wider font-bold`}
          >
            {statusLabel}
          </div>
        )}
        <div className="absolute bottom-4 right-4 bg-surface-container-lowest/90 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-md flex items-center gap-1.5">
          <Icon name="groups" className="text-[16px] text-secondary" />
          <span className="font-label-md text-label-md text-on-surface">
            {room.capacity}
          </span>
        </div>
      </div>
      <div className="p-6 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-1 gap-4">
          <h3 className="font-heading text-headline-md text-on-surface group-hover:text-primary transition-colors">
            {room.name}
          </h3>
        </div>
        <p className="font-label-sm text-label-sm text-secondary uppercase tracking-wide mb-3">
          {ROOM_TYPE_LABELS[room.room_type]}
          {room.building ? ` · ${room.building}` : ""}
        </p>
        {room.description && (
          <p className="font-body-sm text-body-sm text-on-surface-variant mb-4 line-clamp-2">
            {room.description}
          </p>
        )}
        {room.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {room.amenities.slice(0, 3).map((a) => (
              <span
                key={a}
                className="inline-flex items-center gap-1 bg-surface-container text-on-surface font-label-sm text-label-sm px-2 py-1 rounded-md"
              >
                <Icon name={amenityIcon(a)} className="text-[14px]" />
                {a}
              </span>
            ))}
          </div>
        )}
        <div className="mt-auto">
          <Link
            href={href}
            className="w-full bg-secondary text-on-secondary font-label-md text-label-md py-3 rounded-lg hover:opacity-90 transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2"
          >
            Check Availability
            <Icon name="arrow_forward" className="text-[18px]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
