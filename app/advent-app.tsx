"use client";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { NhoaLoading } from "@/components/nhoa-loading";
import { NhoaWelcome } from "@/components/nhoa-welcome";
import { SecretChristmas, SecretGiftEditor } from "@/components/secret-christmas";
import {
  Gift,
  LogOut,
  Sparkles,
  Users,
  CalendarDays,
  Snowflake,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { DailyChallenge } from "@/components/daily-challenge";
import { SpotifyPlayer } from "@/components/spotify-player";
import { ListeningRoom } from "@/components/listening-room";
import { NhoaNeon } from "@/components/nhoa-neon";
import { useNhoaCardPhotos } from "@/components/nhoa-card-photos";
import { dayPhotos } from "@/lib/nhoa-card-photos";
import { profileFor } from "@/lib/calendar-content";
import { splitSongMessage, joinSongMessage } from "@/lib/song-message";
import type { ChallengeSpec, ChallengeProof } from "@/lib/challenges";
import "./daily-challenge.css";
import "./nhoa-neon.css";
type User = {
  id: number;
  username: string;
  displayName: string;
  role: "admin" | "user";
  active?: boolean;
  playlistUrl?: string;
};
export type Door = {
  day: number;
  title: string;
  message: string;
  question?: string;
  accent: string;
  userId?: number;
  mediaType?: "none" | "image" | "youtube" | "spotify" | "link";
  mediaUrl?: string;
  linkUrl?: string;
  updatedAt?: string;
  openedAt?: string;
  lastOpenedAt?: string;
  openCount?: number;
  available?: boolean;
  solvedAt?: string;
  challenge?: ChallengeSpec;
  playlistUrl?: string;
};
const json = async <T = Record<string, unknown>,>(
  url: string,
  options?: RequestInit,
): Promise<T> => {
  const r = await fetch(url, options),
    d = (await r.json()) as T & { error?: string };
  if (!r.ok) throw Error(d.error || "Ha ocurrido un error");
  return d;
};
const safeUrl = (value?: string) => {
  try {
    const u = new URL(value ?? "");
    return ["http:", "https:"].includes(u.protocol) ? u : null;
  } catch {
    return null;
  }
};
function embedUrl(type: Door["mediaType"], value?: string) {
  if (type === "image" && value?.startsWith("/api/media/")) return value;
  const u = safeUrl(value);
  if (!u) return null;
  if (type === "youtube") {
    if (!["youtu.be","www.youtube.com","youtube.com","m.youtube.com","www.youtube-nocookie.com"].includes(u.hostname)) return null;
    const id = u.hostname === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v") ?? u.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }
  return u.href;
}
function InlineText({ text }: { text: string }) {
  const parts = text.split(
    /(\*\*[^*]+\*\*|_[^_]+_|\[[^\]]+\]\(https?:\/\/[^)]+\))/g,
  );
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**"))
          return <strong key={i}>{p.slice(2, -2)}</strong>;
        if (p.startsWith("_") && p.endsWith("_"))
          return <em key={i}>{p.slice(1, -1)}</em>;
        const m = p.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
        return m ? (
          <a key={i} href={m[2]} target="_blank" rel="noreferrer">
            {m[1]}
          </a>
        ) : (
          p
        );
      })}
    </>
  );
}
function FormattedText({ text }: { text: string }) {
  return (
    <div className="formatted-text">
      {text.split("\n").map((line, i) =>
        line.startsWith("### ") ? (
          <h3 key={i}>
            <InlineText text={line.slice(4)} />
          </h3>
        ) : line.startsWith("> ") ? (
          <blockquote key={i}>
            <InlineText text={line.slice(2)} />
          </blockquote>
        ) : line.startsWith("- ") ? (
          <div className="bullet" key={i}>
            • <InlineText text={line.slice(2)} />
          </div>
        ) : /^\d+\. /.test(line) ? (
          <div className="numbered" key={i}>
            <span>{line.match(/^\d+/)?.[0]}.</span>
            <p>
              <InlineText text={line.replace(/^\d+\. /, "")} />
            </p>
          </div>
        ) : line ? (
          <p key={i}>
            <InlineText text={line} />
          </p>
        ) : (
          <br key={i} />
        ),
      )}
    </div>
  );
}
function MediaBlock({ door }: { door: Door }) {
  if (door.mediaType === "spotify") return <SpotifyPlayer value={door.mediaUrl} title={door.title} />;
  const url = embedUrl(door.mediaType, door.mediaUrl);
  if (!url || door.mediaType === "none") return null;
  if (door.mediaType === "image")
    return (
      <img
        className="day-media image"
        src={url}
        alt="Contenido especial del día"
      />
    );
  if (door.mediaType === "youtube")
    return (
      <>
      <div className="day-media ratio">
        <iframe
          src={url}
          title="Vídeo de YouTube"
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
      <a className="day-link" href={door.mediaUrl} target="_blank" rel="noreferrer">Ver en YouTube</a>
      </>
    );
  return (
    <a className="day-link" href={url} target="_blank" rel="noreferrer">
      Abrir enlace
    </a>
  );
}
function GiftQuestion({ door }: { door: Door }) {
  if (!door.question?.trim()) return null;
  return <section className="gift-question" aria-label="Una pregunta para ti"><h3>Una pregunta para ti</h3><p>{door.question}</p></section>;
}
function ContentCard({ door, includeQuestion=true }: { door: Door; includeQuestion?: boolean }) {
  const {quote, story: message} = splitSongMessage(door.message);
  return <div className={`content-card ${door.mediaType === "spotify" ? "has-spotify" : ""}`}>
    {quote && <div className="song-quote"><small>Quédate con esta frase</small><blockquote>«<InlineText text={quote} />»</blockquote></div>}
    <MediaBlock door={door} />
    {message && <section className="song-story" aria-label="Lo que significa para mí"><h3>Lo que significa para mí</h3><FormattedText text={message} /></section>}
    {door.linkUrl && safeUrl(door.linkUrl) && <a className="day-link secondary-link" href={door.linkUrl} target="_blank" rel="noreferrer">Escuchar o ver contenido relacionado</a>}
    {includeQuestion && <GiftQuestion door={door} />}
  </div>;
}
export default function AdventApp() {
  const [user, setUser] = useState<User | null>(null),
    [ready, setReady] = useState(false),
    [doors, setDoors] = useState<Door[]>([]),
    [open, setOpen] = useState<Door | null>(null),
    [error, setError] = useState("");
  const load = async () => {
    try {
      const a = await json<{ user: User | null }>("/api/auth");
      if (a.user) {
        setUser(a.user);
        if (a.user.role === "user")
          setDoors((await json<{ doors: Door[] }>("/api/calendar")).doors);
      }
    } catch {
    } finally {
      setReady(true);
    }
  };
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    if (user?.role !== "user") return;
    let cancelled=false;
    let midnight: ReturnType<typeof setTimeout> | undefined;
    const refresh=async()=>{
      try {
        const result=await json<{doors:Door[];user:User;serverTime:string;nextUnlockAt:string|null}>("/api/calendar");
        if(cancelled)return;
        if(result.user.id!==user.id)setOpen(null);
        setDoors(result.doors);
        setUser(result.user);
        if(midnight)clearTimeout(midnight);
        if(result.nextUnlockAt)midnight=setTimeout(refresh,Math.min(2147483647,Math.max(1000,new Date(result.nextUnlockAt).getTime()-new Date(result.serverTime).getTime()+500)));
      }catch{/* Keep the current calendar; retry on the next tick/focus. */}
    };
    const interval=setInterval(refresh,30000);
    window.addEventListener("focus",refresh);
    refresh();
    return ()=>{cancelled=true;clearInterval(interval);if(midnight)clearTimeout(midnight);window.removeEventListener("focus",refresh);};
  },[user?.id,user?.role]);
  useEffect(() => {
    const c = (document as any).modelContext;
    if (!c?.registerTool) return;
    const x = new AbortController();
    c.registerTool(
      {
        name: "open_advent_day",
        title: "Abrir día",
        description: "Abre visualmente un día disponible del calendario.",
        inputSchema: {
          type: "object",
          properties: { day: { type: "number", minimum: 1, maximum: 24 } },
          required: ["day"],
          additionalProperties: false,
        },
        annotations: { readOnlyHint: true, untrustedContentHint: false },
        execute: ({ day }: { day: number }) => {
          const d = doors.find((v) => v.day === day);
          if (!d || !d.available) throw Error("Día no disponible");
          setOpen(d);
          return { day, title: d.title };
        },
      },
      { signal: x.signal },
    );
    return () => x.abort();
  }, [doors]);
  const login = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      const d = await json<{ user: User }>("/api/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          username: f.get("username"),
          password: f.get("password"),
        }),
      });
      setUser(d.user);
      setOpen(null);
      if (d.user.role === "user")
        setDoors((await json<{ doors: Door[] }>("/api/calendar")).doors);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const logout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setUser(null);
    setDoors([]);
    setOpen(null);
  };
  if (!ready)
    return (
      <main className="loading">
        <Sparkles />
        Preparando diciembre…
      </main>
    );
  if (!user) return <Login onSubmit={login} error={error} />;
  return user.role === "admin" ? (
    <Admin user={user} logout={logout} />
  ) : (
    <Calendar
      user={user}
      doors={doors}
      open={open}
      setOpen={setOpen}
      logout={logout}
      calendarDataReady={doors.length === 24}
    />
  );
}
function Login({
  onSubmit,
  error,
}: {
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  error: string;
}) {
  return (
    <main className="login-page">
      <div className="snow" />
      <section className="login-card">
        <div className="seal">
          <Sparkles />
        </div>
        <p className="eyebrow">Un diciembre solo vuestro</p>
        <h1>
          Calendario
          <br />
          <em>de Adviento</em>
        </h1>
        <p className="intro">
          Cada día guarda un pequeño detalle pensado para ti.
        </p>
        <form onSubmit={onSubmit}>
          <label>
            Tu nombre
            <input
              name="username"
              autoComplete="username"
              required
              placeholder="Escribe tu nombre"
            />
          </label>
          <label>
            Tu contraseña
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="••••••••••"
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary">Entrar al calendario</button>
        </form>
        <p className="tiny">Las puertas se abren día a día, como debe ser.</p>
      </section>
    </main>
  );
}
export function Calendar({
  user,
  doors,
  open,
  setOpen,
  logout,
  adminView = false,
  onBack,
  cardPhotos = true,
  calendarDataReady = true,
}: {
  user: User;
  doors: Door[];
  open: Door | null;
  setOpen: (d: Door | null) => void;
  logout: () => void;
  adminView?: boolean;
  onBack?: () => void;
  cardPhotos?: boolean;
  calendarDataReady?: boolean;
}) {
  const isNhoa = user.username.toLowerCase() === "nhoa",
    [nhoaMode, setNhoaMode] = useState(true),
    [adminReveal, setAdminReveal] = useState(false),
    [won, setWon] = useState<Record<number, Door>>({});
  const cardGrid = useRef<HTMLDivElement>(null);
  const [minimumElapsed, setMinimumElapsed] = useState(false);
  const [neonReady, setNeonReady] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);
  const finishIntro = useCallback(() => setIntroFinished(true), []);
  const markNeonReady = useCallback(() => setNeonReady(true), []);
  useEffect(() => {
    const timer = setTimeout(() => setMinimumElapsed(true), 5000);
    return () => clearTimeout(timer);
  }, []);
  const nhoaPrepared = minimumElapsed && neonReady && calendarDataReady;
  const loadingNhoa = isNhoa && nhoaMode && !introFinished;
  useNhoaCardPhotos(cardGrid, isNhoa && nhoaMode && cardPhotos);
  const active = open ? won[open.day] ?? open : null;
  const showGift = !!active && (adminView ? adminReveal : !!active.solvedAt);
  const [secretDiscovery, setSecretDiscovery] = useState(0);
  const closeDay = () => {
    if (isNhoa && open?.day === 24 && showGift) setSecretDiscovery(value => value + 1);
    setOpen(null);
  };
  const solve = async (proof: ChallengeProof) => {
    if (!active) return;
    if (adminView) { setAdminReveal(true); return; }
    const result = await json<{door: Door}>("/api/challenge", { method: "POST", headers: {"content-type":"application/json"}, body: JSON.stringify({day:active.day,proof}) });
    setWon(w=>({...w,[active.day]:result.door}));
    setOpen(result.door);
  };
  const dialogRef = useRef<HTMLDivElement>(null);
  const [neonHost, setNeonHost] = useState<HTMLElement | null>(null);
  const [neonControlsHost, setNeonControlsHost] = useState<HTMLDivElement | null>(null);
  useEffect(()=>{setWon({});setAdminReveal(false);},[user.id]);
  useEffect(() => {
    setAdminReveal(false);
    if (dialogRef.current) dialogRef.current.scrollTop = 0;
  }, [open?.day]);
  useEffect(() => {
    if (!open || adminView) return;
    fetch("/api/calendar", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ day: open.day }),
    }).catch(() => {});
  }, [open?.day, adminView]);
  const changeNhoaMode = (checked: boolean) => {
      setNhoaMode(checked);
    },
    theme = isNhoa
      ? nhoaMode
        ? "nhoa-theme"
        : "christmas-theme"
      : user.username === "mery"
        ? "mery-theme"
        : user.username === "manu"
          ? "manu-theme"
          : user.username === "dawid" ? "dawid-theme" : "",
    surpriseTheme = isNhoa
      ? nhoaMode
        ? "nhoa-surprise"
        : "christmas-surprise"
      : user.username === "mery"
        ? "mery-surprise"
        : user.username === "manu"
          ? "manu-surprise"
          : user.username === "dawid" ? "dawid-surprise" : "";
  return (
    <main
      ref={setNeonHost}
      className={`calendar-page ${theme} ${adminView ? "admin-preview" : ""}`}
      aria-busy={loadingNhoa}
    >
      {loadingNhoa && <NhoaLoading ready={nhoaPrepared} onComplete={finishIntro} />}
      <header inert={loadingNhoa}>
        <div className="calendar-wordmark">No hay espacio en las estanterías</div>
        <div className="header-actions">
          {isNhoa && (
            <div className="mode-toggle" aria-label="Estilo del calendario">
              <span className={!nhoaMode ? "active" : ""}>
                <Snowflake />
                Modo Navidad
              </span>
              <Switch
                className="theme-switch"
                checked={nhoaMode}
                onCheckedChange={changeNhoaMode}
                aria-label={
                  nhoaMode ? "Activar modo Navidad" : "Activar modo Nhoa"
                }
              />
              <span className={nhoaMode ? "active" : ""}>
                <Sparkles />
                Modo Nhoa
              </span>
            </div>
          )}
          <div className="hello">
            <span className="calendar-person-name">{isNhoa ? "Nhoa" : user.displayName}</span>
            {onBack && (
              <button className="back-admin" onClick={onBack}>
                ← Volver al panel
              </button>
            )}
            <button onClick={logout} aria-label="Cerrar sesión">
              <LogOut />
            </button>
          </div>
        </div>
      </header>
      <section className="calendar-shell" inert={loadingNhoa}>
        <div className="calendar-copy">
          {!isNhoa && <p className="eyebrow">
            {isNhoa
              ? nhoaMode
                ? "No hay espacio en las estanterías · 2026"
                : "La Navidad de Nhoa · 2026"
              : user.username === "mery"
                ? "Mery is live · 2026"
                : user.username === "manu"
                  ? "Un diciembre azul · 2026"
                  : "Diciembre · 2026"}
          </p>}
          {isNhoa && nhoaMode && <NhoaNeon quiet={!!open} host={neonHost} controlsHost={neonControlsHost} onReady={markNeonReady} ambientReady={introFinished} />}
          <h1 className={isNhoa ? "nhoa-title" : undefined}><em>{profileFor(user.username).heading}</em></h1>
          <p>{profileFor(user.username).description}</p>
          {isNhoa && <NhoaWelcome ready={!loadingNhoa && introFinished} preview={adminView} />}
          <p className="calendar-schedule">Del 1 al 24 de diciembre de 2026 · {isNhoa ? "Una tarjeta al día y Hora de Vitoria/Gazteiz" : "Una puerta al día · Hora de Madrid"}</p>
          <div className="legend">
            <Gift className="legend-gift" /> disponible{" "}
            <Gift className="legend-gift locked" /> aún no
          </div>
          <div ref={setNeonControlsHost} className="nhoa-controls-slot" />
        </div>
        <div ref={cardGrid} className="door-grid">
          {doors.map((d, i) => {
            const locked = !d.available,
              canOpen = adminView || !locked;
            return (
              <button
                key={d.day}
                data-day={d.day}
                className={`door ${d.accent} ${locked && isNhoa ? "gift-locked" : locked ? "is-locked" : ""} ${[0, 5, 11, 17].includes(i) ? "tall" : ""}`}
                disabled={!canOpen}
                onClick={() => canOpen && setOpen(won[d.day] ?? d)}
                aria-label={
                  locked && !adminView
                    ? "Día " + d.day + ", bloqueado"
                    : "Abrir día " + d.day
                }
              >
                <span>{d.day}</span>
                <Gift />
                <small>{locked ? `${d.day} ${isNhoa && nhoaMode ? "dic." : "diciembre"}` : won[d.day]?.solvedAt || d.solvedAt ? "Escuchar de nuevo" : "Jugar y abrir"}</small>
              </button>
            );
          })}
          {isNhoa && <SecretChristmas key={user.id} userId={user.id} preview={adminView} discovery={secretDiscovery} />}
        </div>
      </section>
      <Dialog open={!!open} onOpenChange={(v) => !v && closeDay()}>
        <DialogContent
          viewportCentered
          ref={dialogRef}
          className={`surprise ${surpriseTheme} daily-dialog ${isNhoa && open ? "has-gift-photo" : ""}`}
          style={isNhoa && open ? {"--gift-photo": `url("${dayPhotos[open.day - 1]?.src}")`} as CSSProperties : undefined}
        >
          <DialogHeader>
            <div className="gift-mark">
              <Gift />
            </div>
            <p className="eyebrow">Día {open?.day}</p>
            <DialogTitle>{showGift ? active?.title : "Antes de darle al play"}</DialogTitle>
            {active && (showGift ? <>
              <p className="gift-unlocked" role="status">{adminView ? "Vista previa del regalo" : "Reto superado. Este regalo ya es tuyo."}</p>
              <ListeningRoom key={active.day}><ContentCard door={active} includeQuestion={false} /></ListeningRoom>
              {active.day === 24 && <section className="playlist-finale"><h3>Tu banda sonora completa</h3>{(active.playlistUrl || user.playlistUrl) && safeUrl(active.playlistUrl || user.playlistUrl) ? <a className="day-link" href={active.playlistUrl || user.playlistUrl} target="_blank" rel="noreferrer">Abrir tu lista de {profileFor(user.username).playlist}</a> : <p>La lista está en preparación. Aquí aparecerá su enlace cuando esté lista.</p>}</section>}
              <GiftQuestion door={active} />
            </> : active.challenge ? <DailyChallenge key={active.day} spec={active.challenge} onSolve={solve} admin={adminView} onBypass={()=>setAdminReveal(true)} /> : <p>Esta puerta todavía no está disponible.</p>)}
            <DialogDescription className="sr-only">
              Contenido especial del día {open?.day}
            </DialogDescription>
          </DialogHeader>
          <button className="primary" onClick={closeDay}>
            Volver al calendario
          </button>
          {adminView && open && (
            <nav
              className="nhoa-admin-review"
              aria-label="Revisar días del calendario"
            >
              <button
                type="button"
                disabled={open.day === 1}
                onClick={() =>
                  setOpen(doors.find((d) => d.day === open.day - 1) ?? null)
                }
              >
                Anterior
              </button>
              <span>{open.day} / 24 · Vista de administrador</span>
              <button
                type="button"
                disabled={open.day === 24}
                onClick={() =>
                  setOpen(doors.find((d) => d.day === open.day + 1) ?? null)
                }
              >
                Siguiente
              </button>
            </nav>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
function OpeningInfo({ door }: { door?: Door }) {
  if (!door?.openedAt)
    return (
      <div className="opening-info unopened">
        <span />
        Este día todavía no se ha abierto
      </div>
    );
  const format = (value?: string) =>
    value
      ? new Intl.DateTimeFormat("es-ES", {
          dateStyle: "medium",
          timeStyle: "medium",
          timeZone: "Europe/Madrid",
        }).format(new Date(value))
      : "—";
  return (
    <div className="opening-info">
      <span />
      <div>
        <b>Primera apertura: {format(door.openedAt)}</b>
        <small>
          Última: {format(door.lastOpenedAt)} · {door.openCount ?? 1}{" "}
          {door.openCount === 1 ? "apertura" : "aperturas"}
        </small>
      </div>
    </div>
  );
}
function DayEditor({
  door,
  day,
  onSubmit,
  username,
}: {
  door?: Door;
  username?: string;
  day: number;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}) {
  const [title, setTitle] = useState(door?.title ?? "Una sorpresa para ti"),
    [message, setMessage] = useState(
      splitSongMessage(door?.message ?? "").story,
    ),
    [lyric, setLyric] = useState(splitSongMessage(door?.message ?? "").quote),
    [question, setQuestion] = useState(door?.question ?? ""),
    [mediaType, setMediaType] = useState<Door["mediaType"]>(
      door?.mediaType ?? "none",
    ),
    [mediaUrl, setMediaUrl] = useState(door?.mediaUrl ?? ""),
    [linkUrl, setLinkUrl] = useState(door?.linkUrl ?? ""),
    [uploading, setUploading] = useState(false),
    [uploadError, setUploadError] = useState(""),
    textRef = useRef<HTMLTextAreaElement>(null);
  const uploadImage = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const result = await json<{ url: string }>("/api/upload", {
        method: "POST",
        body: form,
      });
      setMediaType("image");
      setMediaUrl(result.url);
    } catch (e) {
      setUploadError((e as Error).message);
    } finally {
      setUploading(false);
    }
  };
  const format = (before: string, after = before, line = false) => {
    const el = textRef.current;
    if (!el) return;
    const a = el.selectionStart,
      b = el.selectionEnd,
      chosen = message.slice(a, b) || (line ? "Texto" : "texto");
    const next = line
      ? message.slice(0, a) + before + chosen + message.slice(b)
      : message.slice(0, a) + before + chosen + after + message.slice(b);
    setMessage(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(
        a + before.length,
        a + before.length + chosen.length,
      );
    });
  };
  const preview: Door = {
    ...door,
    day,
    title,
    message: joinSongMessage(lyric, message),
    question,
    accent: door?.accent ?? "ruby",
    mediaType,
    mediaUrl,
    linkUrl,

  };
  return (
    <div className="editor-workspace">
      <form onSubmit={onSubmit}>
        <label>
          Título
          <input
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <input type="hidden" name="message" value={joinSongMessage(lyric, message)} />
        <label>Frase de la canción
          <textarea rows={3} value={lyric} onChange={e=>setLyric(e.target.value)} placeholder="La frase de la letra que quieres destacar" />
        </label>
        <label htmlFor="song-story-editor">Lo que significa para mí</label>
        <p className="editor-guidance">Cuenta qué te recuerda esta canción, cuándo te acompañó o por qué la has elegido. Es opcional: el bloque solo se verá cuando añadas texto.</p>
        {door?.challenge && <p className="editor-challenge-note">Reto del día: {door.challenge.title}. Se muestra antes del regalo y no se cambia al editar el título.</p>}
        <div className="format-toolbar" aria-label="Formato del mensaje">
          <button type="button" onClick={() => format("**")}>
            B
          </button>
          <button type="button" className="italic" onClick={() => format("_")}>
            I
          </button>
          <button type="button" onClick={() => format("### ", "", true)}>
            Título
          </button>
          <button type="button" onClick={() => format("- ", "", true)}>
            Lista
          </button>
          <button type="button" onClick={() => format("[", "](https://)")}>
            Enlace
          </button>
        </div>
        <textarea
          ref={textRef}
          id="song-story-editor"
          rows={8}
          value={message}
          placeholder="Esta canción me acompaña desde…"
          onChange={(e) => setMessage(e.target.value)}
        />
        <label>
          Pregunta para esta persona
          <textarea name="question" rows={4} value={question} maxLength={2000} onChange={e=>setQuestion(e.target.value)} placeholder="Una pregunta relacionada con esta canción y su historia" />
        </label>
        <p className="question-editor-note">Aparece al final del regalo. Puedes guardar la canción y completar el texto y la pregunta después. Cada canción terminada llevará su pregunta.</p>
        <div className="media-fields">
          <label>
            Contenido
            <select
              name="mediaType"
              value={mediaType}
              onChange={(e) =>
                setMediaType(e.target.value as Door["mediaType"])
              }
            >
              <option value="none">Solo texto</option>
              <option value="image">Imagen</option>
              <option value="youtube">Vídeo de YouTube</option>
              {username !== "mery" && <option value="spotify">Reproductor de Spotify</option>}
              <option value="link">Enlace destacado</option>
            </select>
          </label>
          {mediaType === "image" && (
            <div className="image-source">
              <label>
                Subir desde el ordenador
                <input
                  className="file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => uploadImage(e.target.files?.[0])}
                />
              </label>
              <span>
                {uploading
                  ? "Subiendo imagen…"
                  : uploadError || "JPG, PNG, WebP o GIF · máximo 10 MB"}
              </span>
            </div>
          )}
          {mediaType !== "none" && (
            <label>
              {mediaType === "image" ? "O usar una URL" : "URL del contenido"}
              <input
                name="mediaUrl"
                type={mediaType === "image" ? "text" : "url"}
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder={
                  mediaType === "youtube"
                    ? "https://youtube.com/watch?v=…"
                    : mediaType === "spotify"
                      ? "https://open.spotify.com/track/…"
                      : "https://…"
                }
              />
            </label>
          )}
          <label>
            Enlace adicional · opcional
            <input
              name="linkUrl"
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://…"
            />
          </label>
          <label>
            Color
            <select name="accent" defaultValue={door?.accent ?? "ruby"}>
              <option value="ruby">Granate</option>
              <option value="pine">Abeto</option>
              <option value="gold">Dorado</option>
            </select>
          </label>
        </div>
        <button className="primary" disabled={uploading}>
          {uploading ? "Espera a que termine la subida" : `Guardar día ${day}`}
        </button>
      </form>
      <aside className="card-preview">
        <span>Vista previa del regalo</span>
        <div
          className="preview-card"
        >
          <p className="eyebrow">Día {day}</p>
          <h3>{title}</h3>
          <ContentCard door={preview} />
        </div>
      </aside>
    </div>
  );
}
function Admin({ user, logout }: { user: User; logout: () => void }) {
  const [people, setPeople] = useState<User[]>([]),
    [doors, setDoors] = useState<Door[]>([]),
    [selected, setSelected] = useState<number>(),
    [day, setDay] = useState(1),
    [status, setStatus] = useState(""),
    [preview, setPreview] = useState<{ user: User; doors: Door[] } | null>(
      null,
    ),
    [previewDoor, setPreviewDoor] = useState<Door | null>(null);
  const load = async () => {
    const d = await json<{ users: User[]; doors: Door[] }>("/api/admin");
    setPeople(d.users);
    setDoors(d.doors);
    setSelected((s) => s ?? d.users[0]?.id);
  };
  useEffect(() => {
    load();
  }, []);
  const door = useMemo(
    () => doors.find((d) => d.userId === selected && d.day === day),
    [doors, selected, day],
  );
  const saveDoor = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try { await json("/api/calendar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        userId: selected,
        day,
        title: f.get("title"),
        message: f.get("message"),
        question: f.get("question"),
        accent: f.get("accent"),
        mediaType: f.get("mediaType"),
        mediaUrl: f.get("mediaUrl"),
        linkUrl: f.get("linkUrl"),
      }),
    });
    setStatus("Contenido guardado");
    await load(); } catch(e) { setStatus((e as Error).message); }
  };
  const reset = async (p: User) => {
    const password = prompt(`Nueva contraseña para ${p.displayName}`);
    if (password) {
      await json("/api/admin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "password", id: p.id, password }),
      });
      setStatus("Contraseña actualizada");
    }
  };
  const toggle = async (p: User) => {
    await json("/api/admin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "active", id: p.id, active: !p.active }),
    });
    await load();
  };
  const viewCalendar = async (p: User) => {
    const d = await json<{ user: User; doors: Door[] }>(
      `/api/calendar?userId=${p.id}`,
    );
    setPreview(d);
  };
  if (preview)
    return (
      <Calendar
        user={preview.user}
        doors={preview.doors}
        open={previewDoor}
        setOpen={setPreviewDoor}
        logout={logout}
        adminView
        onBack={() => {
          setPreview(null);
          setPreviewDoor(null);
        }}
      />
    );
  return (
    <main className="admin-page">
      <aside>
        <div className="brand light">
          <span>CA</span>
          <b>
            Calendario
            <br />
            de Adviento
          </b>
        </div>
        <nav>
          <a className="active">
            <CalendarDays />
            Calendarios
          </a>
          <a>
            <Users />
            Personas
          </a>
        </nav>
        <button className="logout" onClick={logout}>
          <LogOut />
          Salir, {user.displayName}
        </button>
      </aside>
      <section className="admin-main">
        <header>
          <div>
            <p className="eyebrow">Panel privado</p>
            <h1>Prepara la magia</h1>
          </div>
          <span className="status">{status}</span>
        </header>
        <div className="admin-grid">
          <section className="panel editor">
            <div className="panel-title">
              <div>
                <h2>Contenido del día</h2>
                <p>Personaliza lo que verá cada persona.</p>
              </div>
              <select
                value={selected}
                onChange={(e) => setSelected(+e.target.value)}
              >
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.displayName}
                  </option>
                ))}
              </select>
            </div>
            <div className="days">
              {Array.from({ length: 24 }, (_, i) => (
                <button
                  className={
                    (day === i + 1 ? "selected " : "") +
                    (doors.find((d) => d.userId === selected && d.day === i + 1)
                      ?.openedAt
                      ? "was-opened"
                      : "")
                  }
                  onClick={() => setDay(i + 1)}
                  key={i}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            {people.find(p=>p.id===selected) && <PlaylistEditor key={`${selected}-${people.find(p=>p.id===selected)?.playlistUrl}`} user={people.find(p=>p.id===selected)!} onSaved={async()=>{await load();setStatus("Lista guardada");}} />}
            {people.find(p=>p.id===selected)?.username === "nhoa" && <SecretGiftEditor key={`secret-${selected}`} userId={selected} />}
            <OpeningInfo door={door} />
            <DayEditor
              key={`${selected}-${day}-${door?.updatedAt ?? door?.title}`}
              door={door}
              username={people.find(p=>p.id===selected)?.username}
              day={day}
              onSubmit={saveDoor}
            />
          </section>
          <section className="panel people">
            <h2>Personas</h2>
            <p>Añade calendarios y administra el acceso.</p>
            <div className="people-list">
              {people.map((p) => (
                <div key={p.id}>
                  <span className="avatar">{p.displayName[0]}</span>
                  <div>
                    <b>{p.displayName}</b>
                    <small>
                      @{p.username} · {p.active ? "Activo" : "Pausado"}
                    </small>
                  </div>
                  <button
                    className="view-calendar"
                    onClick={() => viewCalendar(p)}
                  >
                    Abrir
                  </button>
                  <button onClick={() => reset(p)}>Clave</button>
                  <button onClick={() => toggle(p)}>
                    {p.active ? "Pausar" : "Activar"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
function PlaylistEditor({user,onSaved}:{user:User;onSaved:()=>Promise<void>}) {
  const [value,setValue]=useState(user.playlistUrl??""),[status,setStatus]=useState(""),[saving,setSaving]=useState(false);
  return <form className="playlist-editor" onSubmit={async e=>{e.preventDefault();setSaving(true);setStatus("");try {await json("/api/admin",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"playlist",id:user.id,url:value})});setStatus("Lista guardada");await onSaved();}catch(error){setStatus((error as Error).message);}finally{setSaving(false);}}}>
    <label>Lista personal de {user.displayName} · {profileFor(user.username).playlist}<input type="url" value={value} onChange={e=>setValue(e.target.value)} placeholder={user.username==="mery"?"https://www.youtube.com/playlist?list=…":"https://open.spotify.com/playlist/…"} /></label>
    <p>Su enlace aparecerá en el regalo del día 24. Puedes dejarlo pendiente.</p>
    <button type="submit" disabled={saving}>{saving?"Guardando…":"Guardar lista"}</button>
    {status&&<p role="status">{status}</p>}
  </form>;
}
