import test from "node:test";
import assert from "node:assert/strict";
import { defaults, eventMonths, filterEvents, flightNumber, flightStatus, formatEventDate } from "../src/app/events/filters.ts";

const event = {
  id: 1, title: "Robotics", category: "workshop", location: "Lab 2", description: "Build a rover",
  date_start: "2026-12-31", date_end: "2027-02-01", past: 0, capacity: 10,
  registration_count: 2, registration_mode: "builtin",
};
const events = [event, { ...event, id: 2, title: "AI", registration_count: 10 },
  { ...event, id: 3, category: "assembly", registration_mode: "external" }];

test("search combines words, category and months across a year boundary", () => {
  assert.deepEqual(eventMonths(events), ["2027-02", "2027-01", "2026-12"]);
  const filters = { ...defaults, query: "ROBOTICS lab rover", month: "2027-01", category: "workshop" };
  assert.deepEqual(filterEvents(events, filters, []).upcoming, [event]);
  assert.deepEqual(filterEvents(events, { ...filters, month: "2027-03" }, []).upcoming, []);
});

test("RSVP filters exclude full, external, past and already booked events from available seats", () => {
  const past = { ...event, id: 4, past: 1 };
  const all = [past, ...events];
  const available = { ...defaults, registration: "available" };
  assert.deepEqual(filterEvents(all, available, []), { upcoming: [event], past: [] });
  assert.deepEqual(filterEvents(all, available, [1]).upcoming, []);
  assert.deepEqual(filterEvents(all, { ...defaults, registration: "mine" }, [4]).past, [past]);
  assert.equal(filterEvents(all, { ...defaults, sort: "title" }, []).upcoming[0].title, "AI");
  assert.equal(filterEvents(all, { ...defaults, sort: "reverse" }, []).upcoming[0].id, 3);
});

test("flight codes are searchable and boarding states reflect actual RSVP availability", () => {
  assert.equal(flightNumber(1234), "AC1234");
  assert.deepEqual(filterEvents(events, { ...defaults, query: "ac002" }, []).upcoming, [events[1]]);
  assert.equal(flightStatus(event, false), "Boarding");
  assert.equal(flightStatus(events[1], false), "Fully booked");
  assert.equal(flightStatus(events[1], true), "Registered");
  assert.equal(flightStatus(events[2], false), "External form");
  assert.equal(flightStatus({ ...event, registration_mode: "none" }, false), "Scheduled");
  assert.equal(flightStatus({ ...event, past: 1 }, true), "Arrived");
});

test("Manila dates match on the board and pass even across midnight UTC", () => {
  const local = "2027-01-01T01:30";
  const utc = "2026-12-31T17:30:00Z";
  assert.equal(formatEventDate(local), formatEventDate(utc));
  assert.equal(formatEventDate(local, true), formatEventDate(utc, true));
});
