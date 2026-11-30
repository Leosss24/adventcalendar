import { nhoaSongs } from "./nhoa-songs";

export const NHOA_CONTENT_REVISION = "nhoa-approved-songs-2026-v1";
const placeholders = new Set(["", "Este rincón está esperando su historia.", "Este día está esperando su canción y su historia. Vuelve un poco más adelante."]);
export function selectedSongMessage(selection: string, previous: string) {
  if (placeholders.has(previous.trim())) return selection;
  if (previous.startsWith("> ")) {
    const lines=previous.split("\n");
    while(lines[0]?.startsWith("> "))lines.shift();
    const rest=lines.join("\n").trim();
    return rest ? `${selection}\n\n${rest}` : selection;
  }
  if(previous===selection||previous.startsWith(selection+"\n\n"))return previous;
  return `${selection}\n\n${previous}`;
}

// Run once per approved selection, independently of schema migrations.
export async function ensureNhoaContent(db: D1Database, userId: number) {
  const done=await db.prepare("SELECT revision FROM content_revisions WHERE revision=?").bind(NHOA_CONTENT_REVISION).first();
  if(done)return;
  const existing=await db.prepare("SELECT day,message FROM doors WHERE user_id=?").bind(userId).all<{day:number;message:string}>();
  const byDay=new Map(existing.results.map(row=>[row.day,row.message]));
  const now=new Date().toISOString();
  const statements=nhoaSongs.map(song=>db.prepare("INSERT INTO doors(user_id,day,title,message,accent,media_type,media_url,link_url,updated_at) SELECT ?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM content_revisions WHERE revision=?) ON CONFLICT(user_id,day) DO UPDATE SET title=excluded.title,message=excluded.message,media_type=excluded.media_type,media_url=excluded.media_url,updated_at=excluded.updated_at").bind(userId,song.day,song.title,selectedSongMessage(song.message,byDay.get(song.day)??""),["ruby","pine","gold"][(song.day-1)%3],song.mediaType,song.mediaUrl,"",now,NHOA_CONTENT_REVISION));
  statements.push(db.prepare("INSERT OR IGNORE INTO content_revisions(revision,applied_at) VALUES (?,?)").bind(NHOA_CONTENT_REVISION,now));
  await db.batch(statements);
}
