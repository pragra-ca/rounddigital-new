import { test } from "node:test";
import assert from "node:assert/strict";
import { CONFIRM, FLAGS, confirmed } from "../src/content/site.config.mjs";

test("unconfirmed values stay null until set", () => {
  for (const [k, v] of Object.entries(CONFIRM)) {
    assert.ok(v === null || (typeof v !== "string" || !v.includes("CONFIRM")), k);
  }
  assert.equal(confirmed("phone"), null);
});

test("confirmed() rejects unknown keys", () => {
  assert.throws(() => confirmed("phnoe"), /Unknown CONFIRM key/);
});

test("trust-sensitive flags default off", () => {
  assert.deepEqual(Object.values(FLAGS), [false, false, false]);
});
