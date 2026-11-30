import { NextRequest, NextResponse } from "next/server";
import { env } from "cloudflare:workers";
import { requireUser } from "@/lib/server-auth";
import { CHALLENGE_VERSION } from "@/lib/challenges";
import { secretGiftStatus } from "@/lib/secret-gift";
import { CHRISTMAS_PLAYLIST_URL } from "@/lib/christmas-playlist";

async function status(id: number, admin = false) {
  const gift = await env.DB.prepare("SELECT code,discovered_at discoveredAt FROM secret_gifts WHERE user_id=?").bind(id).first<{code:string;discoveredAt:string|null}>();
  const solved = await env.DB.prepare("SELECT solved_at FROM challenge_progress WHERE user_id=? AND day=24 AND version=?").bind(id,CHALLENGE_VERSION).first();
  const visibility = secretGiftStatus(gift,!!solved,new Date(),admin);
  return {...visibility,...(visibility.available ? {playlistUrl:CHRISTMAS_PLAYLIST_URL} : {})};
}
const response = (data: unknown, code = 200) => NextResponse.json(data,{status:code,headers:{"Cache-Control":"private, no-store"}});

export async function GET(request: NextRequest) {
  try {
    const user=await requireUser();
    const id=user.role==="admin" ? Number(request.nextUrl.searchParams.get("userId")) : user.id;
    const target=await env.DB.prepare("SELECT id FROM users WHERE id=? AND username='nhoa' AND role='user'").bind(id).first();
    if(!target)return response({error:"Calendario no encontrado"},404);
    return response(await status(id,user.role==="admin"));
  }catch{return response({error:"No se pudo cargar la sorpresa"},401);}
}

export async function POST() {
  try {
    const user=await requireUser();
    if(user.role!=="user"||user.username!=="nhoa")return response({error:"Acción no válida"},403);
    const solved=await env.DB.prepare("SELECT solved_at FROM challenge_progress WHERE user_id=? AND day=24 AND version=?").bind(user.id,CHALLENGE_VERSION).first();
    if(!solved)return response({error:"Primero abre el regalo del día 24"},403);
    const previous=await status(user.id);
    const now=new Date().toISOString();
    await env.DB.prepare("INSERT INTO secret_gifts(user_id,code,discovered_at,updated_at) VALUES (?,'',?,?) ON CONFLICT(user_id) DO UPDATE SET discovered_at=COALESCE(secret_gifts.discovered_at,excluded.discovered_at),updated_at=excluded.updated_at").bind(user.id,now,now).run();
    return response({...await status(user.id),newlyDiscovered:!previous.discovered});
  }catch{return response({error:"No se pudo descubrir la tarjeta. Inténtalo otra vez."},400);}
}

export async function PUT(request: NextRequest) {
  try {
    await requireUser("admin");
    const body=await request.json() as {userId:number;code:string};
    if(!Number.isInteger(body.userId)||typeof body.code!=="string"||body.code.length>250)return response({error:"Revisa el código"},400);
    const target=await env.DB.prepare("SELECT id FROM users WHERE id=? AND username='nhoa' AND role='user'").bind(body.userId).first();
    if(!target)return response({error:"Calendario no encontrado"},404);
    await env.DB.prepare("INSERT INTO secret_gifts(user_id,code,updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET code=excluded.code,updated_at=excluded.updated_at").bind(body.userId,body.code.trim(),new Date().toISOString()).run();
    return response({ok:true});
  }catch{return response({error:"No se pudo guardar el código"},400);}
}
