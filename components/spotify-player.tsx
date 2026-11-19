import { spotifyResource } from "@/lib/spotify";

export function SpotifyPlayer({ value, title }: { value?: string; title?: string }) {
  const resource = spotifyResource(value);
  if (!resource) return <p className="spotify-unavailable" role="status">Revisa el enlace de Spotify para cargar el reproductor.</p>;
  return (
    <figure className="spotify-card">
      <figcaption className="spotify-card-heading">
        <span>{resource.kind === "track" ? "La canción" : "La selección"}</span>
        <span className="spotify-brand">Spotify</span>
      </figcaption>
      <div className="spotify-player-frame">
        <iframe
          src={resource.embedUrl}
          title={title ? `Spotify · ${title}` : "Reproductor de Spotify"}
          width="100%"
          height={resource.height}
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <div className="spotify-card-footer">
        <span>Escucha aquí, a tu ritmo.</span>
        <a href={resource.url} target="_blank" rel="noreferrer">Abrir en Spotify</a>
      </div>
    </figure>
  );
}
