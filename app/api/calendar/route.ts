import { NextRequest, NextResponse } from "next/server";
import { env } from "cloudflare:workers";
import { requireUser } from "@/lib/server-auth";
import { availableDay, CALENDAR_YEAR, CHALLENGE_VERSION } from "@/lib/challenges";
import { blankDoor, recipientDoor } from "@/lib/calendar-content";
export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(); let target = user;
    if(user.role==="admin") {
      const id=Number(request.nextUrl.searchParams.get("userId"));
      if(!id) return NextResponse.json({user,doors:[]});
      const found=await env.DB.prepare("SELECT id,username,display_name displayName,role,playlist_url playlistUrl FROM users WHERE id=? AND role='user' AND active=1").bind(id).first<typeof user>();
      if(!found) return NextResponse.json({error:"Calendario no encontrado"},{status:404}); target=found;
    }
    const [content,openings,progress]=await Promise.all([
      env.DB.prepare("SELECT day,title,message,question,accent,media_type mediaType,media_url mediaUrl,link_url linkUrl FROM doors WHERE user_id=? ORDER BY day").bind(target.id).all(),
      env.DB.prepare("SELECT day,first_opened_at openedAt,last_opened_at lastOpenedAt,open_count openCount FROM door_openings WHERE user_id=?").bind(target.id).all(),
      env.DB.prepare("SELECT day,solved_at solvedAt FROM challenge_progress WHERE user_id=? AND version=?").bind(target.id,CHALLENGE_VERSION).all(),
    ]);
    const byDay=(rows:Record<string,unknown>[])=>new Map(rows.map(d=>[Number(d.day),d]));
    const contents=byDay(content.results), opened=byDay(openings.results), solved=byDay(progress.results), now=new Date();
    const canReadPlaylist=user.role==="admin"||(availableDay(now)===24&&solved.has(24));
    const settings=canReadPlaylist?await env.DB.prepare("SELECT playlist_url playlistUrl FROM users WHERE id=?").bind(target.id).first<{playlistUrl:string}>():null;
    const doors=Array.from({length:24},(_,i)=>recipientDoor({...blankDoor(i+1),...contents.get(i+1),...opened.get(i+1),...solved.get(i+1),...(i===23&&settings?{playlistUrl:settings.playlistUrl}:{})},target.username,now,user.role==="admin"));
    return NextResponse.json({user:target,doors,availableDay:availableDay(now),serverTime:now.toISOString(),nextUnlockAt:availableDay(now)<24?new Date(Date.UTC(CALENDAR_YEAR,11,availableDay(now)+1,-1)).toISOString():null},{headers:{"Cache-Control":"private, no-store"}});
  }catch{return NextResponse.json({error:"Sesión no válida"},{status:401});}
}
export async function PUT(request:NextRequest) {
  try {
    const user=await requireUser(),b=await request.json() as {day?:number};
    if(user.role!=="user"||!Number.isInteger(b.day)||!b.day||b.day<1||b.day>24) return NextResponse.json({error:"Apertura no válida"},{status:400});
    if(b.day>availableDay()) return NextResponse.json({error:"Esta puerta todavía no está disponible"},{status:403});
    const now=new Date().toISOString();
    await env.DB.prepare("INSERT INTO door_openings (user_id,day,first_opened_at,last_opened_at,open_count) VALUES (?,?,?,?,1) ON CONFLICT(user_id,day) DO UPDATE SET last_opened_at=excluded.last_opened_at,open_count=door_openings.open_count+1").bind(user.id,b.day,now,now).run();
    return NextResponse.json({openedAt:now});
  }catch{return NextResponse.json({error:"No autorizado"},{status:401});}
}
export async function POST(request:NextRequest) {
  try {
    await requireUser("admin"); const b=await request.json() as Record<string,unknown>;
    if(!Number.isInteger(b.day)||Number(b.day)<1||Number(b.day)>24||typeof b.title!=="string"||!b.title.trim()||typeof b.message!=="string"||!b.message.trim()||!["none","image","youtube","spotify","link"].includes(String(b.mediaType??"none"))) return NextResponse.json({error:"Revisa el contenido"},{status:400});
    const target=await env.DB.prepare("SELECT username FROM users WHERE id=? AND role='user'").bind(b.userId).first<{username:string}>();
    if(!target) return NextResponse.json({error:"Persona no encontrada"},{status:404});
    if(target.username==="mery"&&(b.mediaType==="spotify"||[b.mediaUrl,b.linkUrl].some(u=>typeof u==="string"&&/spotify\.com/i.test(u)))) return NextResponse.json({error:"Para Mery utiliza YouTube, no Spotify"},{status:400});
    if(b.question!==undefined&&(typeof b.question!=="string"||b.question.length>2000)) return NextResponse.json({error:"Revisa la pregunta; admite hasta 2000 caracteres"},{status:400});
    const previousQuestion=b.question===undefined?await env.DB.prepare("SELECT question FROM doors WHERE user_id=? AND day=?").bind(b.userId,b.day).first<{question:string}>():null;
    const question=typeof b.question==="string"?b.question.trim():previousQuestion?.question??"";
    if(["spotify","youtube"].includes(String(b.mediaType))&&!question) return NextResponse.json({error:"Añade una pregunta relacionada con esta canción"},{status:400});
    if(b.title.length>250||b.message.length>20000) return NextResponse.json({error:"El texto es demasiado largo"},{status:400});
    for(const value of [b.mediaUrl,b.linkUrl]) { if(!value) continue; if(typeof value!=="string"||value.length>2000) return NextResponse.json({error:"Enlace no válido"},{status:400}); if(value.startsWith("/api/media/")&&b.mediaType==="image") continue; try {const u=new URL(value);if(!["https:","http:"].includes(u.protocol))throw Error();}catch{return NextResponse.json({error:"Usa un enlace web válido"},{status:400});} }
    await env.DB.prepare("INSERT INTO doors (user_id,day,title,message,question,accent,media_type,media_url,link_url,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id,day) DO UPDATE SET title=excluded.title,message=excluded.message,question=excluded.question,accent=excluded.accent,media_type=excluded.media_type,media_url=excluded.media_url,link_url=excluded.link_url,updated_at=excluded.updated_at").bind(b.userId,b.day,b.title.trim(),b.message.trim(),question,["ruby","pine","gold"].includes(String(b.accent))?b.accent:"ruby",b.mediaType??"none",String(b.mediaUrl??"").trim(),String(b.linkUrl??"").trim(),new Date().toISOString()).run();
    return NextResponse.json({ok:true});
  }catch{return NextResponse.json({error:"No se pudo guardar"},{status:400});}
}
