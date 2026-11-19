import { NextRequest, NextResponse } from "next/server";
import { env } from "cloudflare:workers";
import { passwordHash, requireUser } from "@/lib/server-auth";
import { challengeFor } from "@/lib/challenges";
export async function GET() {
  try {
    await requireUser("admin");
    const [u, d] = await Promise.all([
      env.DB.prepare(
        "SELECT id,username,display_name displayName,active,playlist_url playlistUrl FROM users WHERE role='user' ORDER BY display_name",
      ).all(),
      env.DB.prepare(
        "WITH RECURSIVE calendar_days(day) AS (SELECT 1 UNION ALL SELECT day+1 FROM calendar_days WHERE day<24) SELECT u.id userId,u.username,cd.day,COALESCE(d.title,'Una sorpresa para ti') title,COALESCE(d.message,'Este rincón está esperando su historia.') message,COALESCE(d.question,'') question,COALESCE(d.accent,CASE cd.day%3 WHEN 1 THEN 'ruby' WHEN 2 THEN 'pine' ELSE 'gold' END) accent,COALESCE(d.media_type,'none') mediaType,COALESCE(d.media_url,'') mediaUrl,COALESCE(d.link_url,'') linkUrl,d.updated_at updatedAt,o.first_opened_at openedAt,o.last_opened_at lastOpenedAt,o.open_count openCount FROM users u CROSS JOIN calendar_days cd LEFT JOIN doors d ON d.user_id=u.id AND d.day=cd.day LEFT JOIN door_openings o ON o.user_id=u.id AND o.day=cd.day WHERE u.role='user' ORDER BY u.id,cd.day",
      ).all(),
    ]);
    return NextResponse.json({
      users: u.results,
      doors: (d.results as { username: string; day: number }[]).map(
        ({ username, ...door }) => ({...door,challenge:challengeFor(door.day,username)}),
      ),
    });
  } catch {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
}
export async function POST(r: NextRequest) {
  try {
    await requireUser("admin");
    const b = (await r.json()) as any;
    if (b.action === "playlist") {
      const target=await env.DB.prepare("SELECT username FROM users WHERE id=? AND role='user'").bind(b.id).first<{username:string}>();
      if(!target||typeof b.url!=="string") return NextResponse.json({error:"Persona o enlace no válidos"},{status:400});
      const url=b.url.trim();
      if(url) {try { const u=new URL(url); const valid=u.protocol==="https:"&&(target.username==="mery"?(u.hostname==="www.youtube.com"||u.hostname==="youtube.com")&&u.pathname==="/playlist"&&!!u.searchParams.get("list"):u.hostname==="open.spotify.com"&&/^\/(?:intl-[a-z]{2}\/)?playlist\/[A-Za-z0-9]+\/?$/.test(u.pathname)); if(!valid) throw Error(); }catch{return NextResponse.json({error:target.username==="mery"?"Usa una lista de YouTube para Mery":"Usa el enlace de una lista de Spotify"},{status:400});}}
      await env.DB.prepare("UPDATE users SET playlist_url=? WHERE id=? AND role='user'").bind(url,b.id).run();
    } else if (b.action === "create") {
      const u = b.username?.trim().toLowerCase();
      if (!u || !b.displayName?.trim() || !b.password)
        return NextResponse.json(
          { error: "Completa todos los campos" },
          { status: 400 },
        );
      await env.DB.prepare(
        "INSERT INTO users (username,display_name,password_hash,role,active,created_at) VALUES (?,?,?,'user',1,?)",
      )
        .bind(
          u,
          b.displayName.trim(),
          await passwordHash(u, b.password),
          new Date().toISOString(),
        )
        .run();
    } else if (b.action === "password" && b.id && b.password) {
      const u = await env.DB.prepare("SELECT username FROM users WHERE id=?")
        .bind(b.id)
        .first<{ username: string }>();
      if (!u) throw Error();
      await env.DB.prepare("UPDATE users SET password_hash=? WHERE id=?")
        .bind(await passwordHash(u.username, b.password), b.id)
        .run();
      await env.DB.prepare("DELETE FROM sessions WHERE user_id=?")
        .bind(b.id)
        .run();
    } else if (b.action === "active" && b.id)
      await env.DB.prepare("UPDATE users SET active=? WHERE id=?")
        .bind(b.active ? 1 : 0, b.id)
        .run();
    else
      return NextResponse.json({ error: "Acción no válida" }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      {
        error: String(e).includes("UNIQUE")
          ? "Ese usuario ya existe"
          : "No se pudo guardar",
      },
      { status: 400 },
    );
  }
}
