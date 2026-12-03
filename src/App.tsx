import { useMemo, useState } from 'react';
import { rooms as sampleRooms, initialBookings, CURRENT_TIME_MINUTES } from '@/data';
import type { Booking, Room } from '@/types';
import { fmt, parseTime } from '@/validation';
import { Building2, Clock } from 'lucide-react';
import RoomCard from '@/components/RoomCard';
import Timeline from '@/components/Timeline';
import BookingForm, { type CheckResult } from '@/components/BookingForm';
import ExplainPanel from '@/components/ExplainPanel';
import { buildExplainInput } from '@/explain';

export default function App() {
  const [bookings] = useState<Booking[]>(initialBookings);
  const [selectedRoomId, setSelectedRoomId] = useState<string>(sampleRooms[0].id);
  const [startText, setStartText] = useState('');
  const [endText, setEndText] = useState('');
  const [result, setResult] = useState<CheckResult | null>(null);

  const currentTime = CURRENT_TIME_MINUTES;

  const selectedRoom: Room | null =
    sampleRooms.find((r) => r.id === selectedRoomId) ?? null;

  const roomBookings = useMemo(
    () => (selectedRoom ? bookings.filter((b) => b.roomId === selectedRoom.id) : []),
    [bookings, selectedRoom]
  );

  const pendingStart = startText ? parseTime(startText) : null;
  const pendingEnd = endText ? parseTime(endText) : null;

  const explainInput = useMemo(
    () => (selectedRoom && result ? buildExplainInput(selectedRoom.name, result) : null),
    [selectedRoom, result]
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-600 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 sm:text-xl">Smart Campus</h1>
              <p className="text-xs text-gray-500">Room Availability Checker</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600 sm:flex">
            <Clock className="h-4 w-4" />
            Current time: <span className="font-semibold text-gray-800">{fmt(currentTime)}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
                Rooms
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {sampleRooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    bookings={bookings.filter((b) => b.roomId === room.id)}
                    selected={room.id === selectedRoomId}
                    onSelect={() => { setSelectedRoomId(room.id); setResult(null); }}
                  />
                ))}
              </div>
            </section>

            {selectedRoom && (
              <Timeline
                bookings={roomBookings}
                currentTime={currentTime}
                pendingStart={pendingStart}
                pendingEnd={pendingEnd}
              />
            )}
          </div>

          <div className="lg:sticky lg:top-6 lg:self-start">
            <BookingForm
              rooms={sampleRooms}
              bookings={bookings}
              selectedRoom={selectedRoom}
              currentTime={currentTime}
              onSelectRoom={setSelectedRoomId}
              startText={startText}
              endText={endText}
              onStartChange={setStartText}
              onEndChange={setEndText}
              result={result}
              onResult={setResult}
            />
            <ExplainPanel input={explainInput} />
          </div>
        </div>

        <footer className="mt-10 border-t border-gray-200 pt-4 text-center text-xs text-gray-400">
          Fictional sample data · No real bookings are created · For demonstration only
        </footer>
      </main>
    </div>
  );
}
