"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Gift, LockKeyhole, Sparkles, Copy } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SpotifyPlayer } from "@/components/spotify-player";
import { CHRISTMAS_PLAYLIST_URL } from "@/lib/christmas-playlist";
import "./secret-christmas.css";

type SecretStatus = { discovered:boolean; available:boolean; code?:string; playlistUrl?:string; newlyDiscovered?:boolean };
async function secretRequest(url:string, options?:RequestInit):Promise<SecretStatus> {
  const response=await fetch(url,options), data=await response.json();
  if(!response.ok)throw Error(data.error||"No se pudo cargar la sorpresa");
  return data;
}
function playlistLink(value?:string) {
  try { const u=new URL(value??""); return u.protocol==="https:" && u.hostname==="open.spotify.com" ? u.href : null; } catch {return null;}
}

export function SecretChristmas({ userId, preview, discovery }: {userId:number;preview:boolean;discovery:number}) {
  const [status,setStatus]=useState<SecretStatus>({discovered:false,available:false});
  const [notice,setNotice]=useState(false),[gift,setGift]=useState(false),[error,setError]=useState(""),[copied,setCopied]=useState(false);
  const lastDiscovery=useRef(0);
  const endpoint=`/api/secret${preview?`?userId=${userId}`:""}`;
  useEffect(()=>{
    if(preview)return;
    let cancelled=false;
    const refresh=()=>{secretRequest(endpoint).then(data=>{if(!cancelled){setStatus(data);setError("");}}).catch(()=>{/* A failed background refresh must not reveal gift content. */});};
    refresh();const timer=setInterval(refresh,30000);window.addEventListener("focus",refresh);
    return ()=>{cancelled=true;clearInterval(timer);window.removeEventListener("focus",refresh);};
  },[endpoint,preview]);
  const discover=useCallback(async()=>{
    setError("");
    if(preview){
      setStatus({discovered:true,available:true,code:userId===0?"DEMO-2026-NO-VALIDO":undefined,playlistUrl:CHRISTMAS_PLAYLIST_URL});setNotice(true);
      if(userId>0)secretRequest(endpoint).then(data=>setStatus({...data,discovered:true,available:true})).catch(()=>{});
      return;
    }
    try { const data=await secretRequest("/api/secret",{method:"POST"});setStatus(data);if(data.newlyDiscovered)setNotice(true); }
    catch(e){setError((e as Error).message);}
  },[preview,userId,endpoint]);
  useEffect(()=>{
    if(!discovery||lastDiscovery.current===discovery)return;
    lastDiscovery.current=discovery;
    if(!status.discovered)void discover();
  },[discovery,status.discovered,discover]);
  const list=playlistLink(status.playlistUrl);
  return <>
    {error&&<div className="secret-error" role="alert">{error}<button type="button" onClick={()=>void discover()}>Reintentar</button></div>}
    {status.discovered&&<button type="button" className="secret-door" disabled={!status.available} onClick={()=>{setCopied(false);setGift(true);}} aria-label={status.available?"Abrir tarjeta secreta del día 25":"Tarjeta secreta del día 25. Se abre en Navidad a las 00:00"}>
      <span className="secret-door-badge"><Sparkles aria-hidden="true"/>La que no estaba en el calendario</span>
      <span className="secret-door-number">25</span>
      <span className="secret-door-caption">{status.available?"Quedaba una sorpresa":"Nos vemos en Navidad · 00:00"}</span>
      {status.available?<Gift aria-hidden="true"/>:<LockKeyhole aria-hidden="true"/>}
    </button>}
    <Dialog open={notice} onOpenChange={setNotice}>
      <DialogContent viewportCentered className="secret-dialog secret-notice">
        <DialogHeader><Sparkles className="secret-spark" aria-hidden="true"/><DialogTitle>Un momento… quedaba una tarjeta.</DialogTitle><DialogDescription>Mira tu calendario :) Vuelve mañana.</DialogDescription></DialogHeader>
        <button type="button" className="secret-primary" onClick={()=>{setNotice(false);if(status.available){setCopied(false);setGift(true);}}}>{status.available?"Vamos a verla":"Mañana volvemos"}</button>
      </DialogContent>
    </Dialog>
    <Dialog open={gift&&status.available} onOpenChange={setGift}>
      <DialogContent viewportCentered className="secret-dialog secret-gift">
        <DialogHeader><p className="secret-kicker">Día 25 · La última sorpresa</p><DialogTitle>Sin ocupar estanterías.</DialogTitle><DialogDescription>Pero con un regalito, que tampoco somos de piedra.</DialogDescription></DialogHeader>
        <p>Como no hemos ocupado espacio en las estanterías, sí os vamos a hacer un regalito. Esto es para canjear en nuestro juego favorito, ese en el que perdemos ELO y pelo.</p>
        <div className="secret-code-box">{status.code?<><code>{status.code}</code><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(status.code!);setCopied(true);}catch{setCopied(false);}}}><Copy aria-hidden="true"/>{copied?"Código copiado":"Copiar código"}</button></>:<p>{preview?"Aquí aparecerá el código cuando lo añadas desde el panel de Leo.":"El código está pendiente. Preguntadle a Leo, que algo se ha dejado para el último momento."}</p>}<span role="status" className="sr-only">{copied?"Código copiado al portapapeles":""}</span></div>
        <p>Además, me gustaría que compartiéramos esta lista y siguiéramos llenándola de canciones en inglés que nos hayan gustado, acompañado o significado algo en algún momento. No hace falta explicar por qué. Solo disfrutar de la música.</p>
        {list&&<><SpotifyPlayer value={list} title="Nuestra lista, para seguir llenándola"/><a className="secret-playlist" href={list} target="_blank" rel="noreferrer">Nuestra lista, para seguir llenándola</a></>}
        <p>Y os dejo esta <em>mierda</em> que me ha hecho la IA para poner de portada de la lista, jaja. Pijamas, libros, música y los bebés. Bastante bien resumido, la verdad.</p>
        <img className="secret-cover" src="/christmas-playlist-cover.png" alt="Ilustración de una tarde en casa con música, libros, pijamas y los bebés descansando junto al sofá" loading="lazy" width="1575" height="1051"/>
        <p className="secret-signature">Leo, Coco y Nala</p>
        <button type="button" className="secret-primary" onClick={()=>setGift(false)}>Volver al calendario</button>
      </DialogContent>
    </Dialog>
  </>;
}

