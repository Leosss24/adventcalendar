import { NextRequest, NextResponse } from "next/server";
import { env } from "cloudflare:workers";
import { requireUser } from "@/lib/server-auth";
import { resolveNhoaDay } from "@/lib/nhoa-days";
export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    let calendarUser = user;
    if (user.role === "admin") {
      const id = Number(request.nextUrl.searchParams.get("userId"));
      if (!id) return NextResponse.json({ user, doors: [] });
      const target = await env.DB.prepare(
        "SELECT id,username,display_name displayName,role FROM users WHERE id=? AND role='user' AND active=1",
      )
        .bind(id)
        .first<typeof user>();
      if (!target)
        return NextResponse.json(
          { error: "Calendario no encontrado" },
          { status: 404 },
        );
      calendarUser = target;
    }
    const [content, opening] = await Promise.all([
        env.DB.prepare(
          "SELECT day,title,message,accent,media_type mediaType,media_url mediaUrl,link_url linkUrl FROM doors WHERE user_id=? ORDER BY day",
        )
          .bind(calendarUser.id)
          .all(),
        env.DB.prepare(
          "SELECT day,first_opened_at openedAt,last_opened_at lastOpenedAt,open_count openCount FROM door_openings WHERE user_id=?",
        )
          .bind(calendarUser.id)
          .all(),
      ]),
      contentMap = new Map((content.results as any[]).map((d) => [d.day, d])),
      openingMap = new Map((opening.results as any[]).map((d) => [d.day, d]));
    return NextResponse.json({
      user: calendarUser,
      doors: Array.from({ length: 24 }, (_, i) => ({
        ...resolveNhoaDay(
          calendarUser.username,
          contentMap.get(i + 1) ?? {
            day: i + 1,
            title: "Una sorpresa para ti",
            message: "Este rincón está esperando su historia.",
            accent: ["ruby", "pine", "gold"][i % 3],
            mediaType: "none",
            mediaUrl: "",
            linkUrl: "",
          },
        ),
        ...openingMap.get(i + 1),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Sesión no válida" }, { status: 401 });
  }
}
export async function PUT(r: NextRequest) {
  try {
    const user = await requireUser(),
      b = (await r.json()) as { day?: number };
    if (
      user.role !== "user" ||
      !Number.isInteger(b.day) ||
      !b.day ||
      b.day < 1 ||
      b.day > 24
    )
      return NextResponse.json(
        { error: "Apertura no válida" },
        { status: 400 },
      );
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO door_openings (user_id,day,first_opened_at,last_opened_at,open_count) VALUES (?,?,?,?,1) ON CONFLICT(user_id,day) DO UPDATE SET last_opened_at=excluded.last_opened_at,open_count=door_openings.open_count+1",
    )
      .bind(user.id, b.day, now, now)
      .run();
    return NextResponse.json({ openedAt: now });
  } catch {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
}
export async function POST(r: NextRequest) {
  try {
    await requireUser("admin");
    const b = (await r.json()) as any;
    if (
      !Number.isInteger(b.day) ||
      b.day < 1 ||
      b.day > 24 ||
      !b.title?.trim() ||
      !b.message?.trim() ||
      !["none", "image", "youtube", "spotify", "link"].includes(
        b.mediaType ?? "none",
      )
    )
      return NextResponse.json(
        { error: "Revisa el contenido" },
        { status: 400 },
      );
    await env.DB.prepare(
      "INSERT INTO doors (user_id,day,title,message,accent,media_type,media_url,link_url,updated_at) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id,day) DO UPDATE SET title=excluded.title,message=excluded.message,accent=excluded.accent,media_type=excluded.media_type,media_url=excluded.media_url,link_url=excluded.link_url,updated_at=excluded.updated_at",
    )
      .bind(
        b.userId,
        b.day,
        b.title.trim(),
        b.message.trim(),
        b.accent ?? "ruby",
        b.mediaType ?? "none",
        b.mediaUrl?.trim() ?? "",
        b.linkUrl?.trim() ?? "",
        new Date().toISOString(),
      )
      .run();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
}
