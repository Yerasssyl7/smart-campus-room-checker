import { describe, it, expect } from 'vitest';
import { checkAvailability } from '@/validation';
import { rooms, initialBookings } from '@/data';
import type { Booking, Room } from '@/types';

// Fixed current time used across the app (08:00 = 480 min).
const CURRENT_TIME = 480;

// A clean, unblocked room reused for the non-AC3 cases.
const openRoom: Room = rooms.find((r) => r.id === 'r1')!;
// The blocked room fixture (Auditorium C).
const blockedRoom: Room = rooms.find((r) => r.id === 'r3')!;

// Helper: book a room with a single existing booking for overlap tests.
function roomWithBooking(booking: Booking): { room: Room; bookings: Booking[] } {
  return { room: openRoom, bookings: [booking] };
}

describe('checkAvailability — AC1 (valid interval, start must be after currentTime)', () => {
  it('rejects a start time strictly in the past (07:00 < currentTime 08:00)', () => {
    // AC1: "reject ... past requests." 07:00 is before the fixed current time
    // of 08:00, so it must be rejected.
    const result = checkAvailability({
      room: openRoom,
      start: 420,
      end: 480,
      currentTime: CURRENT_TIME,
      bookings: [],
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/current time/i);
  });

  it('rejects a start time in the past (start <= currentTime)', () => {
    // AC1: "reject ... past requests." A start at 08:00 when now is 08:00 is not
    // strictly after the current time, so it must be rejected.
    const result = checkAvailability({
      room: openRoom,
      start: CURRENT_TIME,
      end: CURRENT_TIME + 60,
      currentTime: CURRENT_TIME,
      bookings: [],
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/current time/i);
  });

  it('rejects a reversed interval where start >= end', () => {
    // AC1: "reject start >= end". A 10:00 start with a 09:00 end is invalid.
    const result = checkAvailability({
      room: openRoom,
      start: 600,
      end: 540,
      currentTime: CURRENT_TIME,
      bookings: [],
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/earlier than end time/i);
  });
});

describe('checkAvailability — AC2 (max 120 minutes)', () => {
  it('rejects a 121-minute booking', () => {
    // AC2: "reject durations longer than 120 minutes." 121 min must fail.
    const result = checkAvailability({
      room: openRoom,
      start: 540,
      end: 661,
      currentTime: CURRENT_TIME,
      bookings: [],
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/120 minutes/i);
  });

  it('accepts a 120-minute booking on an otherwise-free room', () => {
    // AC2 boundary: exactly 120 min is allowed (not "longer than").
    const result = checkAvailability({
      room: openRoom,
      start: 540,
      end: 660,
      currentTime: CURRENT_TIME,
      bookings: [],
    });
    expect(result.ok).toBe(true);
  });
});

describe('checkAvailability — AC2/AC6 duration feedback (Issue #1, regression Issue #2)', () => {
  it('rejects a 0-minute request (start == end) with an understandable message', () => {
    const result = checkAvailability({
      room: openRoom,
      start: 540,
      end: 540,
      currentTime: CURRENT_TIME,
      bookings: [],
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/earlier than end time/i);
  });

  it('121-minute request: message states the limit, the requested length and how to fix it', () => {
    // 09:00–11:01 = 121 min.
    const result = checkAvailability({
      room: openRoom,
      start: 540,
      end: 661,
      currentTime: CURRENT_TIME,
      bookings: [],
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toBe(
      'Bookings cannot be longer than 120 minutes (requested 121 min). ' +
        'Shorten it by 1 min, e.g. end at 11:00.'
    );
  });

  it('121-minute request is rejected by duration even when it also overlaps (check order unchanged)', () => {
    const result = checkAvailability({
      room: openRoom,
      start: 540,
      end: 661,
      currentTime: CURRENT_TIME,
      bookings: initialBookings.filter((b) => b.roomId === openRoom.id),
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/^Bookings cannot be longer than 120 minutes/);
  });

  it('does not mutate booking fixtures when rejecting a 121-minute request', () => {
    const before = JSON.stringify(initialBookings);
    checkAvailability({
      room: openRoom,
      start: 540,
      end: 661,
      currentTime: CURRENT_TIME,
      bookings: initialBookings,
    });
    expect(JSON.stringify(initialBookings)).toBe(before);
  });
});

describe('checkAvailability — AC3 (blocked room)', () => {
  it('rejects a blocked room regardless of a valid interval', () => {
    // AC3: "reject a blocked room." Auditorium C is blocked in the fixtures.
    const result = checkAvailability({
      room: blockedRoom,
      start: 540,
      end: 600,
      currentTime: CURRENT_TIME,
      bookings: [],
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/blocked/i);
  });
});

describe('checkAvailability — AC4 (overlaps rejected, touching endpoints allowed)', () => {
  it('rejects a booking that overlaps an existing one', () => {
    // AC4: "reject overlaps." Existing booking 09:00–10:00; a 09:30–10:30
    // candidate overlaps it and must be rejected.
    const existing: Booking = {
      id: 'x1',
      roomId: 'r1',
      title: 'Existing',
      start: 540,
      end: 600,
      bookedBy: 'Tester',
    };
    const { room, bookings } = roomWithBooking(existing);
    const result = checkAvailability({
      room,
      start: 570,
      end: 630,
      currentTime: CURRENT_TIME,
      bookings,
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/overlap/i);
  });

  it('allows a booking that only touches an existing booking at its endpoint', () => {
    // AC4: "bookings touching only at endpoints are allowed." Existing
    // 09:00–10:00; a 10:00–11:00 candidate shares only the endpoint (back-to-back)
    // and must be accepted.
    const existing: Booking = {
      id: 'x1',
      roomId: 'r1',
      title: 'Existing',
      start: 540,
      end: 600,
      bookedBy: 'Tester',
    };
    const { room, bookings } = roomWithBooking(existing);
    const result = checkAvailability({
      room,
      start: 600,
      end: 660,
      currentTime: CURRENT_TIME,
      bookings,
    });
    expect(result.ok).toBe(true);
  });
});

describe('checkAvailability — AC5 (no mutation of booking data)', () => {
  it('leaves the booking fixtures structurally unchanged after a call', () => {
    // AC5: "do not mutate booking data." Running the checker against the real
    // fixtures must not alter the rooms or bookings arrays or their elements.
    const roomsBefore = JSON.stringify(rooms);
    const bookingsBefore = JSON.stringify(initialBookings);

    checkAvailability({
      room: openRoom,
      start: 540,
      end: 600,
      currentTime: CURRENT_TIME,
      bookings: initialBookings.filter((b) => b.roomId === openRoom.id),
    });

    expect(JSON.stringify(rooms)).toBe(roomsBefore);
    expect(JSON.stringify(initialBookings)).toBe(bookingsBefore);
  });
});
