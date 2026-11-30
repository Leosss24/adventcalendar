"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Pause, Volume2 } from "lucide-react";
import { mountNeonRoom } from "@/lib/neon-room";

export function NhoaNeon({ quiet, host, controlsHost, onReady, ambientReady = false }: { quiet: boolean; host: HTMLElement | null; controlsHost: HTMLElement | null; onReady?: () => void; ambientReady?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const room = useRef<ReturnType<typeof mountNeonRoom> | null>(null);
  useEffect(() => {
    if (!root.current || !host || !controlsHost) return;
    const controller = mountNeonRoom(host);
    room.current = controller;
    const frame = requestAnimationFrame(() => onReady?.());
    return () => { cancelAnimationFrame(frame); controller.dispose(); room.current = null; };
  }, [host, controlsHost, onReady]);
  useEffect(() => { room.current?.setQuiet(quiet); }, [quiet, host, controlsHost]);
  useEffect(() => { if (ambientReady) room.current?.startAudio(); }, [ambientReady, host, controlsHost]);
  return <><div ref={root} className="nhoa-neon">
    {host && createPortal(<div className="nhoa-neon-background"><div className="nn-scene" role="img" aria-label="Fondo de neón lila y menta, con disco a la izquierda y reflejos">
      <canvas aria-hidden="true" />
    </div></div>, host)}
    {controlsHost && createPortal(<div className="nhoa-neon nhoa-neon-controls"><div className="neon-controls" aria-label="Ambiente del calendario">
      <button type="button" data-audio aria-pressed="false"><Volume2 aria-hidden="true" /><span>Activar ambiente</span></button>
      <button type="button" data-motion aria-pressed="true"><Pause aria-hidden="true" /><span>Pausar efectos</span></button>
      <label className="nn-volume" hidden>Volumen<input type="range" aria-label="Volumen del ambiente" min="0" max="20" step="1" defaultValue="20" /></label>
    </div>
    <p className="nn-status" role="status" aria-live="polite">Sonido ambiente apagado.</p></div>, controlsHost)}
  </div></>;
}
