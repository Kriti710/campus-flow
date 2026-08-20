"use client";

import { useMemo, useState } from "react";
import { hourLabel } from "@/lib/format";

const OPEN_HOUR = 7;
const CLOSE_HOUR = 21; // last bookable end time
const DURATIONS = [1, 2, 3];

export function SlotPicker({
  bookedHours,
  action,
  date,
}: {
  bookedHours: number[];
  action: (formData: FormData) => void;
  date: string;
}) {
  const booked = useMemo(() => new Set(bookedHours), [bookedHours]);
  const [duration, setDuration] = useState(1);
  const [start, setStart] = useState<number | null>(null);

  const startHours = [];
  for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) startHours.push(h);

  function isStartAvailable(h: number, d: number) {
    if (h + d > CLOSE_HOUR) return false;
    for (let i = h; i < h + d; i++) {
      if (booked.has(i)) return false;
    }
    return true;
  }

  // if current selection becomes invalid after a duration change, clear it
  const validSelection = start !== null && isStartAvailable(start, duration);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="font-label-md text-label-md text-on-surface-variant mb-3 uppercase tracking-wider">
          Duration
        </h3>
        <div className="flex gap-2">
          {DURATIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDuration(d)}
              className={
                duration === d
                  ? "px-4 py-2 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm shadow-sm"
                  : "px-4 py-2 rounded-lg bg-surface-container text-on-surface font-body-sm text-body-sm hover:bg-surface-container-high transition-colors"
              }
            >
              {d} hr{d > 1 ? "s" : ""}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-label-md text-label-md text-on-surface-variant mb-3 uppercase tracking-wider">
          Start Time
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {startHours.map((h) => {
            const available = isStartAvailable(h, duration);
            const selected = start === h && available;
            return (
              <button
                key={h}
                type="button"
                disabled={!available}
                onClick={() => setStart(h)}
                className={
                  selected
                    ? "bg-primary text-on-primary font-body-sm text-body-sm py-2 rounded-lg shadow-sm"
                    : available
                      ? "bg-surface-container text-on-surface font-body-sm text-body-sm py-2 rounded-lg hover:bg-surface-container-high transition-colors"
                      : "bg-surface-container-low text-on-surface-variant/50 font-body-sm text-body-sm py-2 rounded-lg cursor-not-allowed line-through"
                }
              >
                {hourLabel(h)}
              </button>
            );
          })}
        </div>
      </div>

      <form action={action} className="flex flex-col gap-4">
        <input type="hidden" name="date" value={date} />
        <input type="hidden" name="start_hour" value={start ?? ""} />
        <input type="hidden" name="end_hour" value={start !== null ? start + duration : ""} />
        <label className="flex flex-col gap-2">
          <span className="font-label-md text-label-md text-on-surface-variant">
            Purpose (optional)
          </span>
          <input
            type="text"
            name="purpose"
            placeholder="e.g. Moot court practice"
            className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50 transition-all"
          />
        </label>

        {validSelection && (
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Booking {hourLabel(start!)} – {hourLabel(start! + duration)}
          </p>
        )}

        <button
          type="submit"
          disabled={!validSelection}
          className="w-full bg-primary text-on-primary font-label-md text-label-md py-3 rounded-lg hover:bg-navy-deep transition-all shadow-md active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Confirm Booking
        </button>
      </form>
    </div>
  );
}
