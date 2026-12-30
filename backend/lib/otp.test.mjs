import assert from "node:assert/strict";
import test from "node:test";
import {
  generateOtpCode,
  hashOtpCode,
  isValidOtpCode,
  isValidOtpPurpose,
  verifyOtpHash,
} from "./otp.js";

const TEST_SECRET = "test-session-secret-at-least-32-bytes-long";

test("generates valid 6-digit numeric OTP codes", () => {
  for (let i = 0; i < 20; i += 1) {
    const code = generateOtpCode();
    assert.equal(isValidOtpCode(code), true);
    assert.equal(code.length, 6);
  }
});

test("rejects invalid OTP codes and unknown purposes", () => {
  assert.equal(isValidOtpCode("12345"), false);
  assert.equal(isValidOtpCode("12345a"), false);
  assert.equal(isValidOtpCode(""), false);
  assert.equal(isValidOtpPurpose("register"), true);
  assert.equal(isValidOtpPurpose("login"), true);
  assert.equal(isValidOtpPurpose("reset"), true);
  assert.equal(isValidOtpPurpose("admin"), false);
});

test("verifies matching OTP hashes and rejects mismatches", () => {
  const code = "482910";
  const digest = hashOtpCode("user@example.com", "register", code, TEST_SECRET);
  assert.equal(
    verifyOtpHash("user@example.com", "register", code, digest, TEST_SECRET),
    true,
  );
  assert.equal(
    verifyOtpHash("user@example.com", "register", "000000", digest, TEST_SECRET),
    false,
  );
  assert.equal(
    verifyOtpHash("other@example.com", "register", code, digest, TEST_SECRET),
    false,
  );
  assert.equal(
    verifyOtpHash("user@example.com", "reset", code, digest, TEST_SECRET),
    false,
  );
});
