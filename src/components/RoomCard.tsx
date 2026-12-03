import type { Booking, Room } from '@/types';
import { fmt } from '@/validation';
import { Lock, MapPin, Users, CheckCircle2 } from 'lucide-react';

interface RoomCardProps {
  room: Room;
  bookings: Booking[];
  selected: boolean;
  onSelect: () => void;
}

export default function RoomCard({ room, bookings, selected, onSelect }: RoomCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={[
        'w-full text-left rounded-xl border p-4 transition-all duration-200',
        selected
          ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-500/30'
          : 'border-gray-200 bg-white hover:border-sky-300 hover:shadow-md',
        room.blocked ? 'opacity-60' : '',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-gray-900">{room.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-500">
            <MapPin className="h-3.5 w-3.5" /> {room.location}
          </p>
        </div>
        {room.blocked ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
            <Lock className="h-3 w-3" /> Blocked
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3 w-3" /> Open
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center gap-3 text-sm text-gray-500">
        <span className="inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5" /> {room.capacity}
        </span>
        <span className="text-gray-300">|</span>
        <span className="truncate">{room.amenities.join(' · ')}</span>
      </div>

      {bookings.length > 0 && (
        <div className="mt-3 border-t border-gray-100 pt-2">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Today's bookings</p>
          <ul className="mt-1 space-y-0.5">
            {bookings.map((b) => (
              <li key={b.id} className="text-xs text-gray-500">
                {fmt(b.start)}–{fmt(b.end)} · {b.title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </button>
  );
}
