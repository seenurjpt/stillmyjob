import assert from "node:assert/strict";
import { test } from "node:test";
import { bandOf, fateOf, normaliseShares, scoreJob, setShare, taskPressure, type Rating } from "../lib/scoring.ts";

const rating = (over: Partial<Rating> = {}): Rating => ({
  exposure: "none",
  physical: "none",
  accountability: "none",
  relationships: "none",
  costOfMistakes: "none",
  ...over,
});

test("shares always add up to 100", () => {
  for (const shares of [[1, 1, 1], [40, 25, 20, 15], [0, 0, 0], [33, 33, 33, 7, 9], [100]]) {
    const out = normaliseShares(shares.map((share) => ({ name: "x", share })));
    assert.equal(out.reduce((sum, t) => sum + t.share, 0), 100);
  }
});

test("protection lowers pressure and never raises it", () => {
  const open = taskPressure(rating({ exposure: "high" }));
  const some = taskPressure(rating({ exposure: "high", accountability: "some" }));
  const strong = taskPressure(rating({ exposure: "high", accountability: "strong" }));
  assert.ok(open > some && some > strong && strong > 0);
});

test("extremes stay between 0 and 100", () => {
  const tasks = [{ name: "a", share: 100 }];
  const safe = scoreJob(tasks, [rating()], "low");
  const exposed = scoreJob(tasks, [rating({ exposure: "nearly_all" })], "low");
  assert.deepEqual([safe.value, safe.low, safe.band], [0, 0, "low"]);
  assert.deepEqual([exposed.value, exposed.high, exposed.band], [95, 100, "very_high"]);
});

test("accountant example gives a stable score", () => {
  const score = scoreJob(
    [
      { name: "Tally entry", share: 40 },
      { name: "Monthly reports", share: 25 },
      { name: "Talk to clients", share: 20 },
      { name: "Review and sign off", share: 15 },
    ],
    [
      rating({ exposure: "nearly_all" }),
      rating({ exposure: "high", costOfMistakes: "some" }),
      rating({ exposure: "low", relationships: "strong" }),
      rating({ exposure: "partial", accountability: "strong", costOfMistakes: "strong" }),
    ],
    "medium",
  );
  assert.equal(score.value, 60);
  assert.equal(score.band, "high");
  assert.deepEqual(score.tasks.map((t) => t.fate), ["ai", "ai", "stays", "stays"]);
});

test("band and outcome edges", () => {
  assert.deepEqual([24, 25, 49, 50, 74, 75].map(bandOf), ["low", "medium", "medium", "high", "high", "very_high"]);
  assert.deepEqual([0.19, 0.2, 0.5, 0.51].map(fateOf), ["stays", "help", "help", "ai"]);
});

test("a missing rating is an error, not a silent guess", () => {
  assert.throws(() => scoreJob([{ name: "a", share: 100 }], [], "high"));
});

test("moving one slider keeps the week at 100 and the other tasks in proportion", () => {
  const start = [40, 30, 20, 10].map((share) => ({ name: "x", share }));
  let tasks = start;
  for (const share of [95, 1, 100, 0, 40]) {
    tasks = setShare(tasks, 0, share);
    assert.ok(Math.abs(tasks.reduce((sum, t) => sum + t.share, 0) - 100) < 1e-9);
    assert.ok(tasks.every((t) => t.share > 0));
  }
  tasks.forEach((t, i) => assert.ok(Math.abs(t.share - start[i].share) < 1e-9));
  assert.equal(setShare([{ name: "x", share: 5 }], 0, 20)[0].share, 100);
  assert.deepEqual(setShare([{ name: "a", share: 100 }, { name: "b", share: 0 }], 0, 60).map((t) => t.share), [60, 40]);
});
