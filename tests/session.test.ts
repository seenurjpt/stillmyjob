import assert from "node:assert/strict";
import { test } from "node:test";
import { findRoles, ROLES } from "../lib/roles.ts";
import { createPass, readPass, SESSION_SECONDS } from "../lib/session.ts";

test("a pass works until it expires", () => {
  const pass = createPass("secret", 1000);
  assert.ok(readPass(pass, "secret", 1000));
  assert.equal(readPass(pass, "secret", 1000 + SESSION_SECONDS * 1000), null);
});

test("forged or damaged passes are refused", () => {
  const pass = createPass("secret");
  const [id, expires, signature] = pass.split(".");
  for (const bad of [undefined, "", "a.b.c", `${pass}.x`, `${id}.${Number(expires) + 1}.${signature}`, `${id}x.${expires}.${signature}`]) {
    assert.equal(readPass(bad, "secret"), null);
  }
  assert.equal(readPass(pass, "other secret"), null);
});

test("every role is a full week with unique names", () => {
  assert.equal(new Set(ROLES.map((r) => r.name)).size, ROLES.length);
  for (const r of ROLES) {
    assert.equal(r.tasks.reduce((sum, t) => sum + t.share, 0), 100, r.name);
    assert.ok(r.tasks.length >= 4 && r.tasks.length <= 6, r.name);
  }
});

test("role search", () => {
  assert.deepEqual(findRoles("TEACHER").map((r) => r.name), ["School teacher", "Tutor / coaching teacher"]);
  assert.equal(findRoles("").length, ROLES.length);
  assert.equal(findRoles("astronaut").length, 0);
});
