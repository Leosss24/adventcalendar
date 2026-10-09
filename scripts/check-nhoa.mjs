import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nhoaDays, resolveNhoaDay } from "../lib/nhoa-days.ts";

assert.deepEqual(
  nhoaDays.map((d) => d.day),
  Array.from({ length: 24 }, (_, i) => i + 1),
);
assert.equal(new Set(nhoaDays.map((d) => d.title)).size, 24);
const kinds = new Set();
for (const day of nhoaDays) {
  assert.ok(
    day.title.length > 5 && day.message.length > 80,
    `Missing content: ${day.day}`,
  );
  if (day.day === 1) {
    assert.equal(day.title, "Instrucciones de uso");
    assert.ok(day.message.includes("\n---gift---\n"));
    continue;
  }
  assert.ok(day.category && day.experience, `Missing design: ${day.day}`);
  const e = day.experience;
  kinds.add(e.kind);
  if (e.kind === "music") {
    assert.ok(e.tracks.length > 0);
    for (const t of e.tracks) assert.match(t.youtubeId, /^[A-Za-z0-9_-]{11}$/);
  }
  if (e.kind === "adventure") {
    for (const n of e.nodes)
      for (const c of n.choices)
        assert.ok(c.next >= 0 && c.next < e.nodes.length);
    assert.ok(e.nodes.some((n) => n.choices.length === 0));
  }
  if (e.kind === "quiz") {
    assert.equal(e.results.length, 3);
    for (const q of e.questions) assert.equal(q.answers.length, 3);
  }
  if (e.kind === "bingo") assert.equal(e.squares.length, 9);
  if (e.kind === "puzzle")
    assert.equal(
      e.letters.replaceAll(" ", "").split("").sort().join(""),
      e.answer.split("").sort().join(""),
    );
  if (e.kind === "memory")
    assert.equal(new Set(e.symbols).size, e.symbols.length);
  const empty = {
    day: day.day,
    title: "Una sorpresa para ti",
    message: "Este rincón está esperando su historia.",
  };
  assert.equal(resolveNhoaDay("nhoa", empty).title, day.title);
  for (const username of ["mery", "manu", "another-user"])
    assert.equal(
      resolveNhoaDay(username, empty),
      empty,
      `Leaked to ${username}`,
    );
  const custom = {
    day: day.day,
    title: "Una tarjeta personal",
    message: "Contenido ya escrito.",
    updatedAt: "2026-10-01",
  };
  assert.equal(
    resolveNhoaDay("nhoa", custom),
    custom,
    "An authored card was overwritten",
  );
  const edited = {
    ...day,
    message: "Un mensaje editado desde administración.",
  };
  assert.equal(resolveNhoaDay("nhoa", edited).message, edited.message);
}
assert.ok(kinds.size >= 12, "Insufficient variety");
const journal = JSON.parse(
  readFileSync(
    new URL("../drizzle/meta/_journal.json", import.meta.url),
    "utf8",
  ),
);
assert.equal(
  new Set(journal.entries.map((e) => e.idx)).size,
  journal.entries.length,
);
for (const entry of journal.entries)
  assert.ok(
    readFileSync(
      new URL(`../drizzle/${entry.tag}.sql`, import.meta.url),
      "utf8",
    ),
  );
console.log(
  `24 unique days; 23 complete proposals; ${kinds.size} interaction types; Nhoa-only defaults; existing edits preserved; migration journal valid.`,
);
