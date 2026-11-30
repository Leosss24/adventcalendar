// Preserve the existing stored format while editing the lyric and personal note separately.
export function splitSongMessage(value: string) {
  const lines = value.split("\n");
  const start = lines.findIndex(line => line.startsWith("> "));
  let end = start;
  while (end >= 0 && end < lines.length && lines[end].startsWith("> ")) end++;
  return {
    quote: start < 0 ? "" : lines.slice(start, end).map(line => line.slice(2)).join("\n"),
    story: start < 0 ? value.trim() : [...lines.slice(0, start), ...lines.slice(end)].join("\n").trim(),
  };
}

export function joinSongMessage(quote: string, story: string) {
  return [quote.trim() ? quote.trim().split("\n").map(line => `> ${line}`).join("\n") : "", story.trim()].filter(Boolean).join("\n\n");
}
