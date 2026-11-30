import { availableDay, challengeFor } from "./challenges";
export const calendarProfiles: Record<string, { heading: string; description: string; editorial: string; playlist: string }> = {
  nhoa: { heading: "Un diciembre para darle al play.", description: "Veinticuatro canciones, una para cada día. Escuchad a vuestro ritmo, poned el ambiente a vuestro gusto y quedaos con lo que os haga sentir.", editorial: "Canciones elegidas por Leo para Nhoa. Destacar una frase breve de cada canción cuando esté seleccionada. Las historias y otros textos personales quedan pendientes; no inventarlos.", playlist: "Spotify" },
  mery: { heading: "Nuestra banda sonora.", description: "Momentos que compartimos, canciones que los acompañan y una puerta para volver a ellos.", editorial: "Recuerdos de momentos juntos. Música y vídeos en YouTube: Mery no utiliza Spotify. Su lista será de YouTube.", playlist: "YouTube" },
  manu: { heading: "Lo que suena entre nosotros.", description: "Un pequeño archivo de momentos juntos. Veinticuatro maneras de volver a darle al play.", editorial: "Momentos compartidos y canciones vinculadas a ellos. Lista personalizada de Spotify, sin inventar vivencias.", playlist: "Spotify" },
  dawid: { heading: "Sube el volumen.", description: "Metal, metalcore y hardcore. Una puerta, un pequeño reto y algo nuevo que escuchar.", editorial: "Descubrimientos de metal, metalcore y hardcore elegidos para Dawid: grupo, canción y por qué puede gustarle. Sin afirmar gustos que aún no conocemos.", playlist: "Spotify" },
};
export function profileFor(username: string) { return calendarProfiles[username.toLowerCase()] ?? { heading: "Una sorpresa diaria.", description: "Un reto pequeño, una historia y una canción para cada día.", editorial: "Un calendario personal por completar.", playlist: "Spotify" }; }
export function blankDoor(day: number) { return { day, title: "Regalo en preparación", message: "Este día está esperando su canción y su historia. Vuelve un poco más adelante.", question:"", accent: ["ruby","pine","gold"][(day-1)%3], mediaType: "none" as const, mediaUrl: "", linkUrl: "" }; }
type StoredDoor = ReturnType<typeof blankDoor> & { userId?: number; openedAt?: string; solvedAt?: string; [key: string]: unknown };
export function recipientDoor(door: StoredDoor, username: string, now: Date, admin = false) {
  const available = door.day <= availableDay(now);
  const common = { day: door.day, accent: door.accent, available, solvedAt: door.solvedAt, openedAt: door.openedAt, ...(available || admin ? { challenge: challengeFor(door.day,username) } : {}) };
  // Future and unsolved content must never be sent to recipient browsers.
  if (!admin && (!available || !door.solvedAt)) return { ...blankDoor(door.day), ...common, title: `Día ${door.day}`, message: "", mediaUrl: "", linkUrl: "" };
  return { ...door, ...common };
}