export function SecretGiftEditor({userId}:{userId:number}) {
  const [code,setCode]=useState(""),[status,setStatus]=useState(""),[saving,setSaving]=useState(false),[loaded,setLoaded]=useState(false);
  useEffect(()=>{let cancelled=false;setLoaded(false);secretRequest(`/api/secret?userId=${userId}`).then(data=>{if(!cancelled){setCode(data.code??"");setLoaded(true);}}).catch(()=>{if(!cancelled)setStatus("No se pudo cargar el código. Recarga el panel para volver a intentarlo.");});return()=>{cancelled=true;};},[userId]);
  return <form className="playlist-editor" onSubmit={async event=>{event.preventDefault();setSaving(true);try{await secretRequest("/api/secret",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify({userId,code})});setStatus("Código del día 25 guardado");}catch(e){setStatus((e as Error).message);}finally{setSaving(false);}}}>
    <label>Tarjeta secreta del día 25 · Código de Valorant<input value={code} onChange={e=>setCode(e.target.value)} maxLength={250} autoComplete="off" spellCheck={false} disabled={!loaded} placeholder="Pega aquí el código real"/></label>
    <p>Se revela al cerrar el regalo del 24 y se abre el 25 a las 00:00. Incluye la lista compartida y su reproductor.</p>
    <button type="submit" disabled={!loaded||saving}>{saving?"Guardando…":"Guardar código secreto"}</button><p role="status">{status}</p>
  </form>;
}
