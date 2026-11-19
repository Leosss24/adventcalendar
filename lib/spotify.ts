export type SpotifyResource = { kind: "track" | "album" | "playlist"; id: string; url: string; embedUrl: string; height: 152 | 352 };

// Accept official share, international and embed URLs; remove tracking parameters.
export function spotifyResource(value?: string): SpotifyResource | null {
  try {
    const url = new URL(value ?? "");
    if (!["https:", "http:"].includes(url.protocol) || url.hostname !== "open.spotify.com" || url.username || url.password || url.port) return null;
    const path = url.pathname.replace(/^\/intl-[a-z]{2}(?=\/)/, "").replace(/^\/embed(?=\/)/, "");
    const match = path.match(/^\/(track|album|playlist)\/([A-Za-z0-9]{22})\/?$/);
    if (!match) return null;
    const kind = match[1] as SpotifyResource["kind"], id = match[2];
    return { kind, id, url: `https://open.spotify.com/${kind}/${id}`, embedUrl: `https://open.spotify.com/embed/${kind}/${id}?theme=0`, height: kind === "track" ? 152 : 352 };
  } catch { return null; }
}
