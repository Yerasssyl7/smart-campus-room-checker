import type { Booking } from '@/types';
import { fmt } from '@/validation';

interface TimelineProps {
  bookings: Booking[];
  currentTime: number;
  pendingStart: number | null;
  pendingEnd: number | null;
}

const DAY_END = 1440;

export default function Timeline({ bookings, currentTime, pendingStart, pendingEnd }: TimelineProps) {
  const pct = (min: number) => `${(min / DAY_END) * 100}%`;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Day timeline</h3>
        <span className="text-xs text-gray-400">00:00 — 24:00</span>
      </div>

      {/* track */}
      <div className="relative h-10 w-full overflow-hidden rounded-lg bg-gray-100">
        {/* hour gridlines every 2h */}
        {Array.from({ length: 12 }, (_, i) => (i + 1) * 120).map((m) => (
          <div
            key={m}
            className="absolute top-0 bottom-0 border-l border-gray-200"
            style={{ left: pct(m) }}
          />
        ))}

        {/* existing bookings */}
        {bookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-1 bottom-1 rounded bg-sky-400/80 px-1 text-[10px] leading-8 text-white overflow-hidden whitespace-nowrap"
            style={{ left: pct(b.start), width: pct(b.end - b.start) }}
            title={`${b.title} ${fmt(b.start)}–${fmt(b.end)}`}
          >
            {b.title}
          </div>
        ))}

        {/* pending candidate */}
        {pendingStart !== null && pendingEnd !== null && pendingStart < pendingEnd && (
          <div
            className="absolute top-1 bottom-1 rounded border-2 border-dashed border-amber-500 bg-amber-200/50"
            style={{ left: pct(pendingStart), width: pct(pendingEnd - pendingStart) }}
            title={`Candidate ${fmt(pendingStart)}–${fmt(pendingEnd)}`}
          />
        )}

        {/* current time marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-red-500"
          style={{ left: pct(Math.min(currentTime, DAY_END)) }}
        />
      </div>

      {/* legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-sky-400/80" /> Existing booking
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-dashed border-amber-500 bg-amber-200/50" /> Candidate
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-0.5 bg-red-500" /> Now
        </span>
      </div>
    </div>
  );
}
