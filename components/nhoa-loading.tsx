"use client";
import { useEffect, useState } from "react";
import "./nhoa-loading.css";

const message = "Haciendo espacio en las estanterías";

export function NhoaLoading({ ready, onComplete }: { ready: boolean; onComplete: () => void }) {
  const [visible, setVisible] = useState(0);
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const started = performance.now();
    const timer = setInterval(() => {
      const elapsed = performance.now() - started;
      setProgress(Math.min(94, Math.floor(elapsed / 5000 * 90)));
    }, 80);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const leave = setTimeout(() => setLeaving(true), 350);
    const done = setTimeout(onComplete, 1350);
    return () => { clearTimeout(leave); clearTimeout(done); };
  }, [ready, onComplete]);
  useEffect(() => {
    let disposed = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = async () => {
      await document.fonts.load('500 48px "Dancing Script"').catch(() => {});
      if (disposed) return;
      const started = performance.now();
      timer = setInterval(() => {
        const count = Math.min(message.length, Math.floor((performance.now() - started) / 75));
        setVisible(count);
        if (count === message.length) clearInterval(timer);
      }, 40);
    };
    start();
    return () => { disposed = true; clearInterval(timer); };
  }, []);
  const percent = ready ? 100 : progress;
  return <div className={`nhoa-loading ${leaving ? "is-leaving" : ""}`}>
    <div className="nhoa-loading-content">
    <div role="status" aria-live="polite">
    <span className="sr-only">Haciendo espacio en las estanterías. Cargando tu calendario.</span>
    </div>
    <div className="nhoa-loading-glow" aria-hidden="true" />
    <p className="nhoa-loading-title" aria-hidden="true">
      {["Haciendo espacio", "en las estanterías"].map((line, index) => <span className="nhoa-loading-line" key={line}>
        <span className="nhoa-loading-reserve">{line}</span>
        <span className="nhoa-loading-writing">{line.slice(0, Math.max(0, visible - (index ? 16 : 0)))}</span>
        <span className="nhoa-loading-reduced">{line}</span>
      </span>)}
    </p>
    <div className="nhoa-loading-progress">
      <div className="nhoa-loading-progress-label"><span>{ready ? "Todo listo" : "Preparando tu calendario"}</span><span aria-hidden="true">{percent} %</span></div>
      <div className="nhoa-loading-track" role="progressbar" aria-label="Preparación del calendario" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-valuetext={ready ? "Calendario listo" : `${percent} por ciento de la preparación`}><div style={{width:`${percent}%`}} /></div>
    </div>
    </div>
  </div>;
}
