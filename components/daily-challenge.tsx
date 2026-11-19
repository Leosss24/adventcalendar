"use client";
import { useState } from "react";
import { applyLights, sliderMove, validateChallenge, type ChallengeProof, type ChallengeSpec } from "@/lib/challenges";

export function DailyChallenge({ spec, onSolve, admin = false, onBypass }: { spec: ChallengeSpec; onSolve: (proof: ChallengeProof) => Promise<void>; admin?: boolean; onBypass?: () => void }) {
  const d = spec.data, k = spec.kind;
  const initial = () => k === "sudoku" || k === "slider" || k === "rotate" || k === "pipes" ? [...d] : k === "sort" ? [-1,-1,-1,-1] : k === "binary" ? [0,0,0,0] : k === "safe" || k === "mixer" ? [0,0,0] : [];
  const [state, setState] = useState<number[]>(initial), [moves, setMoves] = useState<number[]>([]), [pair, setPair] = useState<number[]>([]), [answer, setAnswer] = useState("");
  const [hint, setHint] = useState(false), [showSequence, setShowSequence] = useState(true), [status, setStatus] = useState(""), [busy, setBusy] = useState(false);
  const reset = () => { setState(initial()); setMoves([]); setPair([]); setAnswer(""); setStatus(""); };
  const submit = async (proof: ChallengeProof) => {
    if (busy) return;
    if (!validateChallenge(spec,proof)) { setStatus("Todavía no encaja. Puedes seguir probando o pedir una pista."); return; }
    setBusy(true); setStatus("");
    try { await onSolve(proof); } catch(e) { setStatus((e as Error).message || "No se ha podido guardar. Vuelve a intentarlo."); } finally { setBusy(false); }
  };
  const toggle = (index: number) => setState(s=>s.includes(index)?s.filter(n=>n!==index):[...s,index]);
  const change = (index: number, value: number) => setState(s=>s.map((n,i)=>i===index?value:n));
  const choose = (value: number) => {setState(s=>[...s,value]);setStatus("");};
  const stage = () => {
    if (k === "riddle") return <label className="riddle-label">Tu respuesta<input value={answer} maxLength={80} autoComplete="off" onChange={e=>setAnswer(e.target.value)} placeholder="Una palabra o un número" /></label>;
    if (k === "pairs") return <><div className="game-grid grid-four">{d.map((n,i)=><button type="button" key={i} aria-label={state.includes(i)||pair.includes(i)?`${spec.labels[n]}, carta ${i+1}`:`Descubrir carta ${i+1}`} aria-pressed={state.includes(i)||pair.includes(i)} disabled={state.includes(i)||pair.includes(i)||pair.length===2} onClick={()=>{const next=[...pair,i];setPair(next);if(next.length===2 && d[next[0]]===d[next[1]]) {setState(s=>[...s,...next]);setPair([]);}}}>{state.includes(i)||pair.includes(i)?spec.labels[n]:"?"}</button>)}</div><p>{state.length/2} de 4 parejas</p>{pair.length===2 && <button type="button" className="game-secondary" onClick={()=>setPair([])}>Seguir buscando</button>}</>;
    if (k === "order") return <><div className="game-grid grid-three">{d.map(n=><button type="button" key={n} disabled={state.includes(n)} onClick={()=>choose(n)}>{n}</button>)}</div><p className="game-readout" aria-live="polite">Tu orden: {state.join(" · ") || "todavía vacío"}</p></>;
    if (k === "lights") return <div className="game-grid grid-three">{applyLights(d,state).map((n,i)=><button type="button" key={i} aria-label={`Luz ${i+1}, ${n?"encendida":"apagada"}`} aria-pressed={!!n} className={n?"lit":""} onClick={()=>choose(i)}>{n?"●":"○"}</button>)}</div>;
    if (k === "slider") return <div className="game-grid grid-three">{state.map((n,i)=>n?<button type="button" key={i} onClick={()=>{const next=sliderMove(state,n);if(next){setState(next);setMoves(m=>[...m,n]);}}}>{n}</button>:<span key={i} className="game-empty" aria-label="Hueco" />)}</div>;
    if (k === "sequence" || k === "rhythm") return <><button type="button" className="game-secondary" aria-expanded={showSequence} onClick={()=>setShowSequence(s=>!s)}>{showSequence?"Ocultar secuencia":"Ver secuencia"}</button>{showSequence && <ol className="pattern-list">{d.map((n,i)=><li key={i}>{spec.labels[n]}</li>)}</ol>}<div className="game-grid grid-two">{spec.labels.map((label,i)=><button type="button" key={label} className={`tone tone-${i}`} onClick={()=>state.length<d.length && choose(i)}>{label}</button>)}</div><p className="game-readout">Tu secuencia: {state.map(n=>spec.labels[n]).join(" · ") || "todavía vacía"}</p></>;
    if (k === "balance") return <><p className="game-target">Objetivo: <strong>{d[4]}</strong></p><div className="game-grid grid-four">{d.slice(0,4).map((n,i)=><button type="button" key={i} aria-pressed={state.includes(i)} onClick={()=>toggle(i)}>{n}</button>)}</div><p>Suma actual: {state.reduce((s,n)=>s+d[n],0)}</p></>;
    if (k === "maze") {const position=state.at(-1)??0;return <><div className="maze-grid" aria-label="Laberinto de cuatro filas">{d.map((wall,i)=><span key={i} className={wall?"maze-wall":position===i?"maze-player":""} aria-label={wall?"Pared":position===i?"Tu posición":i===15?"Salida":"Camino"}>{position===i?"◆":i===15?"★":""}</span>)}</div><div className="direction-pad">{[["Arriba",-4],["Izquierda",-1],["Derecha",1],["Abajo",4]].map(([label,delta])=><button type="button" key={label} onClick={()=>{const next=position+Number(delta);if(next>=0&&next<16&&!d[next]&&Math.abs(Math.floor(next/4)-Math.floor(position/4))+Math.abs(next%4-position%4)===1)choose(next);}}>{label}</button>)}</div></>;}
    if (k === "wordsearch") return <><div className="game-grid grid-four">{spec.labels.map((letter,i)=><button type="button" key={i} aria-label={`${letter}, fila ${Math.floor(i/4)+1}, columna ${i%4+1}`} aria-pressed={state.includes(i)} disabled={state.includes(i)||state.length===4} onClick={()=>choose(i)}>{letter}</button>)}</div><p>Palabra: {state.map(i=>spec.labels[i]).join("") || "…"}</p></>;
    if (k === "odd") return <div className="game-grid grid-four">{Array.from({length:12},(_,i)=><button type="button" key={i} aria-label={`Símbolo ${i+1}: ${i===d[0]?spec.labels[1]:spec.labels[0]}`} aria-pressed={state[0]===i} onClick={()=>setState([i])}>{i===d[0]?spec.labels[1]:spec.labels[0]}</button>)}</div>;
    if (k === "sudoku") return <div className="sudoku-grid">{state.map((n,i)=><label key={i}><span className="sr-only">Fila {Math.floor(i/4)+1}, columna {i%4+1}</span><input aria-label={`Fila ${Math.floor(i/4)+1}, columna ${i%4+1}`} readOnly={d[i]>0} value={n||""} inputMode="numeric" maxLength={1} onChange={e=>{const value=e.target.value;if(/^[1-4]?$/.test(value))change(i,Number(value));}} /></label>)}</div>;
    if (k === "safe" || k === "rotate" || k === "pipes") return <div className={`game-grid ${k==="safe"?"grid-three":k==="rotate"?"grid-four":"grid-two"}`}>{state.map((n,i)=><button type="button" key={i} aria-label={k==="safe"?`Dígito ${i+1}: ${n}`:`Girar pieza ${i+1}, posición ${n}`} onClick={()=>change(i,(n+1)%(k==="safe"?10:4))}>{k==="safe"?n:k==="rotate"?<span style={{display:"inline-block",transform:`rotate(${n*90}deg)`}}>↑</span>:<svg width="72" height="72" viewBox="0 0 32 32" aria-hidden="true" style={{transform:`rotate(${n*90}deg)`}}><path d="M16 0V16H32" fill="none" stroke="currentColor" strokeWidth="4" /></svg>}</button>)}</div>;
    if (k === "dots" || k === "stars") return <><div className="game-sky">{k==="dots"&&<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={state.map(n=>`${d[n*2]},${d[n*2+1]}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="1" /></svg>}{Array.from({length:6},(_,i)=><button type="button" key={i} aria-label={k==="dots"?`Punto ${i+1}`:`Estrella ${i+1}`} aria-pressed={state.includes(i)} disabled={state.includes(i)} style={{left:`${d[i*2]}%`,top:`${d[i*2+1]}%`}} onClick={()=>choose(i)}>{k==="dots"?i+1:state.includes(i)?"★":"☆"}</button>)}</div><p>{state.length} de 6 {k==="dots"?"puntos unidos":"luces encendidas"}</p></>;
    if (k === "sort") return <div className="sort-list">{spec.labels.map((label,i)=><fieldset key={label}><legend>{label}</legend>{["Cuerdas","Percusión"].map((name,n)=><button type="button" key={name} aria-pressed={state[i]===n} onClick={()=>change(i,n)}>{name}</button>)}</fieldset>)}</div>;
    if (k === "binary") return <><p className="game-target">Objetivo: <strong>{d[4]}</strong></p><div className="game-grid grid-four">{state.map((n,i)=><button type="button" key={i} aria-pressed={!!n} onClick={()=>change(i,1-n)}>{d[i]}<small>{n?"ON":"OFF"}</small></button>)}</div><p>Suma actual: {state.reduce((s,n,i)=>s+n*d[i],0)}</p></>;
    if (k === "domino") return <><p className="game-readout">Empieza en 1 · {state.map(n=>`${d[n*2]}|${d[n*2+1]}`).join(" · ")}</p><div className="game-grid grid-two">{[0,1,2,3].map(i=><button type="button" key={i} disabled={state.includes(i)} onClick={()=>choose(i)}>{d[i*2]} | {d[i*2+1]}</button>)}</div></>;
    if (k === "mixer") return <div className="mixer-list">{["Voz","Guitarra","Batería"].map((name,i)=><label key={name}>{name} · objetivo {d[i]}<input type="range" min={0} max={10} step={1} value={state[i]} onChange={e=>change(i,+e.target.value)} /><output>{state[i]}</output></label>)}</div>;
    return null;
  };
  return <section className="daily-challenge" aria-label={`Reto del día ${spec.day}`}>
    <div className="challenge-topline"><span>{k==="riddle"?"ACERTIJO":"JUEGO DEL DÍA"}</span><span>Sin prisa. Sin vidas.</span></div>
    <h3>{spec.title}</h3><p className="challenge-instruction">{spec.instruction}</p>
    {stage()}
    <div className="challenge-tools"><button type="button" onClick={()=>setHint(h=>!h)} aria-expanded={hint}>Una pista</button><button type="button" onClick={reset}>Empezar de nuevo</button></div>
    {hint&&<p className="challenge-hint">{spec.hint}</p>}
    {status&&<p className="challenge-error" role="alert">{status}</p>}
    <button type="button" className="challenge-submit" disabled={busy} onClick={()=>submit(k==="riddle"?answer:k==="slider"?moves:state)}>{busy?"Guardando el reto…":"Comprobar y abrir regalo"}</button>
    {admin&&<button type="button" className="game-secondary admin-bypass" onClick={onBypass}>Ver regalo sin jugar · administrador</button>}
  </section>;
}
