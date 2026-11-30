"use client";
import { useId, useState, type ReactNode } from "react";
import "./listening-room.css";

export function ListeningRoom({ children }: { children: ReactNode }) {
  const [moods, setMoods] = useState<string[]>([]);
  const mixerTitle = useId();
  return <section className={`listening-room ${moods.map(mood => `mood-${mood}`).join(" ")}`} aria-label="Tu rincón para escuchar">
    <div className="room-lights" aria-hidden="true" />
    <div className="room-content">{children}</div>
    <div className="room-mixer" role="group" aria-labelledby={mixerTitle}>
      <h3 id={mixerTitle} className="room-mixer-title">Ponlo a tu gusto</h3>
      <p>Combina los ambientes mientras escuchas. O déjalo tal como está.</p>
      <div className="room-buttons">{[["night", "Más noche", "☾"], ["neon", "Más neón", "✧"], ["christmas", "Más Navidad", "❄"]].map(([id, label, icon]) => <button key={id} type="button" aria-pressed={moods.includes(id)} onClick={() => setMoods(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])}><span aria-hidden="true">{icon}</span>{label}</button>)}</div>
      <button className="room-reset" type="button" disabled={!moods.length} onClick={() => setMoods([])}>Volver al ambiente original</button>
    </div>
  </section>;
}
