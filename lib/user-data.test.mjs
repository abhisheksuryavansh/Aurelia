import assert from "node:assert/strict";
import test from "node:test";
import { cleanUserData, isPhone, normalizeEmail } from "./user-data.js";

const validData = () => ({
  name: "Aurelia user",
  photo: "",
  tasks: [
    {
      id: "habit1",
      name: "Morning walk",
      cat: "Movement",
      start: "2027-01-01",
      end: "2027-12-31",
      repeat: "daily",
      days: [],
      time: "",
      part: "Day",
    },
  ],
  marks: { "2027-01-01": { habit1: 1 } },
  notes: { "2027-01-01": "Started my new habit." },
});

test("accepts valid Aurelia data and normalizes email addresses", () => {
  assert.deepEqual(cleanUserData(validData()), validData());
  assert.equal(normalizeEmail("  Aurelia@Example.com "), "aurelia@example.com");
});

test("rejects malformed email addresses", () => {
  assert.equal(normalizeEmail("not-an-email"), null);
});

test("rejects calendar dates that do not exist", () => {
  const data = validData();
  data.tasks[0].start = "2027-02-29";
  assert.equal(cleanUserData(data), null);
});

test("rejects marks that refer to another account's task", () => {
  const data = validData();
  data.marks["2027-01-01"].otherUsersTask = 1;
  assert.equal(cleanUserData(data), null);
});

test("accepts legacy international phone numbers for account migration", () => {
  assert.equal(isPhone("+919876543210"), true);
});

test("rejects legacy phone numbers without an international prefix", () => {
  assert.equal(isPhone("9876543210"), false);
});
