// Shared, deterministic game rules. Only released specs reach recipient clients.
export const CALENDAR_YEAR = 2026;
export const CHALLENGE_VERSION = "music-2026-v1";
export const gameKinds = ["pairs", "order", "lights", "slider", "sequence", "rhythm", "balance", "maze", "wordsearch", "odd", "sudoku", "safe", "dots", "sort", "binary", "domino", "rotate", "pipes", "stars", "mixer"] as const;
export type GameKind = typeof gameKinds[number];
export type ChallengeSpec = { day: number; kind: GameKind | "riddle"; title: string; instruction: string; hint: string; data: number[]; labels: string[] };
export type ChallengeProof = number[] | string;
const descriptions: Record<GameKind, [string, string, string]> = {
  pairs: ["Caras de una cinta", "Encuentra las cuatro parejas de símbolos.", "Puedes mirar cada pareja sin prisa; las que aciertes se quedan abiertas."],
  order: ["La cola del concierto", "Selecciona los números de menor a mayor.", "Empieza por el más pequeño. Puedes reiniciar sin penalización."],
  lights: ["Apaga el escenario", "Apaga todas las luces. Cada casilla cambia también sus vecinas horizontales y verticales.", "Pulsa las casillas de la fila central, una vez cada una."],
  slider: ["La portada desordenada", "Mueve las piezas junto al hueco hasta ordenar del 1 al 8.", "El hueco tiene que terminar abajo a la derecha. No hay límite de movimientos."],
  sequence: ["Una melodía de colores", "Mira la secuencia y repítela con los botones de colores.", "Puedes consultar la secuencia tantas veces como quieras."],
  rhythm: ["Batería de andar por casa", "Repite el patrón de bombo y caja. No hace falta seguir un tempo.", "La secuencia se lee de izquierda a derecha. Aquí no juzgamos la velocidad."],
  balance: ["El peso del vinilo", "Elige las pesas que sumen el peso indicado.", "Solo necesitas dos pesas. Puedes desmarcarlas."],
  maze: ["Camino al escenario", "Lleva la púa desde la entrada hasta la estrella usando las direcciones.", "Los cuadros oscuros son paredes. Prueba por la fila superior."],
  wordsearch: ["Cuatro letras escondidas", "Encuentra NOTA. Toca sus letras en orden en una misma fila.", "Busca la N en la segunda fila."],
  odd: ["Algo desafina", "Encuentra el símbolo diferente entre todos los demás.", "Solo hay uno distinto. No necesitas saber solfeo."],
  sudoku: ["Sudoku de bolsillo", "Completa el tablero con 1, 2, 3 y 4. Sin repetir en filas, columnas ni bloques de 2 × 2.", "Empieza por las filas a las que solo les falta un número."],
  safe: ["La caja de los tres dígitos", "Ajusta el código. Primero: 2 + 1. Segundo: el doble del primero. Tercero: segundo menos primero.", "El código tiene tres dígitos: 3, 6 y 3."],
  dots: ["Une la gira", "Toca los seis puntos por orden, del 1 al 6.", "Los números están colocados en zigzag. Puedes empezar de nuevo."],
  sort: ["El camerino ordenado", "Asigna cada instrumento a cuerdas o percusión.", "La guitarra y el bajo tienen cuerdas; la batería y la pandereta, no."],
  binary: ["La mesa de interruptores", "Enciende los interruptores cuyos valores sumen el número indicado.", "Cada valor se usa una vez. Encendido significa que suma."],
  domino: ["Dominó de la gira", "Coloca las cuatro fichas en cadena, empezando en 1. El final de una ficha debe coincidir con el inicio de la siguiente.", "Empieza por 1|2. No hace falta girar las fichas."],
  rotate: ["Todo mirando al norte", "Gira las cuatro flechas hasta que todas apunten hacia arriba.", "Cada toque gira una flecha un cuarto de vuelta."],
  pipes: ["Conecta el cable", "La ENTRADA está arriba del codo izquierdo y la SALIDA, debajo del derecho. Gira las piezas para unirlas horizontalmente.", "El codo izquierdo debe conectar arriba y derecha; el derecho, izquierda y abajo."],
  stars: ["Enciende la sala", "Enciende las seis estrellas del pequeño escenario.", "Toca cada estrella una vez; no hay cuenta atrás."],
  mixer: ["Prueba de sonido", "Ajusta los tres canales a los niveles de la tarjeta técnica.", "Los valores aparecen junto a cada canal. Se pueden ajustar con las teclas de dirección."],
};
const riddles = {
  6: ["Una palabra que suena", "Tengo teclas, pero no abro puertas. Puedo sonar sin tener voz. ¿Qué soy?", "Instrumento de cinco letras. Empieza por P.", "PIANO"],
  12: ["El número del compás", "Si cuatro músicos tienen dos baquetas cada uno, ¿cuántas baquetas hay en total?", "Cuatro por dos. Escribe solo el número.", "8"],
  18: ["Una palabra para la pausa", "Estoy entre dos sonidos. No soy una nota, pero sin mí la música no respira. ¿Qué soy?", "Empieza por S. También se agradece cuando alguien habla demasiado.", "SILENCIO"],
  24: ["La última cifra", "Un calendario tiene una puerta por cada día del 1 al 24 de diciembre. ¿Cuántas puertas tiene en total?", "No hay trampa. El número también aparece en la fecha.", "24"],
} as const;
export function availableDay(now = new Date()): number {
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const value = (name: string) => Number(date.find((p) => p.type === name)?.value);
  const y = value("year"), m = value("month"), d = value("day");
  if (y < CALENDAR_YEAR || (y === CALENDAR_YEAR && m < 12)) return 0;
  if (y > CALENDAR_YEAR) return 24;
  return Math.min(24, d);
}
function seedFor(username: string, day: number) { return Array.from(username.toLowerCase()).reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, day) % 100; }
export function challengeFor(day: number, username: string): ChallengeSpec {
  if (!Number.isInteger(day) || day < 1 || day > 24) throw Error("Día no válido");
  if (day in riddles) { const r = riddles[day as keyof typeof riddles]; return { day, kind: "riddle", title: r[0], instruction: r[1], hint: r[2], data: [], labels: [] }; }
  const index = Array.from({ length: day }, (_, i) => i + 1).filter((d) => !(d in riddles)).length - 1;
  const kind = gameKinds[index], [title, instruction, hint] = descriptions[kind], seed = seedFor(username, day);
  let data: number[] = [], labels: string[] = [];
  if (kind === "pairs") { data = [0, 2, 1, 3, 2, 0, 3, 1]; labels = ["🎧", "🎸", "🥁", "💿"]; }
  if (kind === "order") data = [9 + seed, 2 + seed, 14 + seed, 6 + seed, 18 + seed];
  if (kind === "lights") data = applyLights([0,0,0,0,0,0,0,0,0], [3,4,5]);
  if (kind === "slider") data = [1,2,3,4,0,6,7,5,8];
  if (kind === "sequence") { data = [seed % 4, (seed + 1) % 4, (seed + 3) % 4, seed % 4]; labels = ["Menta", "Lila", "Oro", "Azul"]; }
  if (kind === "rhythm") { data = [0,0,1,0,1]; labels = ["Bombo", "Caja"]; }
  if (kind === "balance") data = [3,5,7,9,12];
  if (kind === "maze") data = [0,0,0,0,1,1,1,0,0,0,0,0,0,1,1,0];
  if (kind === "wordsearch") labels = ["R","I","S","A","N","O","T","A","L","U","N","A","B","O","L","A"];
  if (kind === "odd") { data = [seed % 12]; labels = ["♪", "♫"]; }
  if (kind === "sudoku") data = [1,2,0,4,0,4,1,0,2,0,4,3,4,3,0,1];
  if (kind === "safe") data = [0,0,0];
  if (kind === "dots") data = [15,20,50,12,85,25,72,65,35,55,15,85];
  if (kind === "sort") labels = ["Guitarra", "Batería", "Bajo", "Pandereta"];
  if (kind === "binary") data = [1,2,4,8,11 + seed % 4];
  if (kind === "domino") data = [2,4,1,2,3,5,4,3];
  if (kind === "rotate") data = [1,3,2,1];
  if (kind === "pipes") data = [2,0];
  if (kind === "stars") data = [15,20,48,15,82,28,25,70,55,52,85,78];
  if (kind === "mixer") data = [2 + seed % 3, 5, 7];
  return { day, kind, title, instruction, hint, data, labels };
}
export function applyLights(board: number[], clicks: number[]) {
  const next = [...board];
  for (const i of clicks) for (const j of [i, i-3, i+3, ...(i%3 ? [i-1] : []), ...(i%3<2 ? [i+1] : [])]) if (j >= 0 && j < 9) next[j] = 1-next[j];
  return next;
}
export function sliderMove(board: number[], tile: number) {
  const zero = board.indexOf(0), i = board.indexOf(tile), next = [...board];
  if (i < 0 || tile === 0 || Math.abs(Math.floor(i/3)-Math.floor(zero/3))+Math.abs(i%3-zero%3) !== 1) return null;
  [next[i], next[zero]] = [next[zero], next[i]]; return next;
}
const equal = (a: number[], b: readonly number[]) => a.length === b.length && a.every((n,i) => n === b[i]);
export function validateChallenge(spec: ChallengeSpec, proof: unknown): boolean {
  if (spec.kind === "riddle") return typeof proof === "string" && proof.length < 100 && proof.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toUpperCase() === riddles[spec.day as keyof typeof riddles][3];
  if (!Array.isArray(proof) || proof.length > 300 || !proof.every((n) => Number.isInteger(n) && n >= 0 && n <= 1000)) return false;
  const p = proof as number[], d = spec.data;
  switch (spec.kind) {
    case "pairs": return p.length === 8 && new Set(p).size === 8 && p.every((n,i) => n<8 && (i%2 || d[n] === d[p[i+1]]));
    case "order": return equal(p, [...d].sort((a,b)=>a-b));
    case "lights": return p.every(n=>n<9) && applyLights(d,p).every(n=>n===0);
    case "slider": { let board = [...d]; for (const tile of p) { const next = sliderMove(board, tile); if (!next) return false; board = next; } return equal(board,[1,2,3,4,5,6,7,8,0]); }
    case "sequence": case "rhythm": case "mixer": return equal(p,d);
    case "balance": return p.length>0 && p.every(n=>n<4) && new Set(p).size===p.length && p.reduce((s,n)=>s+d[n],0)===d[4];
    case "maze": { let current = 0; for (const next of p) { if(next>15 || d[next] || Math.abs(Math.floor(next/4)-Math.floor(current/4))+Math.abs(next%4-current%4)!==1) return false; current=next; } return current===15; }
    case "wordsearch": return equal(p,[4,5,6,7]);
    case "odd": return equal(p,[d[0]]);
    case "sudoku": { if(p.length!==16 || p.some(n=>n<1||n>4) || d.some((n,i)=>n && n!==p[i])) return false; for(let i=0;i<4;i++){if(new Set(p.slice(i*4,i*4+4)).size!==4 || new Set([p[i],p[i+4],p[i+8],p[i+12]]).size!==4) return false;} for(const b of [0,2,8,10]) if(new Set([p[b],p[b+1],p[b+4],p[b+5]]).size!==4) return false; return true; }
    case "safe": return equal(p,[3,6,3]);
    case "dots": return equal(p,[0,1,2,3,4,5]);
    case "sort": return equal(p,[0,1,0,1]);
    case "binary": return p.length===4 && p.every(n=>n===0||n===1) && p.reduce<number>((s,n,i)=>s+n*d[i],0)===d[4];
    case "domino": { if(p.length!==4 || new Set(p).size!==4 || p.some(n=>n>3)) return false; let end=1; for(const n of p){if(d[n*2]!==end)return false; end=d[n*2+1];}return true; }
    case "rotate": return equal(p,[0,0,0,0]);
    case "pipes": return equal(p,[0,2]);
    case "stars": return p.length===6 && new Set(p).size===6 && p.every(n=>n<6);
  }
}
// For automated QA/admin references, not used to accept a client-side 'won' flag.
export function exampleSolution(s: ChallengeSpec): ChallengeProof {
  switch(s.kind) {
    case "riddle": return riddles[s.day as keyof typeof riddles][3];
    case "pairs": return [0,5,2,7,1,4,3,6]; case "order": return [...s.data].sort((a,b)=>a-b);
    case "lights": return [3,4,5]; case "slider": return [5,8];
    case "sequence": case "rhythm": case "mixer": return s.data;
    case "balance": return [1,2]; case "maze": return [1,2,3,7,11,15]; case "wordsearch": return [4,5,6,7];
    case "odd": return [s.data[0]]; case "sudoku": return [1,2,3,4,3,4,1,2,2,1,4,3,4,3,2,1];
    case "safe": return [3,6,3]; case "dots": case "stars": return [0,1,2,3,4,5];
    case "sort": return [0,1,0,1]; case "binary": return [1,2,4,8].map(n=>(s.data[4]&n)?1:0);
    case "domino": return [1,0,3,2]; case "rotate": return [0,0,0,0]; case "pipes": return [0,2];
  }
}
