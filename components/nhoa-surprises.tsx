"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Headphones,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Star,
} from "lucide-react";
import type { NhoaExperience, RevealItem } from "@/lib/nhoa-types";

type Kind = NhoaExperience["kind"];
type Spec<K extends Kind> = Extract<NhoaExperience, { kind: K }>;
function Again({
  onClick,
  label = "Otra vez",
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <button type="button" className="nhoa-button quiet" onClick={onClick}>
      <RotateCcw size={14} />
      {label}
    </button>
  );
}
function Result({ title, text }: { title: string; text?: string }) {
  return (
    <div className="nhoa-result" role="status">
      <Sparkles size={18} />
      <div>
        <strong>{title}</strong>
        {text && <p>{text}</p>}
      </div>
    </div>
  );
}

function Music({ label, tracks }: Spec<"music">) {
  const [selected, setSelected] = useState<number | null>(null);
  const track = selected === null ? null : tracks[selected];
  return (
    <div className="nhoa-mixtape">
      <div className="cassette" aria-hidden="true">
        <div className="cassette-label">
          <span>NHOA / MIXTAPE</span>
          <b>{label}</b>
        </div>
        <div className="cassette-window">
          <i />
          <span />
          <i />
        </div>
        <small>NO REBOBINAR LA DIGNIDAD</small>
      </div>
      <p className="interaction-hint">
        {tracks.some((t) => t.youtubeId)
          ? "Elige una canción para cargar el reproductor. Sin reproducción automática."
          : "Cinta reservada. Las canciones aparecerán aquí cuando esté cerrada la selección."}
      </p>
      <div className="track-list">
        {tracks.map((t, i) => (
          <button
            type="button"
            key={`${i}-${t.title}`}
            disabled={!t.youtubeId}
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
          >
            <span className="track-index">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span>
              <b>{t.title}</b>
              <small>{t.artist}</small>
            </span>
            {!t.youtubeId ? <span className="track-pending">PENDIENTE</span> : selected === i ? <Headphones size={17} /> : <Play size={17} />}
          </button>
        ))}
      </div>
      {track?.youtubeId && (
        <div className="selected-track">
          <p role="status">{track.note}</p>
          <div className="nhoa-player">
            <iframe
              key={track.youtubeId}
              src={`https://www.youtube-nocookie.com/embed/${track.youtubeId}`}
              title={`${track.artist} · ${track.title}`}
              allow="encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
          <a
            className="nhoa-button quiet"
            href={`https://www.youtube.com/watch?v=${track.youtubeId}`}
            target="_blank"
            rel="noreferrer"
          >
            Abrir en YouTube <ArrowRight size={14} />
          </a>
        </div>
      )}
    </div>
  );
}

function Files({ label, items, verdict }: Spec<"files">) {
  const [opened, setOpened] = useState<number[]>([]);
  return (
    <div className="nhoa-files">
      <div className="file-heading">
        <span>{label}</span>
        <small>
          {opened.length}/{items.length} ABIERTOS
        </small>
      </div>
      {items.map((item: RevealItem, i) => (
        <div
          className={`file-sheet ${opened.includes(i) ? "is-revealed" : ""}`}
          key={item.label}
        >
          <button
            type="button"
            onClick={() =>
              setOpened((v) =>
                v.includes(i) ? v.filter((n) => n !== i) : [...v, i],
              )
            }
            aria-expanded={opened.includes(i)}
          >
            <span className="file-symbol" aria-hidden="true">
              {item.symbol}
            </span>
            <span>
              <small>ARCHIVO {String(i + 1).padStart(2, "0")}</small>
              <b>{item.label}</b>
            </span>
            <span aria-hidden="true">{opened.includes(i) ? "−" : "+"}</span>
          </button>
          {opened.includes(i) && <p>{item.text}</p>}
        </div>
      ))}
      {verdict && opened.length === items.length && (
        <Result title="El tribunal ha hablado" text={verdict} />
      )}
    </div>
  );
}

