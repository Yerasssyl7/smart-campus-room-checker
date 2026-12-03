# Smart Campus Room Availability Checker

Single-page React + TypeScript app that checks whether a campus room can be booked
for a requested time slot. All rooms and bookings are **fictional** (`src/data.ts`);
the current time is fixed at 08:00. The app only makes an availability decision —
it never creates or changes bookings.

## Setup

Requirements: Node.js 18+ and npm.

```bash
npm ci          # install exact dependency versions
npm run dev     # start dev server (http://localhost:5173)
```

## Tests and checks

```bash
npm test            # vitest unit tests (validation + explanation)
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm run build       # production build
```

## Acceptance criteria

- AC1: start time is in the future and earlier than end time.
- AC2: duration is > 0 and ≤ 120 minutes.
- AC3: overlapping bookings are unavailable (touching endpoints allowed).
- AC4: a blocked room is unavailable.
- AC5: result is clear; bookings remain unchanged.
- AC6: invalid inputs show understandable feedback.

## Workflow

Issue → branch (`fix/...`, `test/...`) → commit referencing the issue → pull request
→ human review → merge into `main`. Do not push directly to `main`.
