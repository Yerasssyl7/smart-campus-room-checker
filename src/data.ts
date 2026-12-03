import type { Room, Booking } from './types';

/** Fixed "now" for the demo, in minutes from 00:00 (08:00). */
export const CURRENT_TIME_MINUTES = 480;

export const rooms: Room[] = [
  {
    id: 'r1',
    name: 'Engineering Lab 101',
    location: 'Building A · Floor 1',
    capacity: 40,
    blocked: false,
    amenities: ['Projector', 'Whiteboard', 'Power outlets'],
  },
  {
    id: 'r2',
    name: 'Library Study Room B',
    location: 'Library · Floor 2',
    capacity: 12,
    blocked: false,
    amenities: ['Whiteboard', 'Quiet zone'],
  },
  {
    id: 'r3',
    name: 'Auditorium C',
    location: 'Building C · Ground',
    capacity: 200,
    blocked: true, // AC3 sample — always rejected
    amenities: ['Stage lighting', 'Audio system', 'Projector'],
  },
  {
    id: 'r4',
    name: 'Innovation Hub',
    location: 'Building D · Floor 3',
    capacity: 25,
    blocked: false,
    amenities: ['Smart screen', 'Video conferencing', 'Coffee station'],
  },
];

export const initialBookings: Booking[] = [
  { id: 'b1', roomId: 'r1', title: 'Intro to Circuits', start: 540, end: 600, bookedBy: 'Prof. Liu' },   // 09:00–10:00
  { id: 'b2', roomId: 'r1', title: 'Lab Session', start: 720, end: 780, bookedBy: 'Prof. Liu' },         // 12:00–13:00
  { id: 'b3', roomId: 'r2', title: 'Reading Group', start: 600, end: 660, bookedBy: 'Student Council' }, // 10:00–11:00
  { id: 'b4', roomId: 'r4', title: 'Startup Pitch', start: 900, end: 1020, bookedBy: 'Innovation Office' }, // 15:00–17:00
  { id: 'b5', roomId: 'r4', title: 'Team Sprint', start: 1080, end: 1140, bookedBy: 'Robotics Club' },   // 18:00–19:00
];
