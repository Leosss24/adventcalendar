import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { availableDay, challengeFor, exampleSolution, gameKinds, validateChallenge } from "../lib/challenges.ts";
// Explicit extension lets Node's built-in TypeScript support run without a loader.
assert.equal(gameKinds.length,20);
for(const user of ["nhoa","mery","manu","dawid"]) {
  const challenges=Array.from({length:24},(_,i)=>challengeFor(i+1,user));
  assert.equal(challenges.filter(c=>c.kind==="riddle").length,4);
  assert.equal(new Set(challenges.filter(c=>c.kind!=="riddle").map(c=>c.kind)).size,20);
  for(const c of challenges) {
    assert.ok(c.title&&c.instruction&&c.hint);
    assert.ok(validateChallenge(c,exampleSolution(c)),`${user}: unsolvable ${c.day} ${c.kind}`);
    for(const bad of [null,{},true,[-1],[9999],[],"obviamente no"]) assert.equal(validateChallenge(c,bad),false,`${user}: accepts bad proof ${c.kind}`);
    assert.deepEqual(challengeFor(c.day,user),c,"Non-deterministic challenge");
  }
}
for(const [date,expected] of [
  ["2026-11-30T22:59:59Z",0], ["2026-11-30T23:00:00Z",1],
  ["2026-12-01T22:59:59Z",1], ["2026-12-01T23:00:00Z",2],
  ["2026-12-23T23:00:00Z",24], ["2026-12-31T23:00:00Z",24],
  ["2027-03-01T00:00:00Z",24], ["2025-12-24T23:00:00Z",0],
]) assert.equal(availableDay(new Date(date)),expected,date);
assert.throws(()=>challengeFor(0,"nhoa")); assert.throws(()=>challengeFor(25,"nhoa"));
// Resolve the app's extensionless relative TS imports for the standalone Node test.
const hook=registerHooks({resolve(specifier,context,nextResolve){try{return nextResolve(specifier,context);}catch(error){if(specifier.startsWith("./")&&!specifier.endsWith(".ts"))return nextResolve(specifier+".ts",context);throw error;}}});
const { recipientDoor, blankDoor }=await import("../lib/calendar-content.ts");
const secret={...blankDoor(2),title:"Título secreto",message:"Mi recuerdo privado",question:"Una pregunta privada",mediaType:"youtube",mediaUrl:"https://youtube.com/watch?v=ABCDEFGHIJK",linkUrl:"https://example.org/secreto",playlistUrl:"https://open.spotify.com/playlist/secret"};
const before=recipientDoor(secret,"nhoa",new Date("2026-12-01T12:00:00Z"));
assert.equal(before.available,false); assert.equal(before.message,""); assert.equal(before.mediaUrl,""); assert.equal(before.linkUrl,""); assert.equal(before.challenge,undefined); assert.notEqual(before.title,secret.title);
assert.equal(before.playlistUrl,undefined);
assert.equal(before.question,"");
const unsolved=recipientDoor(secret,"nhoa",new Date("2026-12-02T12:00:00Z"));
assert.ok(unsolved.challenge);assert.equal(unsolved.message,"");assert.equal(unsolved.mediaUrl,"");
assert.equal(unsolved.question,"");
assert.equal(recipientDoor({...secret,solvedAt:"2026-12-02T12:00:00Z"},"nhoa",new Date("2026-12-02T12:00:00Z")).message,secret.message);
assert.equal(recipientDoor({...secret,solvedAt:"2026-12-02T12:00:00Z"},"nhoa",new Date("2026-12-02T12:00:00Z")).question,secret.question);
assert.equal(recipientDoor(secret,"nhoa",new Date("2026-11-19T12:00:00Z"),true).message,secret.message);
hook.deregister();
const api=readFileSync(new URL("../app/api/calendar/route.ts",import.meta.url),"utf8");
assert.ok(api.includes("recipientDoor")); assert.ok(api.includes("no-store"));
const journal=JSON.parse(readFileSync(new URL("../drizzle/meta/_journal.json",import.meta.url),"utf8"));
assert.equal(new Set(journal.entries.map(e=>e.idx)).size,journal.entries.length);
for(const e of journal.entries) assert.ok(readFileSync(new URL(`../drizzle/${e.tag}.sql`,import.meta.url),"utf8"));
const database=new DatabaseSync(":memory:");
database.exec("PRAGMA foreign_keys=ON");
for(const e of journal.entries) database.exec(readFileSync(new URL(`../drizzle/${e.tag}.sql`,import.meta.url),"utf8"));
database.exec("INSERT INTO users(id,username,display_name,password_hash,role,active,created_at) VALUES (1,'test_a','Test A','unused','user',1,'2026-11-19'),(2,'test_b','Test B','unused','user',1,'2026-11-19')");
const challengeApi=readFileSync(new URL("../app/api/challenge/route.ts",import.meta.url),"utf8");
const insert=challengeApi.match(/prepare\("(INSERT INTO challenge_progress[^\"]+)"\)/)?.[1];
assert.ok(insert,"Missing progress persistence");
const save=database.prepare(insert);
save.run(1,1,"v1","2026-12-01T10:00:00Z");save.run(1,1,"v1","2026-12-01T11:00:00Z");
assert.equal(database.prepare("SELECT solved_at FROM challenge_progress WHERE user_id=1").get().solved_at,"2026-12-01T10:00:00Z");
save.run(2,1,"v1","2026-12-01T12:00:00Z");save.run(1,1,"v2","2026-12-01T13:00:00Z");
assert.equal(database.prepare("SELECT COUNT(*) AS n FROM challenge_progress").get().n,3);
assert.equal(database.prepare("SELECT playlist_url FROM users WHERE id=1").get().playlist_url,"");
database.prepare("INSERT INTO doors(user_id,day,title,message,updated_at) VALUES (1,1,'Draft','Story','2026-11-19')").run();
assert.equal(database.prepare("SELECT question FROM doors WHERE user_id=1 AND day=1").get().question,"");
database.close();
const dialogSource=readFileSync(new URL("../components/ui/dialog.tsx",import.meta.url),"utf8");
assert.ok(dialogSource.includes('data-slot="dialog-positioner"'));
assert.ok(dialogSource.includes('alignItems:"center",justifyContent:"center"'));
const appSource=readFileSync(new URL("../app/advent-app.tsx",import.meta.url),"utf8");
assert.ok(appSource.includes("viewportCentered"));
assert.ok(appSource.includes('<GiftQuestion door={active} />'));
console.log("96 retos validados: 20 juegos distintos + 4 acertijos por persona; soluciones válidas, pruebas incorrectas rechazadas, fechas Madrid y migraciones correctas.");
