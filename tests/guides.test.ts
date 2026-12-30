import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The modules import each other without file extensions, so check the source text here. `next build` checks the rest.
const source = readFileSync(new URL("../lib/guides.ts", import.meta.url), "utf8");
const roles = readFileSync(new URL("../lib/roles.ts", import.meta.url), "utf8");

test("every role has one page with a rating and reason for each task", () => {
  const names = [...roles.matchAll(/^    "(.+)": \[$/gm)].map((m) => m[1]);
  assert.equal(names.length, 30);
  for (const name of names) {
    const week = roles.slice(roles.indexOf(`"${name}": [`)).split("]")[0];
    const count = (week.match(/^\s+\d+,?$/gm) ?? []).length;
    const draft = source.slice(source.indexOf(`  "${name}": {`)).split("\n  },")[0];
    assert.equal((draft.match(/^      \["[nlpha][012]{4}", ".+"\],$/gm) ?? []).length, count, name);
  }
});

test("page addresses are unique and readable", () => {
  const slugs = [...source.matchAll(/slug: "(.+?)"/g)].map((m) => m[1]);
  assert.equal(new Set(slugs).size, 30);
  for (const slug of slugs) assert.match(slug, /^[a-z]+(-[a-z]+)*$/);
});
