import test from "node:test";
import assert from "node:assert/strict";
import { week, fresh, day, bn, record, summary } from "../core.js";
const d = new Date(2026, 0, 2, 0, 5);
test("Local midnight and year boundary", () => {
  assert.equal(day(d), "2026-01-02");
  assert.equal(day(week(d)[0]), "2025-12-27");
});
test("Bangla numbers", () => assert.equal(bn(7.5), "৭.৫"));
test("Missing optional answers and days are excluded", () => {
  const db = fresh();
  db.days = {
    "2026-01-02": { mood: 2, joy: 4 },
    "2026-01-01": { mood: 5 },
    "2025-12-26": { mood: 1 },
  };
  const s = summary(db, d);
  assert.equal(s.mean("mood"), "৩.৫");
  assert.equal(s.mean("joy"), "৪.০");
  assert.equal(s.mean("focus"), "—");
});
test("Completing a different exercise keeps plan and history", () => {
  const db = { ...fresh(), plan: { answers: ["a"] } };
  const b = record(db, "ground", [], day(d));
  assert.deepEqual(b.plan, db.plan);
  const c = record(b, "plan", ["a"], day(d));
  assert.equal(c.plan, null);
  assert.equal(summary(c, d).activities.length, 1);
  assert.equal(c.entries.length, 2);
  assert.equal(db.entries.length, 0);
});
