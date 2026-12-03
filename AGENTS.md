# AGENTS.md

## Project
Smart Campus room availability checker; fictional rooms and bookings, fixed current time (08:00). Availability decision only.

## Constraints
- Preserve AC1–AC6.
- No backend, login, database or booking creation.
- Do not change the existing UI appearance.

## Acceptance criteria
- AC1: reject start >= end and past requests.
- AC2: reject durations longer than 120 minutes.
- AC3: reject a blocked room.
- AC4: reject overlaps; bookings touching only at endpoints are allowed.
- AC5: do not mutate booking data.
- AC6: keep clear desktop/mobile feedback.

## Engineering rules
- Prefer pure functions and minimal changes.
- Use at most 2 justified patterns; choose none if not justified.
- Do not mutate booking fixtures.
- Do not weaken or delete existing assertions.

## Verification
- Run: npm run test (add the script if missing).
- Add focused regression tests for AC1–AC6.
- Report changed files, rationale and test evidence.