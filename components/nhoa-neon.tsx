"use client";
import { useEffect, useRef } from "react";
import { Pause, Volume2 } from "lucide-react";
import { mountNeonRoom } from "@/lib/neon-room";

export function NhoaNeon({ quiet }: { quiet: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const room = useRef<ReturnType<typeof mountNeonRoom> | null>(null);
  useEffect(() => {
    if (!root.current) return;
    const controller = mountNeonRoom(root.current);
    room.current = controller;
    return () => { controller.dispose(); room.current = null; };
  }, []);
  useEffect(() => { room.current?.setQuiet(quiet); }, [quiet]);
  return <div ref={root} className="nhoa-neon">
    <div className="nn-scene" role="img" aria-label="Disco de neón lila y menta con reflejos sobre el suelo">
      <canvas aria-hidden="true" />
    </div>
    <div className="neon-controls" aria-label="Ambiente del calendario">
      <button type="button" data-audio aria-pressed="false"><Volume2 aria-hidden="true" /><span>Activar ambiente</span></button>
      <button type="button" data-motion aria-pressed="true"><Pause aria-hidden="true" /><span>Pausar efectos</span></button>
      <label className="nn-volume" hidden>Volumen<input type="range" aria-label="Volumen del ambiente" min="0" max="20" step="1" defaultValue="7" /></label>
    </div>
    <p className="nn-status" role="status" aria-live="polite">Sonido ambiente apagado.</p>
  </div>;
}
