import type { Booking, Room, ValidationResult } from './types';

/** AC1 — interval must be valid and start must be strictly after currentTime. */
function validateInterval(start: number, end: number, currentTime: number): ValidationResult {
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return { ok: false, reason: 'Start and end times are required.' };
  }
  if (start < 0 || end < 0) {
    return { ok: false, reason: 'Times cannot be before 00:00.' };
  }
  if (start >= end) {
    return { ok: false, reason: 'Start time must be earlier than end time.' };
  }
  if (end > 1440) {
    return { ok: false, reason: 'End time cannot exceed 24:00 (1440 min).' };
  }
  if (start <= currentTime) {
    return { ok: false, reason: 'Start time must be after the current time.' };
  }
  return { ok: true };
}

const MAX_DURATION_MINUTES = 120;

/**
 * AC2 — booking may not exceed 120 minutes.
 * The reason must keep the "Bookings cannot be longer" prefix: explain.ts maps it to `duration_exceeded`.
 */
function validateDuration(start: number, end: number): ValidationResult {
  const duration = end - start;
  if (duration > MAX_DURATION_MINUTES) {
    const excess = duration - MAX_DURATION_MINUTES;
    return {
      ok: false,
      reason:
        `Bookings cannot be longer than ${MAX_DURATION_MINUTES} minutes (requested ${duration} min). ` +
        `Shorten it by ${excess} min, e.g. end at ${fmt(start + MAX_DURATION_MINUTES)}.`,
    };
  }
  return { ok: true };
}

/** AC3 — room must not be blocked. */
function validateRoomNotBlocked(room: Room): ValidationResult {
  if (room.blocked) {
    return { ok: false, reason: `${room.name} is currently blocked and cannot be booked.` };
  }
  return { ok: true };
}

/** AC4 — back-to-back bookings allowed (strict overlap: start < otherEnd && end > otherStart). */
function validateNoConflict(start: number, end: number, bookings: Booking[]): ValidationResult {
  for (const b of bookings) {
    const overlaps = start < b.end && end > b.start;
    if (overlaps) {
      return { ok: false, reason: `Overlaps an existing booking: ${b.title} (${fmt(b.start)}–${fmt(b.end)}).` };
    }
  }
  return { ok: true };
}

export interface CheckParams {
  room: Room;
  start: number;
  end: number;
  currentTime: number;
  bookings: Booking[];
}

/** Runs every acceptance criterion in order and returns the first failure (or ok). */
export function checkAvailability({ room, start, end, currentTime, bookings }: CheckParams): ValidationResult {
  const checks: ValidationResult[] = [
    validateInterval(start, end, currentTime),
    validateDuration(start, end),
    validateRoomNotBlocked(room),
    validateNoConflict(start, end, bookings),
  ];
  const failed = checks.find((c) => !c.ok);
  return failed ?? { ok: true };
}

/** minutes → "HH:MM" */
export function fmt(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** "HH:MM" → minutes, or NaN */
export function parseTime(text: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!match) return NaN;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return NaN;
  return h * 60 + m;
}
