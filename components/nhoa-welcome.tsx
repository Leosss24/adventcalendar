"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Disc3 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import "./nhoa-welcome.css";

export function NhoaWelcome({ ready, preview = false }: { ready: boolean; preview?: boolean }) {
  const [open, setOpen] = useState(false);
  const checked = useRef(false);
  const key = `nhoa-welcome-2026-v1${preview ? "-preview" : ""}`;
  useEffect(() => {
    if (!ready || checked.current) return;
    checked.current = true;
    try { if (localStorage.getItem(key) === "read") return; } catch { /* Welcome remains usable without storage. */ }
    setOpen(true);
  }, [ready, key]);
  const changeOpen = (value: boolean) => {
    setOpen(value);
    if (!value) {
      try { localStorage.setItem(key, "read"); } catch { /* No storage permission is needed to close. */ }
    }
  };
  return <Dialog open={open} onOpenChange={changeOpen}>
    <DialogTrigger asChild><button className="nhoa-welcome-trigger" type="button"><BookOpen aria-hidden="true" />Una nota antes de darle al play</button></DialogTrigger>
    <DialogContent viewportCentered className="nhoa-welcome-dialog">
      <DialogHeader>
        <div className="nhoa-welcome-icon" aria-hidden="true"><Disc3 /></div>
        <p className="nhoa-welcome-kicker">Para Nhoa y Freddie</p>
        <DialogTitle>No hay espacio en las estanterías</DialogTitle>
        <DialogDescription>Un calendario que ocupa poco y suena bastante.</DialogDescription>
      </DialogHeader>
      <div className="nhoa-welcome-letter">
        <p>Nhoa, Freddie,</p>
        <p>Como veis, nos quedó claro: nada de llenar vuestra habitación con más muñequitos. Así que este año el calendario de adviento no necesita sitio en las estanterías.</p>
        <p>Durante todo diciembre y hasta el día de Navidad, cada día encontraréis una canción que nos acompaña o que ha sido importante en algún momento. Hay riffs rockeros, voces rasgadas y algún que otro gritito xd</p>
        <p>También hemos elegido una frase de cada canción: a veces por lo que significa; otras, simplemente por las emociones que despierta ese momento. No hace falta escucharlo todo de golpe, y podemos saltarnos los días, no tenemos normas, salvo que cada día del calendario se desbloquea a las 00:00. Entrad cuando os apetezca, cambiad el ambiente y disfrutad de la música a vuestra manera.</p>
        <p className="nhoa-welcome-signature">Leo, Coco y Nala</p>
      </div>
      <button className="nhoa-welcome-enter" type="button" onClick={() => changeOpen(false)}>Vamos a escuchar</button>
      <p className="nhoa-welcome-reminder">Esta nota se queda junto al calendario, por si quieres volver a leerla.</p>
    </DialogContent>
  </Dialog>;
}
