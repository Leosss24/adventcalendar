import { NextRequest, NextResponse } from "next/server";
import { env } from "cloudflare:workers";
import { requireUser } from "@/lib/server-auth";
import { availableDay, challengeFor, CHALLENGE_VERSION, validateChallenge } from "@/lib/challenges";
import { blankDoor, recipientDoor } from "@/lib/calendar-content";
export async function POST(request:NextRequest) {
  try {
    const user=await requireUser(), b=await request.json() as {day:number;proof:unknown};
    if(user.role!=="user") return NextResponse.json({error:"La vista de administrador no registra partidas"},{status:400});
    if(!Number.isInteger(b.day)||b.day<1||b.day>24) return NextResponse.json({error:"Día no válido"},{status:400});
    if(b.day>availableDay()) return NextResponse.json({error:"Esta puerta se abre el día correspondiente, a medianoche en Madrid"},{status:403});
    if(!validateChallenge(challengeFor(b.day,user.username),b.proof)) return NextResponse.json({error:"El reto todavía no está resuelto"},{status:422});
    const now=new Date();
    await env.DB.prepare("INSERT INTO challenge_progress (user_id,day,version,solved_at) VALUES (?,?,?,?) ON CONFLICT(user_id,day,version) DO NOTHING").bind(user.id,b.day,CHALLENGE_VERSION,now.toISOString()).run();
    const [stored,progress,settings]=await Promise.all([
      env.DB.prepare("SELECT day,title,message,question,accent,media_type mediaType,media_url mediaUrl,link_url linkUrl FROM doors WHERE user_id=? AND day=?").bind(user.id,b.day).first(),
      env.DB.prepare("SELECT solved_at solvedAt FROM challenge_progress WHERE user_id=? AND day=? AND version=?").bind(user.id,b.day,CHALLENGE_VERSION).first<{solvedAt:string}>(),
      b.day===24?env.DB.prepare("SELECT playlist_url playlistUrl FROM users WHERE id=?").bind(user.id).first<{playlistUrl:string}>():Promise.resolve(null),
    ]);
    return NextResponse.json({door:recipientDoor({...blankDoor(b.day),...stored,...(settings?{playlistUrl:settings.playlistUrl}:{}),solvedAt:progress!.solvedAt},user.username,now)},{headers:{"Cache-Control":"private, no-store"}});
  }catch{return NextResponse.json({error:"No se ha podido validar el reto. Comprueba tu sesión y vuelve a intentarlo."},{status:401});}
}
