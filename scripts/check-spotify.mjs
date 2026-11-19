import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spotifyResource } from "../lib/spotify.ts";
const id="a".repeat(22);
for(const kind of ["track","album","playlist"]) {
  for(const prefix of ["","/intl-es","/intl-en","/embed"]) {
    const parsed=spotifyResource(`https://open.spotify.com${prefix}/${kind}/${id}?si=tracking`);
    assert.equal(parsed.kind,kind);
    assert.equal(parsed.id,id);
    assert.equal(parsed.url,`https://open.spotify.com/${kind}/${id}`);
    assert.equal(parsed.embedUrl,`https://open.spotify.com/embed/${kind}/${id}?theme=0`);
    assert.equal(parsed.height,kind==="track"?152:352);
  }
}
for(const value of [undefined,"",`https://open.spotify.com.evil.org/track/${id}`,`https://evil.org/track/${id}`,`javascript:alert(1)`,`https://open.spotify.com:444/track/${id}`,`https://user:password@open.spotify.com/track/${id}`,`https://open.spotify.com/track/short`, `https://open.spotify.com/artist/${id}`]) assert.equal(spotifyResource(value),null);
const app=readFileSync(new URL("../app/advent-app.tsx",import.meta.url),"utf8");
assert.ok(app.includes('<SpotifyPlayer value={door.mediaUrl} title={door.title} />'));
assert.ok(!app.includes('className="day-media spotify"'));
console.log("Spotify: formatos internacional y embed normalizados; parámetros de seguimiento retirados; reproductor común; enlaces no oficiales rechazados.");
