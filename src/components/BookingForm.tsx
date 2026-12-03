import { useMemo } from 'react';
import type { Booking, Room } from '@/types';
import { checkAvailability, fmt, parseTime } from '@/validation';
import { Clock, CalendarCheck, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

interface BookingFormProps {
  rooms: Room[];
  bookings: Booking[];
  selectedRoom: Room | null;
  currentTime: number;
  onSelectRoom: (id: string) => void;
  startText: string;
  endText: string;
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
}

export interface CheckResult {
  ok: boolean;
  reason?: string;
  start: number;
  end: number;
}

interface BookingFormExtra extends BookingFormProps {
  result: CheckResult | null;
  onResult: (r: CheckResult | null) => void;
}

export default function BookingForm(props: BookingFormExtra) {
  const {
    rooms,
    bookings,
    selectedRoom,
    currentTime,
    onSelectRoom,
    startText,
    endText,
    onStartChange,
    onEndChange,
    result,
    onResult,
  } = props;

  const roomBookings = useMemo(
    () => (selectedRoom ? bookings.filter((b) => b.roomId === selectedRoom.id) : []),
    [bookings, selectedRoom]
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRoom) {
      onResult({ ok: false, reason: 'Please select a room first.', start: 0, end: 0 });
      return;
    }
    const start = parseTime(startText);
    const end = parseTime(endText);
    const check = checkAvailability({
      room: selectedRoom,
      start,
      end,
      currentTime,
      bookings: roomBookings,
    });
    onResult({ ok: check.ok, reason: check.reason, start, end });
  }

  function reset() {
    onStartChange('');
    onEndChange('');
    onResult(null);
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <CalendarCheck className="h-5 w-5 text-sky-600" />
        <h2 className="text-lg font-semibold text-gray-900">Check room availability</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="room" className="mb-1 block text-sm font-medium text-gray-700">
            Room
          </label>
          <select
            id="room"
            value={selectedRoom?.id ?? ''}
            onChange={(e) => {
              onSelectRoom(e.target.value);
              onResult(null);
            }}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          >
            <option value="" disabled>Select a room…</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} {r.blocked ? '— Blocked' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="start" className="mb-1 block text-sm font-medium text-gray-700">
              Start time
            </label>
            <div className="relative">
              <Clock className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                id="start"
                type="time"
                value={startText}
                onChange={(e) => { onStartChange(e.target.value); onResult(null); }}
                className="w-full rounded-lg border border-gray-300 py-2 pl-8 pr-3 text-sm text-gray-900 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                placeholder="09:00"
              />
            </div>
          </div>
          <div>
            <label htmlFor="end" className="mb-1 block text-sm font-medium text-gray-700">
              End time
            </label>
            <div className="relative">
              <Clock className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                id="end"
                type="time"
                value={endText}
                onChange={(e) => { onEndChange(e.target.value); onResult(null); }}
                className="w-full rounded-lg border border-gray-300 py-2 pl-8 pr-3 text-sm text-gray-900 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                placeholder="10:00"
              />
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-400">
          Max 120 min · 24-hour format · back-to-back bookings allowed.
        </p>

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          >
            <CalendarCheck className="h-4 w-4" /> Check availability
          </button>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
          >
            Reset
          </button>
        </div>
      </form>

      {result && (
        <div
          className={[
            'mt-4 flex items-start gap-3 rounded-lg border p-4 transition-all',
            result.ok
              ? 'border-emerald-200 bg-emerald-50'
              : 'border-red-200 bg-red-50',
          ].join(' ')}
          role="status"
          aria-live="polite"
        >
          {result.ok ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          ) : (
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          )}
          <div>
            <p className={result.ok ? 'font-semibold text-emerald-800' : 'font-semibold text-red-800'}>
              {result.ok ? 'Available' : 'Unavailable'}
            </p>
            <p className={`mt-0.5 text-sm ${result.ok ? 'text-emerald-700' : 'text-red-700'}`}>
              {result.ok
                ? `${selectedRoom?.name} is free from ${fmt(result.start)} to ${fmt(result.end)}.`
                : result.reason}
            </p>
          </div>
        </div>
      )}

      {selectedRoom?.blocked && !result && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          This room is blocked and cannot be booked.
        </div>
      )}
    </div>
  );
}
