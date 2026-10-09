"use client";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  Gift,
  LogOut,
  Plus,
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
import { NhoaSurprise } from "@/components/nhoa-surprises";
import type { NhoaExperience } from "@/lib/nhoa-types";
import "./nhoa-surprises.css";
type User = {
  id: number;
  username: string;
  displayName: string;
  role: "admin" | "user";
  active?: boolean;
};
type Door = {
  day: number;
  title: string;
  message: string;
  accent: string;
  userId?: number;
  mediaType?: "none" | "image" | "youtube" | "spotify" | "link";
  mediaUrl?: string;
  linkUrl?: string;
  updatedAt?: string;
  openedAt?: string;
  lastOpenedAt?: string;
  openCount?: number;
  category?: string;
  experience?: NhoaExperience;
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
    let id = u.hostname.includes("youtu.be")
      ? u.pathname.slice(1)
      : u.searchParams.get("v");
    if (!id && u.pathname.includes("/embed/"))
      id = u.pathname.split("/embed/")[1];
    return id
      ? `https://www.youtube-nocookie.com/embed/${id.split(/[?&/]/)[0]}`
      : null;
  }
  if (type === "spotify" && u.hostname.endsWith("spotify.com")) {
    const path = u.pathname.replace(/^\/embed/, "");
    return `https://open.spotify.com/embed${path}`;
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
      <div className="day-media ratio">
        <iframe
          src={url}
          title="Vídeo de YouTube"
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  if (door.mediaType === "spotify")
    return (
      <iframe
        className="day-media spotify"
        src={url}
        title="Reproductor de Spotify"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      />
    );
  return (
    <a className="day-link" href={url} target="_blank" rel="noreferrer">
      Abrir enlace <span>↗</span>
    </a>
  );
}
function TypedChars({
  text,
  start,
  visible,
}: {
  text: string;
  start: number;
  visible: number;
}) {
  return (
    <>
      {Array.from(text).map((char, i) => {
        const index = start + i,
          shown = index < visible;
        return (
          <span className={shown ? undefined : "typed-hidden"} key={i}>
            {char}
            {index === visible - 1 && <span className="typing-cursor" />}
          </span>
        );
      })}
    </>
  );
}
function TypedInlineText({
  text,
  start,
  visible,
}: {
  text: string;
  start: number;
  visible: number;
}) {
  const parts = text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);
  let offset = start;
  return (
    <>
      {parts.map((part, i) => {
        const bold = part.startsWith("**") && part.endsWith("**"),
          italic = part.startsWith("_") && part.endsWith("_"),
          content = bold
            ? part.slice(2, -2)
            : italic
              ? part.slice(1, -1)
              : part,
          node = <TypedChars text={content} start={offset} visible={visible} />;
        offset += content.length;
        return bold ? (
          <strong key={i}>{node}</strong>
        ) : italic ? (
          <em key={i}>{node}</em>
        ) : (
          <span key={i}>{node}</span>
        );
      })}
    </>
  );
}
function TypedFormattedText({
  text,
  visible,
}: {
  text: string;
  visible: number;
}) {
  let offset = 0;
  return (
    <div className="formatted-text typed-formatted">
      {text.split("\n").map((line, i) => {
        const clean = line.replace(/\*\*/g, "").replace(/^_|_$/g, ""),
          start = offset;
        offset += clean.length + 1;
        if (/^\d+\. /.test(clean)) {
          const prefix = clean.match(/^\d+\. /)?.[0] ?? "",
            body = line.replace(/^\d+\. /, "");
          return (
            <div className="numbered" key={i}>
              <span>
                <TypedChars
                  text={prefix.trim()}
                  start={start}
                  visible={visible}
                />
              </span>
              <p>
                <TypedInlineText
                  text={body}
                  start={start + prefix.length}
                  visible={visible}
                />
              </p>
            </div>
          );
        }
        return line ? (
          <p key={i}>
            <TypedInlineText text={line} start={start} visible={visible} />
          </p>
        ) : (
          <br key={i} />
        );
      })}
    </div>
  );
}
function TypewriterText({
  text,
  allowSkip = false,
}: {
  text: string;
  allowSkip?: boolean;
}) {
  const clean = text.replace(/\*\*/g, "").replace(/(^|\s)_([^_]+)_/g, "$1$2"),
    [visible, setVisible] = useState(0),
    done = visible >= clean.length;
  useEffect(() => {
    setVisible(0);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(clean.length);
      return;
    }
    const timer = setInterval(
      () => setVisible((v) => Math.min(v + 1, clean.length)),
      11,
    );
    return () => clearInterval(timer);
  }, [clean]);
  return (
    <div className="typewriter-text">
      <span className="sr-only">{clean}</span>
      <div aria-hidden="true">
        <TypedFormattedText text={text} visible={visible} />
      </div>
      {allowSkip && !done && (
        <button
          type="button"
          className="finish-typing"
          onClick={() => setVisible(clean.length)}
        >
          Mostrar todo
        </button>
      )}
    </div>
  );
}
function GiftDoor({ door, text }: { door: Door; text: string }) {
  const [opened, setOpened] = useState(false),
    url = embedUrl(door.mediaType, door.mediaUrl);
  return (
    <section className={`gift-reveal ${opened ? "is-open" : ""}`}>
      <button
        type="button"
        className="gift-door"
        onClick={() => setOpened(true)}
        aria-expanded={opened}
      >
        <span className="door-frame">
          <span className="door-panel">
            <span className="door-number">01</span>
            <Gift />
            <small>{opened ? "Regalo abierto" : "Abrir primer regalo"}</small>
          </span>
        </span>
      </button>
      {opened && (
        <div className="revealed-gift">
          {url && door.mediaType === "youtube" && (
            <div className="gift-video">
              <iframe
                src={url}
                title="TRACK 01 · Zerbait asmatuko dugu"
                allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
          <FormattedText text={text} />
        </div>
      )}
    </section>
  );
}
function ContentCard({
  door,
  typewriter = false,
  allowSkip = false,
}: {
  door: Door;
  typewriter?: boolean;
  allowSkip?: boolean;
}) {
  const typed =
      typewriter || (door.day === 1 && door.title === "Instrucciones de uso"),
    [intro, giftText = ""] = door.message.split("\n---gift---\n");
  return (
    <div
      className={`content-card ${typed ? "typewriter-card" : ""} ${door.experience ? "nhoa-experience" : ""}`}
    >
      {!typed && <MediaBlock door={door} />}{" "}
      {typed ? (
        <>
          <TypewriterText
            text={intro}
            allowSkip={allowSkip || !!door.openedAt}
          />
          {giftText && <GiftDoor door={door} text={giftText} />}
        </>
      ) : (
        <FormattedText text={door.message} />
      )}{" "}
      {door.experience && <NhoaSurprise experience={door.experience} />}
      {door.linkUrl && safeUrl(door.linkUrl) && (
        <a
          className="day-link secondary-link"
          href={door.linkUrl}
          target="_blank"
          rel="noreferrer"
        >
          Ver contenido relacionado <span>↗</span>
        </a>
      )}
    </div>
  );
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
          if (!d) throw Error("Día no disponible");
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
          <button className="primary">
            Entrar al calendario <span>→</span>
          </button>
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
}: {
  user: User;
  doors: Door[];
  open: Door | null;
  setOpen: (d: Door | null) => void;
  logout: () => void;
  adminView?: boolean;
  onBack?: () => void;
}) {
  const isNhoa = user.username.toLowerCase() === "nhoa",
    [nhoaMode, setNhoaMode] = useState(false),
    today = new Date(),
    available =
      adminView || isNhoa
        ? today.getMonth() === 11
          ? Math.min(today.getDate(), 24)
          : 1
        : today.getMonth() === 11
          ? today.getDate()
          : 24;
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (dialogRef.current) dialogRef.current.scrollTop = 0;
  }, [open?.day]);
  useEffect(() => {
    if (isNhoa)
      setNhoaMode(localStorage.getItem("nhoa-calendar-mode") === "nhoa");
  }, [isNhoa]);
  useEffect(() => {
    if (!open || adminView) return;
    fetch("/api/calendar", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ day: open.day }),
    }).catch(() => {});
  }, [open, adminView]);
  const changeNhoaMode = (checked: boolean) => {
      setNhoaMode(checked);
      localStorage.setItem(
        "nhoa-calendar-mode",
        checked ? "nhoa" : "christmas",
      );
    },
    theme = isNhoa
      ? nhoaMode
        ? "nhoa-theme"
        : "christmas-theme"
      : user.username === "mery"
        ? "mery-theme"
        : user.username === "manu"
          ? "manu-theme"
          : "",
    surpriseTheme = isNhoa
      ? nhoaMode
        ? "nhoa-surprise"
        : "christmas-surprise"
      : user.username === "mery"
        ? "mery-surprise"
        : user.username === "manu"
          ? "manu-surprise"
          : "";
  return (
    <main
      className={`calendar-page ${theme} ${adminView ? "admin-preview" : ""}`}
    >
      <header>
        <div className="brand">
          <span>CA</span>
          <b>Calendario de Adviento</b>
        </div>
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
            {adminView
              ? `Vista de ${user.displayName}`
              : `Para ${user.displayName}`}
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
      <section className="calendar-shell">
        <div className="calendar-copy">
          <p className="eyebrow">
            {isNhoa
              ? nhoaMode
                ? "No hay espacio en las estanterías · 2026"
                : "La Navidad de Nhoa · 2026"
              : user.username === "mery"
                ? "Mery is live · 2026"
                : user.username === "manu"
                  ? "Un diciembre azul · 2026"
                  : "Diciembre · 2026"}
          </p>
          <h1 className={isNhoa ? "nhoa-title" : undefined}>
            {isNhoa ? (
              nhoaMode ? (
                <em>24 excusas para molestarte un poco más de lo normal.</em>
              ) : (
                <em>24 pequeñas cosas antes de que llegue Navidad.</em>
              )
            ) : user.username === "mery" ? (
              <>
                24 directos.
                <br />
                <em>Una sorpresa diaria.</em>
              </>
            ) : user.username === "manu" ? (
              <>
                24 días.
                <br />
                <em>En azul.</em>
              </>
            ) : (
              <>
                24 días.
                <br />
                <em>24 detalles.</em>
              </>
            )}
          </h1>
          <p>
            {isNhoa
              ? nhoaMode
                ? "Esto parecía una idea sencilla cuando la tuve. Evidentemente, no lo era."
                : "Hay cosas que merecen ser esperadas. Abre una puerta cada día y descubre lo que he recopilado para ti."
              : "Hay cosas que merecen ser esperadas. Abre una puerta cada día y descubre lo que hemos guardado para ti."}
          </p>
          <div className="legend">
            <Gift className="legend-gift" /> disponible{" "}
            <Gift className="legend-gift locked" /> aún no
          </div>
        </div>
        <div className="door-grid">
          {doors.map((d, i) => {
            const locked = d.day > available,
              canOpen = adminView || !locked;
            return (
              <button
                key={d.day}
                className={`door ${d.accent} ${locked && isNhoa ? "gift-locked" : locked ? "is-locked" : ""} ${[0, 5, 11, 17].includes(i) ? "tall" : ""}`}
                onClick={() => canOpen && setOpen(d)}
                aria-label={
                  locked && !adminView
                    ? "Día " + d.day + ", bloqueado"
                    : "Abrir día " + d.day
                }
              >
                <span>{d.day}</span>
                <Gift />
                <small>{locked ? "Muy pronto" : "Abrir"}</small>
              </button>
            );
          })}
        </div>
      </section>
      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent
          ref={dialogRef}
          className={`surprise ${surpriseTheme} ${isNhoa && open?.experience ? "nhoa-day-dialog" : ""}`}
        >
          <DialogHeader>
            <div className="gift-mark">
              <Gift />
            </div>
            <p className="eyebrow">Día {open?.day}</p>
            <DialogTitle>{open?.title}</DialogTitle>
            {open?.category && <p className="nhoa-category">{open.category}</p>}
            {open && (
              <ContentCard
                key={`${user.id}-${open.day}`}
                door={open}
                allowSkip={adminView}
              />
            )}
            <DialogDescription className="sr-only">
              Contenido especial del día {open?.day}
            </DialogDescription>
          </DialogHeader>
          <button className="primary" onClick={() => setOpen(null)}>
            Guardar este momento
          </button>
          {isNhoa && adminView && open && (
            <nav
              className="nhoa-admin-review"
              aria-label="Revisar días de Nhoa"
            >
              <button
                type="button"
                disabled={open.day === 1}
                onClick={() =>
                  setOpen(doors.find((d) => d.day === open.day - 1) ?? null)
                }
              >
                ← Anterior
              </button>
              <span>{open.day} / 24 · Vista de administrador</span>
              <button
                type="button"
                disabled={open.day === 24}
                onClick={() =>
                  setOpen(doors.find((d) => d.day === open.day + 1) ?? null)
                }
              >
                Siguiente →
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
}: {
  door?: Door;
  day: number;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}) {
  const [title, setTitle] = useState(door?.title ?? "Una sorpresa para ti"),
    [message, setMessage] = useState(
      door?.message ?? "Este rincón está esperando su historia.",
    ),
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
    message,
    accent: door?.accent ?? "ruby",
    mediaType,
    mediaUrl,
    linkUrl,
    // Changing a title makes the card an entirely custom proposal.
    experience: title === door?.title ? door?.experience : undefined,
    category: title === door?.title ? door?.category : undefined,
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
        <label>Mensaje</label>
        {door?.experience && (
          <p className="experience-editor-note">
            {door.category} · Incluye una sorpresa interactiva. Puedes editar el
            mensaje; cambiar el título convierte la tarjeta en contenido libre.
          </p>
        )}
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
          <button type="button" onClick={() => format("> ", "", true)}>
            Cita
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
          name="message"
          rows={8}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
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
              <option value="spotify">Reproductor de Spotify</option>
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
        <span>Vista previa</span>
        <div
          className={`preview-card ${preview.experience ? "nhoa-design-preview" : ""}`}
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
    await json("/api/calendar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        userId: selected,
        day,
        title: f.get("title"),
        message: f.get("message"),
        accent: f.get("accent"),
        mediaType: f.get("mediaType"),
        mediaUrl: f.get("mediaUrl"),
        linkUrl: f.get("linkUrl"),
      }),
    });
    setStatus("Contenido guardado");
    await load();
  };
  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await json("/api/admin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "create",
        username: f.get("username"),
        displayName: f.get("displayName"),
        password: f.get("password"),
      }),
    });
    e.currentTarget.reset();
    setStatus("Persona añadida");
    await load();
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
            <OpeningInfo door={door} />
            <DayEditor
              key={`${selected}-${day}-${door?.updatedAt ?? door?.title}`}
              door={door}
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
            <form className="add-person" onSubmit={add}>
              <h3>
                <Plus /> Nueva persona
              </h3>
              <input name="displayName" placeholder="Nombre visible" required />
              <input name="username" placeholder="Usuario" required />
              <input
                name="password"
                type="password"
                placeholder="Contraseña inicial"
                required
              />
              <button className="secondary">Añadir calendario</button>
            </form>
          </section>
        </div>
      </section>
    </main>
  );
}
