"use client";
import { useState } from "react";
import { Calendar } from "../advent-app";
import { blankDoor } from "@/lib/calendar-content";
import { nhoaSongs } from "@/lib/nhoa-songs";
import { challengeFor, availableDay } from "@/lib/challenges";
import type { Door } from "../advent-app";
import "./photo-trial.css";

export function NhoaDesignPreview() {
  const [open, setOpen] = useState<Door | null>(null);
  const [username,setUsername]=useState("nhoa");
  const [photos,setPhotos]=useState(true);
  const days: Door[]=nhoaSongs.map(song=>({...blankDoor(song.day),...song,available:song.day<=availableDay(),challenge:challengeFor(song.day,username)}));
  return (
    <div><div className="photo-trial-toolbar"><label className="design-picker">Persona de prueba<select value={username} onChange={e=>{setUsername(e.target.value);setOpen(null);}}>{["nhoa"].map(name=><option key={name}>{name}</option>)}</select></label>{username==="nhoa"&&<button type="button" className="photo-trial-toggle" aria-pressed={photos} onClick={()=>setPhotos(value=>!value)}>{photos ? "Fotos en blanco y negro" : "Tarjetas originales"}</button>}</div>
    <Calendar
      key={username}
      user={{ id: 0, username, displayName: username, role: "admin" }}
      doors={days}
      open={open}
      setOpen={setOpen}
      logout={() => {
        window.location.href = "/";
      }}
      adminView
      cardPhotos={photos}
    />
    </div>
  );
}
