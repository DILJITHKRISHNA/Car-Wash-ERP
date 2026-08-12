// Single frozen "now" for the whole mock-data phase of the app.
//
// Every relative timestamp (job elapsed time, "3h ago" activity, seed data
// generation) is computed against this constant instead of the real
// Date.now(). Two reasons:
//   1. Determinism — a value that depends on the real clock differs between
//      the server render and the client hydration render (they run at
//      different wall-clock instants), which breaks React hydration.
//   2. Narrative consistency — the seed data tells a story ("today's queue",
//      "3h ago"); anchoring it to whatever moment a viewer happens to load
//      the app keeps that story intact regardless of the real time of day.
//
// Swapping this for live timestamps is a one-line change once real data
// (and real "now") arrives from the API.
export const MOCK_NOW = new Date("2026-08-11T15:30:00.000Z").getTime();
