"use client";
import { useState } from "react";
import { Calendar } from "../advent-app";
import { blankDoor } from "@/lib/calendar-content";
import { challengeFor, availableDay } from "@/lib/challenges";
import type { Door } from "../advent-app";

export function NhoaDesignPreview() {
  const [open, setOpen] = useState<Door | null>(null);
  const [username,setUsername]=useState("nhoa");
  const days=Array.from({length:24},(_,i)=>({...blankDoor(i+1),available:i+1<=availableDay(),challenge:challengeFor(i+1,username)}));
  return (
    <><label className="design-picker">Persona de prueba<select value={username} onChange={e=>{setUsername(e.target.value);setOpen(null);}}>{["nhoa","mery","manu","dawid"].map(name=><option key={name}>{name}</option>)}</select></label>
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
    />
    </>
  );
}
