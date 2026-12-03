export interface Booking {
  id: string;
  roomId: string;
  title: string;
  start: number; // minutes from 00:00
  end: number;   // minutes from 00:00
  bookedBy: string;
}

export interface Room {
  id: string;
  name: string;
  location: string;
  capacity: number;
  blocked: boolean;
  amenities: string[];
}

export type Decision = 'available' | 'unavailable' | null;

export interface ValidationResult {
  ok: boolean;
  reason?: string;
}