function downloadCertificate(heading: string, lines: string[], footer: string) {
  const escape = (s: string) =>
    s.replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&apos;",
        })[c]!,
    );
  // SVG is entirely generated locally; no remote image or external upload.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#08090c"/><rect x="35" y="35" width="1130" height="730" rx="8" stroke="#AAA6F5" fill="none"/><text x="600" y="140" text-anchor="middle" fill="#AEF2E2" font-family="monospace" font-size="20">MINISTERIO DEL SOFÁ · CERTIFICADO NHOA</text><text x="600" y="260" text-anchor="middle" fill="#AAA6F5" font-family="Georgia, serif" font-size="58">${escape(heading)}</text>${lines.map((l, i) => `<text x="600" y="${365 + 64 * i}" text-anchor="middle" fill="#D8E5F2" font-family="Georgia, serif" font-size="30">${escape(l)}</text>`).join("")}<text x="600" y="630" text-anchor="middle" fill="#AEF2E2" font-family="monospace" font-size="14">${escape(footer)}</text><text x="600" y="700" text-anchor="middle" fill="#AAA6F5" font-family="monospace" font-size="18">SELLO NO OFICIAL · CERO OBLIGACIONES</text></svg>`;
  const url = URL.createObjectURL(
    new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "nhoa-licencia-para-descansar.svg";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Certificate({ label, heading, lines, footer }: Spec<"certificate">) {
  return (
    <div className="nhoa-certificate">
      <Moon className="certificate-moon" size={34} />
      <p className="micro-label">{label}</p>
      <h3>{heading}</h3>
      <div>
        {lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
      <span className="certificate-seal">
        APROBADO
        <br />
        POR EL SOFÁ
      </span>
      <small>{footer}</small>
      <button
        type="button"
        className="nhoa-button"
        onClick={() => downloadCertificate(heading, lines, footer)}
      >
        <Download size={16} /> Guardar mi licencia
      </button>
    </div>
  );
}
function Quiz({ questions, results, retryLabel }: Spec<"quiz">) {
  const [answers, setAnswers] = useState<number[]>([]);
  const question = questions[answers.length];
  const score = answers.reduce((a, b) => a + b, 0);
  const result =
    results[Math.min(results.length - 1, Math.floor(score / questions.length))];
  return (
    <div className="nhoa-quiz">
      <div
        className="quiz-progress"
        aria-label={`${answers.length} de ${questions.length} preguntas respondidas`}
      >
        {questions.map((_, i) => (
          <i key={i} className={i < answers.length ? "filled" : ""} />
        ))}
      </div>
      {question ? (
        <>
          <p className="micro-label">
            PREGUNTA {answers.length + 1} / {questions.length}
          </p>
          <h3>{question.text}</h3>
          <div className="choice-list">
            {question.answers.map((a, i) => (
              <button
                type="button"
                key={a}
                onClick={() => setAnswers([...answers, i])}
              >
                <span>{String.fromCharCode(65 + i)}</span>
                {a}
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <Result title={result.title} text={result.text} />
          <Again onClick={() => setAnswers([])} label={retryLabel ?? "Recalibrar mi borde"} />
        </>
      )}
    </div>
  );
}
function Generator({ label, button, entries }: Spec<"generator">) {
  const [index, setIndex] = useState(-1);
  const next = () =>
    setIndex((old) => {
      const offset =
        1 + Math.floor(Math.random() * Math.max(1, entries.length - 1));
      return (Math.max(0, old) + offset) % entries.length;
    });
  return (
    <div className="nhoa-generator">
      <span className="micro-label">{label}</span>
      <div className="excuse-slip" role="status">
        <span aria-hidden="true">“</span>
        <p>
          {index < 0
            ? "Tu vida social está a punto de recibir asistencia técnica."
            : entries[index]}
        </p>
        <small>
          {index < 0
            ? "Expediente pendiente"
            : `Excusa ${String(index + 1).padStart(2, "0")} · Servicio sin garantía`}
        </small>
      </div>
      <button type="button" className="nhoa-button" onClick={next}>
        <Sparkles size={16} />
        {index < 0 ? "Solicitar una excusa" : button}
      </button>
    </div>
  );
}
const shuffle = (symbols: string[]) => {
  const deck = symbols.flatMap((s, pair) => [
    { symbol: s, pair },
    { symbol: s, pair },
  ]);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};
function Memory({ symbols }: Spec<"memory">) {
  // Shuffle on mount to keep the server and first client render identical.
  const [deck, setDeck] = useState(() =>
    symbols.flatMap((symbol, pair) => [
      { symbol, pair },
      { symbol, pair },
    ]),
  );
  const [turned, setTurned] = useState<number[]>([]),
    [matched, setMatched] = useState<number[]>([]),
    [moves, setMoves] = useState(0);
  const pending = useRef(false);
  useEffect(() => {
    setDeck(shuffle(symbols));
  }, [symbols]);
  useEffect(() => {
    if (turned.length !== 2) return;
    const [a, b] = turned;
    const timer = window.setTimeout(
      () => {
        if (deck[a].pair === deck[b].pair)
          setMatched((m) => [...m, deck[a].pair]);
        setTurned([]);
        pending.current = false;
      },
      deck[a].pair === deck[b].pair ? 350 : 900,
    );
    return () => clearTimeout(timer);
  }, [turned, deck]);
  const turn = (i: number) => {
    if (pending.current || turned.includes(i) || matched.includes(deck[i].pair))
      return;
    if (turned.length === 1) {
      pending.current = true;
      setMoves((m) => m + 1);
    }
    setTurned([...turned, i]);
  };
  const reset = () => {
    setDeck(shuffle(symbols));
    setTurned([]);
    setMatched([]);
    setMoves(0);
    pending.current = false;
  };
  return (
    <div className="nhoa-memory">
      <div className="file-heading">
        <span>
          {matched.length}/{symbols.length} parejas
        </span>
        <small>{moves} INTENTOS · SIN PRISA</small>
      </div>
      <div className="memory-grid">
        {deck.map((card, i) => {
          const shown = turned.includes(i) || matched.includes(card.pair);
          return (
            <button
              type="button"
              key={i}
              aria-label={
                shown
                  ? `${card.symbol}, tarjeta ${i + 1}${matched.includes(card.pair) ? ", pareja encontrada" : ""}`
                  : `Descubrir tarjeta ${i + 1}`
              }
              aria-pressed={shown}
              className={`${shown ? "face-up" : ""} ${matched.includes(card.pair) ? "matched" : ""}`}
              onClick={() => turn(i)}
            >
              <span aria-hidden="true">{shown ? card.symbol : "?"}</span>
            </button>
          );
        })}
      </div>
      {matched.length === symbols.length && (
        <Result
          title="Todos los perros localizados."
          text={`Y las demás parejas también. ${moves} intentos y ni una conferencia sobre rendimiento. Un éxito.`}
        />
      )}
      <Again onClick={reset} label="Mezclar de nuevo" />
    </div>
  );
}
function Adventure({ nodes, label }: Spec<"adventure">) {
  const [step, setStep] = useState(0);
  const node = nodes[step];
  return (
    <div className="nhoa-adventure">
      <Moon size={36} />
      <p className="micro-label">{label ?? "AVENTURA DE RADIO LIMITADO"}</p>
      <p className="adventure-story" role="status">
        {node.text}
      </p>
      <div className="choice-list">
        {node.choices.map((c) => (
          <button type="button" key={c.label} onClick={() => setStep(c.next)}>
            {c.label}
            <ArrowRight size={16} />
          </button>
        ))}
      </div>
      {!node.choices.length && (
        <Again onClick={() => setStep(0)} label="Probar otra decisión" />
      )}
    </div>
  );
}
function Receipt({ label, rows, total, footer }: Spec<"receipt">) {
  return (
    <div className="nhoa-receipt">
      <div className="receipt-brand">
        NO HAY
        <br />
        ESPACIO.
      </div>
      <p>{label}</p>
      <span className="receipt-rule" />
      {rows.map((r) => (
        <div className="receipt-row" key={r.label}>
          <span>{r.label}</span>
          <b>{r.value}</b>
        </div>
      ))}
      <span className="receipt-rule" />
      <strong>{total}</strong>
      <p>{footer}</p>
      <div className="barcode" aria-hidden="true" />
      <small>0012 / NHOA / GRACIAS, SUPONGO</small>
    </div>
  );
}
function Translator({ entries }: Spec<"translator">) {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div className="nhoa-translator">
      <div className="scoreboard" aria-hidden="true">
        <span>FÚTBOL</span>
        <b>0 : 1</b>
        <span>TU PACIENCIA</span>
      </div>
      <div className="choice-list">
        {entries.map((e, i) => (
          <button
            type="button"
            key={e.input}
            onClick={() => setSelected(i)}
            aria-pressed={selected === i}
          >
            {e.input}
            <ArrowRight size={16} />
          </button>
        ))}
      </div>
      {selected !== null && (
        <Result
          title="Interpretación simultánea"
          text={entries[selected].output}
        />
      )}
      <p className="interaction-hint">
        Traducciones de broma. No atribuibles a ningún entrenador.
      </p>
    </div>
  );
}
function Bingo({ squares }: Spec<"bingo">) {
  const [selected, setSelected] = useState<number[]>([]);
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  const won = lines.some((l) => l.every((n) => selected.includes(n)));
  return (
    <div className="nhoa-bingo">
      <div className="bingo-word" aria-hidden="true">
        B I N G O
      </div>
      <div className="bingo-grid">
        {squares.map((s, i) => (
          <button
            type="button"
            key={s}
            aria-pressed={selected.includes(i)}
            onClick={() =>
              setSelected((v) =>
                v.includes(i) ? v.filter((n) => n !== i) : [...v, i],
              )
            }
          >
            {selected.includes(i) && <Check size={15} aria-hidden="true" />}
            <span>{s}</span>
          </button>
        ))}
      </div>
      {won && (
        <Result
          title={
            selected.length === 9
              ? "Pleno. Mereces una manta honorífica."
              : "Línea. Te has representado bastante bien."
          }
          text="Premio: puedes decir «te lo dije» sin aportar más pruebas."
        />
      )}
      <Again onClick={() => setSelected([])} label="Limpiar el cartón" />
    </div>
  );
}
function Puzzle({ letters, clue, answer, reveal }: Spec<"puzzle">) {
  const [value, setValue] = useState(""),
    [state, setState] = useState<"idle" | "wrong" | "right">("idle");
  const [hint, setHint] = useState(false);
  return (
    <div className="nhoa-puzzle">
      <div className="letter-tiles" aria-label={`Letras: ${letters}`}>
        {letters.split(" ").map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>
      <p>{clue}</p>
      {state === "right" ? (
        <Result title="Misterio resuelto" text={reveal} />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setState(
              value.trim().toLocaleUpperCase("es") === answer
                ? "right"
                : "wrong",
            );
          }}
        >
          <label htmlFor="nhoa-puzzle-answer" className="micro-label">
            La palabra secreta
          </label>
          <div className="puzzle-input">
            <input
              id="nhoa-puzzle-answer"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setState("idle");
              }}
              maxLength={20}
              autoComplete="off"
              aria-invalid={state === "wrong"}
            />
            <button type="submit" className="nhoa-button">
              Probar <ArrowRight size={14} />
            </button>
          </div>
          {state === "wrong" && (
            <p role="status">
              Esa no. Piensa en un plan que exige muy poco movimiento.
            </p>
          )}
          <button
            type="button"
            className="nhoa-button quiet"
            onClick={() => setHint(true)}
          >
            Una pista más
          </button>
          {hint && (
            <p role="status">
              Empieza por S. Termina antes de que te enteres si te duermes de
              verdad.
            </p>
          )}
        </form>
      )}
    </div>
  );
}
function Book({ chapters }: Spec<"book">) {
  const [page, setPage] = useState(0);
  return (
    <div className="nhoa-book">
      <div className="book-spine" aria-hidden="true" />
      <div className="book-page">
        <p className="micro-label">NO HAY ESPACIO · EDICIÓN DIGITAL</p>
        <h3>{chapters[page].title}</h3>
        <p className="book-story" role="status">
          {chapters[page].text}
        </p>
        <nav aria-label="Capítulos">
          <button
            type="button"
            className="nhoa-button quiet"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            aria-label="Capítulo anterior"
          >
            <ArrowLeft size={16} />
          </button>
          <span>
            {page + 1} / {chapters.length}
          </span>
          <button
            type="button"
            className="nhoa-button quiet"
            disabled={page === chapters.length - 1}
            onClick={() => setPage(page + 1)}
            aria-label="Capítulo siguiente"
          >
            <ArrowRight size={16} />
          </button>
        </nav>
      </div>
    </div>
  );
}
function Stars({ messages, final }: Spec<"stars">) {
  const [lit, setLit] = useState<number[]>([]),
    [last, setLast] = useState<number | null>(null);
  const positions = [
    [15, 24],
    [45, 18],
    [77, 30],
    [28, 67],
    [58, 50],
    [82, 76],
  ];
  return (
    <div className="nhoa-stars">
      <div className="star-field">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline
            points="15,24 45,18 77,30 58,50 82,76 28,67 15,24"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.3"
            strokeDasharray="1 2"
          />
        </svg>
        {messages.map((_, i) => (
          <button
            type="button"
            key={i}
            style={{ left: `${positions[i][0]}%`, top: `${positions[i][1]}%` }}
            className={lit.includes(i) ? "lit" : ""}
            aria-label={`Encender estrella ${i + 1}`}
            aria-pressed={lit.includes(i)}
            onClick={() => {
              setLit((l) => (l.includes(i) ? l : [...l, i]));
              setLast(i);
            }}
          >
            <Star size={23} fill={lit.includes(i) ? "currentColor" : "none"} />
          </button>
        ))}
      </div>
      <p className="star-message" role="status">
        {lit.length === messages.length
          ? final
          : last !== null
            ? messages[last]
            : "Un cielo pequeño. Empieza por cualquier estrella."}
      </p>
      <small>
        {lit.length} / {messages.length} LUCES ENCENDIDAS
      </small>
    </div>
  );
}
function Ticket({ heading, rows, footer, admission }: Spec<"ticket">) {
  const [admitted, setAdmitted] = useState(false);
  return (
    <div className="nhoa-ticket">
      <div className="ticket-main">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="16" cy="16" r="13" />
          <path d="M3 16h26M16 3v26M7 6c10 5 10 15 0 20M25 6c-10 5-10 15 0 20" />
        </svg>
        <p className="micro-label">ABONO SENTIMENTAL · CERO EXÁMENES</p>
        <h3>{heading}</h3>
        <dl>
          {rows.map((r) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          className="nhoa-button"
          onClick={() => setAdmitted(true)}
          disabled={admitted}
        >
          {admitted ? <Check size={16} /> : <Play size={16} />}
          {admitted ? "Abono validado" : "Validar abono"}
        </button>
        {admitted && (
          <div className="ticket-links" role="status">
            <p>{admission ?? "Tu asiento imaginario te espera. Sin obligaciones."}</p>
          </div>
        )}
      </div>
      <div className="ticket-stub">
        <span>NHOA</span>
        <div className="barcode" aria-hidden="true" />
        <small>021 / VIP</small>
      </div>
      <p className="ticket-footer">{footer}</p>
    </div>
  );
}
function FinalCollection({ tracks, collection, spotifyUrl }: NonNullable<Spec<"letter">["finale"]>) {
  // Only accept an actual Spotify playlist link; no placeholder anchors.
  const spotify = spotifyUrl && /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?playlist\/[A-Za-z0-9]+(?:\?.*)?$/.test(spotifyUrl)
    ? spotifyUrl : null;
  return (
    <section className="nhoa-final-collection" aria-label="Banda sonora del calendario">
      <p className="micro-label">EL ÚLTIMO LADO DE LA CINTA</p>
      <h3>Dos canciones más. Y todo lo demás.</h3>
      <p className="interaction-hint">Para terminar, dos temas nuevos. Después te llevas la lista completa: nada de buscar entre veinticuatro puertas.</p>
      <Music kind="music" label="Mixtape final · Las dos últimas" tracks={tracks} />
      <div className="nhoa-catalogue">
        <h3>Tu banda sonora, puerta a puerta</h3>
        <ol>
          {collection.map(({ day, track }, i) => (
            <li key={`${day}-${i}`}>
              <span className="catalogue-day">DÍA {String(day).padStart(2, "0")}</span>
              <div><b>{track.title}</b><small>{track.artist}</small></div>
              {track.youtubeId ? <a href={`https://www.youtube.com/watch?v=${track.youtubeId}`} target="_blank" rel="noreferrer" aria-label={`Escuchar ${track.title} en YouTube`}><Play size={16} /></a> : <span className="catalogue-pending">Por elegir</span>}
            </li>
          ))}
        </ol>
      </div>
      <div className="spotify-gift">
        <Headphones size={24} aria-hidden="true" />
        <div><h3>Una lista solo para ti</h3><p>{spotify ? "Todas las canciones, juntas en Spotify. Para cuando te apetezca volver." : "La lista personalizada está en preparación. Aquí aparecerá su enlace cuando esté lista."}</p></div>
        {spotify && <a className="nhoa-button" href={spotify} target="_blank" rel="noreferrer">Abrir tu lista en Spotify <ArrowRight size={15} /></a>}
      </div>
    </section>
  );
}
function Letter({ label, paragraphs, closing, finale }: Spec<"letter">) {
  const [opened, setOpened] = useState(false);
  return (
    <div className="nhoa-letter">
      {!opened ? (
        <button
          type="button"
          className="letter-envelope"
          onClick={() => setOpened(true)}
          aria-expanded={false}
        >
          <span className="envelope-fold" aria-hidden="true" />
          <span className="envelope-seal" aria-hidden="true">
            {finale ? "N" : "🐾"}
          </span>
          <b>{label}</b>
          <small>
            Abrir la nota <ArrowRight size={15} />
          </small>
        </button>
      ) : (
        <article className="letter-paper">
          <p className="micro-label">{label}</p>
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="letter-closing">{closing}</p>
          {finale && <span className="letter-signature">24 / 24</span>}
        </article>
      )}
      {opened && finale && <FinalCollection {...finale} />}
    </div>
  );
}

export function NhoaSurprise({ experience }: { experience: NhoaExperience }) {
  switch (experience.kind) {
    case "music":
      return <Music {...experience} />;
    case "files":
      return <Files {...experience} />;
    case "certificate":
      return <Certificate {...experience} />;
    case "quiz":
      return <Quiz {...experience} />;
    case "generator":
      return <Generator {...experience} />;
    case "memory":
      return <Memory {...experience} />;
    case "adventure":
      return <Adventure {...experience} />;
    case "receipt":
      return <Receipt {...experience} />;
    case "translator":
      return <Translator {...experience} />;
    case "bingo":
      return <Bingo {...experience} />;
    case "puzzle":
      return <Puzzle {...experience} />;
    case "book":
      return <Book {...experience} />;
    case "stars":
      return <Stars {...experience} />;
    case "ticket":
      return <Ticket {...experience} />;
    case "letter":
      return <Letter {...experience} />;
  }
}
