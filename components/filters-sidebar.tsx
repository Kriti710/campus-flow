"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { ROOM_TYPE_LABELS, type RoomType } from "@/lib/types";

const ROOM_TYPES = Object.entries(ROOM_TYPE_LABELS) as [RoomType, string][];

export function FiltersSidebar({
  initialDate,
  initialTypes,
  initialCapacity,
}: {
  initialDate: string;
  initialTypes: RoomType[];
  initialCapacity: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [date, setDate] = useState(initialDate);
  const [types, setTypes] = useState<Set<RoomType>>(new Set(initialTypes));
  const [capacity, setCapacity] = useState(initialCapacity);

  function toggleType(t: RoomType) {
    setTypes((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  }

  function apply() {
    const params = new URLSearchParams();
    if (date) params.set("date", date);
    if (types.size > 0) params.set("type", Array.from(types).join(","));
    if (capacity > 0) params.set("capacity", String(capacity));
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="bg-surface-container-lowest rounded-xl shadow-md p-6 sticky top-24">
      <h2 className="font-heading text-headline-md text-on-surface mb-6">
        Filter Search
      </h2>

      <div className="mb-6">
        <h3 className="font-label-md text-label-md text-on-surface-variant mb-3 uppercase tracking-wider">
          Date
        </h3>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full bg-surface-container-low text-on-surface font-body-sm text-body-sm px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-secondary cursor-pointer"
        />
      </div>

      <div className="mb-6">
        <h3 className="font-label-md text-label-md text-on-surface-variant mb-3 uppercase tracking-wider">
          Room Type
        </h3>
        <div className="flex flex-col gap-3">
          {ROOM_TYPES.map(([value, label]) => (
            <label key={value} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={types.has(value)}
                onChange={() => toggleType(value)}
                className="w-5 h-5 rounded accent-primary"
              />
              <span className="font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h3 className="font-label-md text-label-md text-on-surface-variant mb-3 uppercase tracking-wider">
          Minimum Capacity
        </h3>
        <input
          type="range"
          min={0}
          max={300}
          step={10}
          value={capacity}
          onChange={(e) => setCapacity(Number(e.target.value))}
          className="w-full accent-primary h-2 bg-surface-container-high rounded-full cursor-pointer"
        />
        <div className="flex justify-between mt-2">
          <span className="font-label-sm text-label-sm text-on-surface-variant">0</span>
          <span className="font-label-md text-label-md text-primary font-bold">
            {capacity > 0 ? `${capacity}+` : "Any"}
          </span>
          <span className="font-label-sm text-label-sm text-on-surface-variant">300</span>
        </div>
      </div>

      <button
        onClick={apply}
        className="w-full bg-primary text-on-primary font-label-md text-label-md py-3 rounded-lg hover:bg-navy-deep transition-all shadow-md active:scale-[0.98]"
      >
        Apply Filters
      </button>
    </div>
  );
}
